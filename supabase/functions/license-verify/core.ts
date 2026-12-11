// Pure request handling for license-verify. No runtime-specific imports so it
// can be unit-tested outside Deno.

export type VerifyRpc = (
  key: string,
  account: number,
  bot: string,
  ip: string,
) => Promise<{ result: string; expires_at: string | null }>;

export const PROTOCOL = 'v1';
const MAX_BODY_BYTES = 512;
const KEY_RE = /^NZ-[A-Z0-9]{4}(-[A-Z0-9]{4}){3}$/;
const ACCOUNT_RE = /^[1-9][0-9]{0,17}$/;
const NONCE_RE = /^[A-Za-z0-9]{16,64}$/;
const BOT_RE = /^[\x20-\x7E]{1,80}$/;

const encoder = new TextEncoder();

export async function hmacHex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(message)));
  return Array.from(sig, (b) => b.toString(16).padStart(2, '0')).join('');
}

function plain(body: string, status = 200): Response {
  return new Response(body, {
    status,
    headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
  });
}

export function clientIp(req: Request): string {
  const fwd = req.headers.get('x-forwarded-for') ?? '';
  const first = fwd.split(',')[0].trim();
  return first.length > 0 && first.length <= 64 ? first : 'unknown';
}

// Request body (plain text, ASCII):  v1|KEY|ACCOUNT|BOT|NONCE
// Response body (plain text, ASCII): v1|STATUS|ACCOUNT|BOT|EXPIRY_UNIX|NONCE|SERVER_UNIX|HMAC_HEX
// HMAC-SHA256 covers everything before the last '|'.
export async function handle(req: Request, secret: string, rpc: VerifyRpc): Promise<Response> {
  if (req.method !== 'POST') return plain('method_not_allowed', 405);
  if (!secret || secret.length < 32) return plain('server_misconfigured', 500);

  const len = Number(req.headers.get('content-length') ?? '0');
  if (len > MAX_BODY_BYTES) return plain('payload_too_large', 413);
  const raw = (await req.text()).trim();
  if (raw.length === 0 || raw.length > MAX_BODY_BYTES) return plain('bad_request', 400);

  const parts = raw.split('|');
  if (parts.length !== 5 || parts[0] !== PROTOCOL) return plain('bad_request', 400);
  const key = parts[1].trim().toUpperCase();
  const accountStr = parts[2].trim();
  const bot = parts[3].trim();
  const nonce = parts[4].trim();
  if (!KEY_RE.test(key) || !ACCOUNT_RE.test(accountStr) || !BOT_RE.test(bot) || !NONCE_RE.test(nonce)) {
    return plain('bad_request', 400);
  }
  const account = Number(accountStr);
  if (!Number.isSafeInteger(account)) return plain('bad_request', 400);

  let status = 'error';
  let expiryUnix = 0;
  try {
    const row = await rpc(key, account, bot, clientIp(req));
    status = row.result;
    if (row.expires_at) expiryUnix = Math.floor(new Date(row.expires_at).getTime() / 1000);
  } catch (_err) {
    status = 'error';
  }

  const serverUnix = Math.floor(Date.now() / 1000);
  const payload = [PROTOCOL, status, accountStr, bot, String(expiryUnix), nonce, String(serverUnix)].join('|');
  const sig = await hmacHex(secret, payload);
  return plain(`${payload}|${sig}`, status === 'error' ? 503 : 200);
}
