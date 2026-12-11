import { createClient } from 'npm:@supabase/supabase-js@2.111.0';
import { handle } from './core.ts';

function serviceKey(): string {
  const keys = Deno.env.get('SUPABASE_SECRET_KEYS');
  if (keys) {
    try {
      const parsed = JSON.parse(keys) as Record<string, string>;
      if (parsed['default']) return parsed['default'];
    } catch (_e) {
      // fall through to the legacy key
    }
  }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
}

const admin = createClient(Deno.env.get('SUPABASE_URL') ?? '', serviceKey(), {
  auth: { persistSession: false, autoRefreshToken: false },
});

const secret = Deno.env.get('LICENSE_HMAC_SECRET') ?? '';

Deno.serve((req) =>
  handle(req, secret, async (key, account, bot, ip) => {
    const { data, error } = await admin.rpc('verify_license', {
      p_key: key,
      p_account: account,
      p_bot: bot,
      p_ip: ip,
    });
    if (error) throw new Error(error.message);
    const row = Array.isArray(data) ? data[0] : data;
    if (!row) throw new Error('empty');
    return { result: String(row.result), expires_at: row.expires_at ?? null };
  })
);
