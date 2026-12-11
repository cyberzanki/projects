// RLS + function tests for the licensing migration on an in-memory Postgres (PGlite).
// Run from a scratch folder that has @electric-sql/pglite installed:
//   node licensing.sql.test.mjs ../migrations/20261211120000_server_licensing.sql
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import { readFileSync } from 'node:fs';

const db = new PGlite({ extensions: { pgcrypto } });
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };

await db.exec(`
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  create schema auth;
  create table auth.users (id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated, service_role;
  grant execute on function auth.uid() to anon, authenticated, service_role;
  grant usage on schema public to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
  insert into auth.users values
    ('11111111-1111-1111-1111-111111111111','admin@x'),
    ('22222222-2222-2222-2222-222222222222','partner@x');
`);
await db.exec(readFileSync(process.argv[2], 'utf8'));
// Re-run to prove idempotency
await db.exec(readFileSync(process.argv[2], 'utf8'));
ok(true, 'migration applies twice');
await db.exec(`grant usage on schema extensions to anon, authenticated, service_role`); // Supabase default
await db.exec(`insert into private.license_admins(user_id) values ('11111111-1111-1111-1111-111111111111')`);

const as = async (role, uid, sql, params = []) => {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${uid ?? ''}', false); set role ${role};`);
  try { return await db.query(sql, params); } finally { await db.exec('reset role'); }
};
const fails = async (fn) => { try { await fn(); return null; } catch (e) { return e.message; } };

const ADMIN = '11111111-1111-1111-1111-111111111111', PARTNER = '22222222-2222-2222-2222-222222222222';

// issue
const r = await as('authenticated', ADMIN, `select * from public.issue_license($1,$2,$3,$4)`, ['NZ FAILAKA Turbo V10', 'Khalid', 25316500, 30]);
const key = r.rows[0].license_key;
ok(/^NZ-[A-HJ-NP-Z2-9]{4}(-[A-HJ-NP-Z2-9]{4}){3}$/.test(key), 'admin issues key with correct format: ' + key);
ok(r.rows[0].key_hint === key.slice(-4), 'key_hint is last 4 chars');

// key not stored in plaintext
const raw = await db.query(`select key_hash from public.licenses`);
ok(raw.rows[0].key_hash !== key && raw.rows[0].key_hash.length === 64, 'only hash stored');

// non-admin cannot issue
ok(!!(await fails(() => as('authenticated', PARTNER, `select * from public.issue_license('B','C',1,30)`))), 'partner cannot issue');
ok(!!(await fails(() => as('anon', null, `select * from public.issue_license('B','C',1,30)`))), 'anon cannot issue');
// invalid duration
ok(/invalid_duration/.test(await fails(() => as('authenticated', ADMIN, `select * from public.issue_license('B','C',1,31)`)) || ''), 'invalid duration rejected');
ok(/invalid_bot_name/.test(await fails(() => as('authenticated', ADMIN, `select * from public.issue_license('A|B','C',1,30)`)) || ''), 'pipe in bot name rejected');

// select visibility
const aSel = await as('authenticated', ADMIN, `select id, key_hint, status from public.licenses`);
ok(aSel.rows.length === 1, 'admin sees licenses');
const pSel = await as('authenticated', PARTNER, `select id from public.licenses`);
ok(pSel.rows.length === 0, 'partner sees no licenses');
ok(!!(await fails(() => as('anon', null, `select id from public.licenses`))), 'anon cannot select licenses');
ok(!!(await fails(() => as('authenticated', ADMIN, `select key_hash from public.licenses`))), 'key_hash column not readable by clients');

// partner cannot insert directly
ok(!!(await fails(() => as('authenticated', PARTNER, `insert into public.licenses(key_hash,key_hint,owner_id,client_name,terminal_account,bot_name,duration_days,expires_at) values (repeat('a',64),'AAAA','${PARTNER}','x',1,'b',30,now()+interval '9 days')`))), 'partner cannot insert license');
// admin cannot change expiry (column grant)
ok(!!(await fails(() => as('authenticated', ADMIN, `update public.licenses set expires_at = now() + interval '900 days'`))), 'expires_at not updatable by client');
// partner update affects 0 rows
const pu = await as('authenticated', PARTNER, `update public.licenses set status='suspended'`);
ok(pu.affectedRows === 0, 'partner cannot suspend');

// verify: clients cannot call
ok(!!(await fails(() => as('authenticated', ADMIN, `select * from public.verify_license($1,25316500,'x','1.1.1.1')`, [key]))), 'authenticated cannot call verify_license');
ok(!!(await fails(() => as('anon', null, `select * from public.verify_license($1,25316500,'x','1.1.1.1')`, [key]))), 'anon cannot call verify_license');

const v = async (k, acc, bot, ip = '1.1.1.1') => (await as('service_role', null, `select * from public.verify_license($1,$2,$3,$4)`, [k, acc, bot, ip])).rows[0];
ok((await v(key, 25316500, 'NZ FAILAKA Turbo V10')).result === 'ok', 'valid key ok');
ok((await v(key.toLowerCase(), 25316500, 'nz failaka turbo v10')).result === 'ok', 'case-insensitive key and bot');
ok((await v(key, 999, 'NZ FAILAKA Turbo V10')).result === 'account_mismatch', 'wrong account rejected');
ok((await v(key, 25316500, 'XAU Quant V3')).result === 'bot_mismatch', 'wrong bot rejected');
ok((await v('NZ-AAAA-AAAA-AAAA-AAAA', 25316500, 'NZ FAILAKA Turbo V10')).result === 'invalid', 'unknown key invalid');

// suspend via admin
const au = await as('authenticated', ADMIN, `update public.licenses set status='suspended'`);
ok(au.affectedRows === 1, 'admin suspends');
ok((await v(key, 25316500, 'NZ FAILAKA Turbo V10')).result === 'suspended', 'suspended rejected');
ok(!!(await fails(() => as('authenticated', ADMIN, `update public.licenses set status='bogus'`))), 'invalid status rejected');
await as('authenticated', ADMIN, `update public.licenses set status='active'`);
await db.exec(`update public.licenses set expires_at = now() - interval '1 second'`);
ok((await v(key, 25316500, 'NZ FAILAKA Turbo V10')).result === 'expired', 'expired rejected');

const c = await db.query(`select check_count, last_check_ok from public.licenses`);
ok(Number(c.rows[0].check_count) === 6 && c.rows[0].last_check_ok === false, 'check counters updated: ' + JSON.stringify(c.rows[0]));

// rate limit
for (let i = 0; i < 30; i++) await v('NZ-AAAA-AAAA-AAAA-AAAA', 1, 'b', '9.9.9.9');
ok((await v(key, 25316500, 'NZ FAILAKA Turbo V10', '9.9.9.9')).result === 'rate_limited', 'rate limit after 30/min per ip');
ok((await v(key, 25316500, 'NZ FAILAKA Turbo V10', '8.8.8.8')).result === 'expired', 'other ip not limited');

// user_data RLS
await as('authenticated', PARTNER, `insert into public.user_data(user_id,collection,data) values ('${PARTNER}','user_data','{"a":1}')`);
ok((await as('authenticated', ADMIN, `select * from public.user_data`)).rows.length === 0, 'user_data isolated between users');
ok(!!(await fails(() => as('authenticated', ADMIN, `insert into public.user_data(user_id,collection,data) values ('${PARTNER}','x','{}')`))), 'cannot write other user_data');
ok((await as('authenticated', ADMIN, `select public.license_admin_status() s`)).rows[0].s === true, 'admin status true');
ok((await as('authenticated', PARTNER, `select public.license_admin_status() s`)).rows[0].s === false, 'partner status false');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
