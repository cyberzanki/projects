// Unit tests for the license-verify request handler (Node 22+):
//   node --experimental-strip-types supabase/tests/license-verify.test.ts
import { handle, hmacHex } from '../functions/license-verify/core.ts';
let pass = 0, fail = 0;
const ok = (c: boolean, m: string) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const SECRET = 'x'.repeat(48);
const calls: unknown[] = [];
const rpc = async (k: string, a: number, b: string, ip: string) => { calls.push([k, a, b, ip]); return k.endsWith('GOOD') ? { result: 'ok', expires_at: '2027-01-10T00:00:00Z' } : { result: 'invalid', expires_at: null }; };
const req = (body: string, method = 'POST', headers: Record<string, string> = { 'x-forwarded-for': '5.6.7.8, 10.0.0.1' }) =>
  new Request('http://x/', { method, body: method === 'POST' ? body : undefined, headers });

let r = await handle(req('v1|nz-aaaa-bbbb-cccc-good|25316500|NZ FAILAKA Turbo V10|abcdefABCDEF1234'), SECRET, rpc);
let t = await r.text();
const p = t.split('|');
ok(r.status === 200 && p[1] === 'ok' && p[2] === '25316500' && p[4] === String(Date.parse('2027-01-10T00:00:00Z') / 1000), 'ok response fields: ' + t.slice(0, 80));
ok(p[5] === 'abcdefABCDEF1234', 'nonce echoed');
ok(p[7] === await hmacHex(SECRET, p.slice(0, 7).join('|')), 'hmac valid');
ok(JSON.stringify(calls[0]) === JSON.stringify(['NZ-AAAA-BBBB-CCCC-GOOD', 25316500, 'NZ FAILAKA Turbo V10', '5.6.7.8']), 'rpc args normalized, first forwarded ip');
r = await handle(req('v1|NZ-AAAA-BBBB-CCCC-DDDD|1|b|abcdefABCDEF1234'), SECRET, rpc); t = await r.text();
ok(t.split('|')[1] === 'invalid' && t.split('|')[4] === '0', 'invalid passes through, no expiry');
ok((await handle(req('', 'GET'), SECRET, rpc)).status === 405, 'GET rejected');
ok((await handle(req('v1|bad|1|b|abcdefABCDEF1234'), SECRET, rpc)).status === 400, 'bad key 400');
ok((await handle(req('v1|NZ-AAAA-BBBB-CCCC-DDDD|0|b|abcdefABCDEF1234'), SECRET, rpc)).status === 400, 'account 0 400');
ok((await handle(req('v1|NZ-AAAA-BBBB-CCCC-DDDD|1|b|short'), SECRET, rpc)).status === 400, 'short nonce 400');
ok((await handle(req('v2|NZ-AAAA-BBBB-CCCC-DDDD|1|b|abcdefABCDEF1234'), SECRET, rpc)).status === 400, 'wrong protocol 400');
ok((await handle(req('v1|NZ-AAAA-BBBB-CCCC-DDDD|1|bé|abcdefABCDEF1234'), SECRET, rpc)).status === 400, 'non-ascii bot 400');
ok((await handle(req('x'.repeat(600)), SECRET, rpc)).status === 400, 'oversize body rejected');
ok((await handle(req('v1|NZ-AAAA-BBBB-CCCC-DDDD|1|b|abcdefABCDEF1234'), 'short', rpc)).status === 500, 'missing secret 500');
r = await handle(req('v1|NZ-AAAA-BBBB-CCCC-DDDD|1|b|abcdefABCDEF1234'), SECRET, async () => { throw new Error('db down'); }); t = await r.text();
ok(r.status === 503 && t.split('|')[1] === 'error' && !t.includes('db down'), 'db error -> signed error, no leak');
// Known-answer vector used by the MQL5 self-test (NZ_LicenseTest.mq5)
const kat = await hmacHex('nz-test-secret-0123456789abcdef0123', 'v1|ok|25316500|NZ FAILAKA Turbo V10|1798934400|abcdefABCDEF1234|1765450000');
console.log('KAT', kat);
console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
