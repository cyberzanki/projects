-- NZ Trading Pro: server-side licensing.
-- Keys are generated in the database, stored only as SHA-256 hashes, and
-- validated by the license-verify edge function (service role only).

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- user_data (existing dashboard storage). Created only if missing; RLS is
-- enforced either way so one partner can never read another partner's data.
-- ---------------------------------------------------------------------------
create table if not exists public.user_data (
  user_id uuid not null references auth.users (id) on delete cascade,
  collection text not null,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, collection)
);

alter table public.user_data enable row level security;

drop policy if exists user_data_select_own on public.user_data;
drop policy if exists user_data_insert_own on public.user_data;
drop policy if exists user_data_update_own on public.user_data;
drop policy if exists user_data_delete_own on public.user_data;

create policy user_data_select_own on public.user_data
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy user_data_insert_own on public.user_data
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy user_data_update_own on public.user_data
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy user_data_delete_own on public.user_data
  for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.user_data from anon;

-- ---------------------------------------------------------------------------
-- Admins: who may issue and suspend licenses. Lives in the private schema,
-- which is not exposed through the Data API.
-- ---------------------------------------------------------------------------
create table if not exists private.license_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table private.license_admins enable row level security;
revoke all on private.license_admins from public, anon, authenticated;

create or replace function private.is_license_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from private.license_admins a where a.user_id = (select auth.uid())
  );
$$;

revoke all on function private.is_license_admin() from public, anon;
grant execute on function private.is_license_admin() to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Licenses
-- ---------------------------------------------------------------------------
create table if not exists public.licenses (
  id uuid primary key default gen_random_uuid(),
  key_hash text not null unique check (key_hash ~ '^[0-9a-f]{64}$'),
  key_hint text not null check (char_length(key_hint) = 4),
  owner_id uuid not null references auth.users (id) on delete restrict,
  client_name text not null check (char_length(btrim(client_name)) between 1 and 120),
  terminal_account bigint not null check (terminal_account > 0),
  bot_name text not null check (char_length(btrim(bot_name)) between 1 and 80 and position('|' in bot_name) = 0),
  duration_days integer not null check (duration_days in (7, 30, 90, 180, 365)),
  expires_at timestamptz not null,
  status text not null default 'active' check (status in ('active', 'suspended', 'revoked')),
  created_at timestamptz not null default now(),
  last_check_at timestamptz,
  last_check_ok boolean,
  check_count bigint not null default 0
);

create index if not exists licenses_owner_created_idx on public.licenses (owner_id, created_at desc);

alter table public.licenses enable row level security;

drop policy if exists licenses_select_admin on public.licenses;
drop policy if exists licenses_insert_admin on public.licenses;
drop policy if exists licenses_update_admin on public.licenses;

create policy licenses_select_admin on public.licenses
  for select to authenticated
  using ((select private.is_license_admin()));

create policy licenses_insert_admin on public.licenses
  for insert to authenticated
  with check ((select private.is_license_admin()) and owner_id = (select auth.uid()));

create policy licenses_update_admin on public.licenses
  for update to authenticated
  using ((select private.is_license_admin()))
  with check ((select private.is_license_admin()));

-- Column-level grants: clients never read key_hash, may insert only through the
-- admin RLS policy (issue_license), and may only change status afterwards.
revoke all on public.licenses from public, anon, authenticated;
grant select (id, key_hint, client_name, terminal_account, bot_name, duration_days,
              expires_at, status, created_at, last_check_at, last_check_ok, check_count)
  on public.licenses to authenticated;
grant insert (key_hash, key_hint, owner_id, client_name, terminal_account, bot_name,
              duration_days, expires_at)
  on public.licenses to authenticated;
grant update (status) on public.licenses to authenticated;
grant all on public.licenses to service_role;

-- ---------------------------------------------------------------------------
-- Check log (written by verify_license only)
-- ---------------------------------------------------------------------------
create table if not exists public.license_checks (
  id bigint generated always as identity primary key,
  license_id uuid references public.licenses (id) on delete cascade,
  terminal_account bigint,
  bot_name text,
  result text not null,
  ip text,
  created_at timestamptz not null default now()
);

create index if not exists license_checks_ip_created_idx on public.license_checks (ip, created_at desc);
create index if not exists license_checks_license_created_idx on public.license_checks (license_id, created_at desc);

alter table public.license_checks enable row level security;

drop policy if exists license_checks_select_admin on public.license_checks;
create policy license_checks_select_admin on public.license_checks
  for select to authenticated
  using ((select private.is_license_admin()));

revoke all on public.license_checks from public, anon, authenticated;
grant select on public.license_checks to authenticated;
grant all on public.license_checks to service_role;

-- ---------------------------------------------------------------------------
-- issue_license: admin-only. Returns the plaintext key exactly once.
-- SECURITY INVOKER: the insert goes through the RLS insert policy above.
-- ---------------------------------------------------------------------------
create or replace function public.issue_license(
  p_bot_name text,
  p_client_name text,
  p_terminal_account bigint,
  p_days integer
)
returns table (id uuid, license_key text, key_hint text, expires_at timestamptz)
language plpgsql
volatile
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_bytes bytea;
  v_raw text;
  v_key text;
  v_id uuid;
  v_exp timestamptz;
  v_attempt integer := 0;
  i integer;
begin
  if v_uid is null or not private.is_license_admin() then
    raise exception 'not_authorized' using errcode = '42501';
  end if;
  if p_days is null or p_days not in (7, 30, 90, 180, 365) then
    raise exception 'invalid_duration' using errcode = '22023';
  end if;
  if p_terminal_account is null or p_terminal_account <= 0 then
    raise exception 'invalid_account' using errcode = '22023';
  end if;
  if p_client_name is null or char_length(btrim(p_client_name)) not between 1 and 120 then
    raise exception 'invalid_client_name' using errcode = '22023';
  end if;
  if p_bot_name is null or char_length(btrim(p_bot_name)) not between 1 and 80
     or position('|' in p_bot_name) > 0 then
    raise exception 'invalid_bot_name' using errcode = '22023';
  end if;

  v_exp := now() + make_interval(days => p_days);

  loop
    v_attempt := v_attempt + 1;
    v_bytes := extensions.gen_random_bytes(16);
    v_raw := '';
    for i in 0..15 loop
      -- 256 is a multiple of 32, so modulo keeps the distribution uniform (80 bits).
      v_raw := v_raw || substr(v_alphabet, (get_byte(v_bytes, i) % 32) + 1, 1);
    end loop;
    v_key := 'NZ-' || substr(v_raw, 1, 4) || '-' || substr(v_raw, 5, 4) || '-'
                   || substr(v_raw, 9, 4) || '-' || substr(v_raw, 13, 4);
    begin
      insert into public.licenses (key_hash, key_hint, owner_id, client_name, terminal_account,
                                   bot_name, duration_days, expires_at)
      values (encode(extensions.digest(v_key, 'sha256'), 'hex'), substr(v_raw, 13, 4), v_uid,
              btrim(p_client_name), p_terminal_account, btrim(p_bot_name), p_days, v_exp)
      returning licenses.id into v_id;
      exit;
    exception when unique_violation then
      if v_attempt >= 5 then
        raise;
      end if;
    end;
  end loop;

  return query select v_id, v_key, substr(v_raw, 13, 4), v_exp;
end;
$$;

revoke all on function public.issue_license(text, text, bigint, integer) from public, anon;
grant execute on function public.issue_license(text, text, bigint, integer) to authenticated;

-- ---------------------------------------------------------------------------
-- license_admin_status: lets the dashboard know whether to show admin tools.
-- ---------------------------------------------------------------------------
create or replace function public.license_admin_status()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(private.is_license_admin(), false);
$$;

revoke all on function public.license_admin_status() from public, anon;
grant execute on function public.license_admin_status() to authenticated;

-- ---------------------------------------------------------------------------
-- verify_license: called only by the edge function with the service role.
-- ---------------------------------------------------------------------------
create or replace function public.verify_license(
  p_key text,
  p_account bigint,
  p_bot text,
  p_ip text
)
returns table (result text, expires_at timestamptz)
language plpgsql
volatile
security invoker
set search_path = ''
as $$
declare
  v_recent integer;
  v_lic public.licenses%rowtype;
  v_result text;
begin
  select count(*) into v_recent
  from public.license_checks c
  where c.ip = p_ip and c.created_at > now() - interval '1 minute';

  if v_recent >= 30 then
    return query select 'rate_limited'::text, null::timestamptz;
    return;
  end if;

  select * into v_lic
  from public.licenses l
  where l.key_hash = encode(extensions.digest(upper(btrim(p_key)), 'sha256'), 'hex');

  if not found then
    v_result := 'invalid';
  elsif v_lic.status <> 'active' then
    v_result := v_lic.status;
  elsif v_lic.expires_at <= now() then
    v_result := 'expired';
  elsif v_lic.terminal_account <> p_account then
    v_result := 'account_mismatch';
  elsif lower(btrim(v_lic.bot_name)) <> lower(btrim(p_bot)) then
    v_result := 'bot_mismatch';
  else
    v_result := 'ok';
  end if;

  if v_lic.id is not null then
    update public.licenses l
       set last_check_at = now(),
           last_check_ok = (v_result = 'ok'),
           check_count = l.check_count + 1
     where l.id = v_lic.id;
  end if;

  insert into public.license_checks (license_id, terminal_account, bot_name, result, ip)
  values (v_lic.id, p_account, left(p_bot, 80), v_result, left(p_ip, 64));

  return query select v_result, case when v_result = 'ok' then v_lic.expires_at else null end;
end;
$$;

revoke all on function public.verify_license(text, bigint, text, text) from public, anon, authenticated;
grant execute on function public.verify_license(text, bigint, text, text) to service_role;
