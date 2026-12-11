import { supabase } from '@/lib/supabase';
import type { IssueLicenseInput, License } from '@/lib/types';

// Server-side licensing. Keys are generated inside Postgres (issue_license),
// only their SHA-256 hash is stored, and the plaintext key is returned once.

export const LICENSE_DURATIONS = [7, 30, 90, 180, 365] as const;

type LicenseRow = {
  id: string;
  key_hint: string;
  client_name: string;
  terminal_account: number | string;
  bot_name: string;
  duration_days: number;
  expires_at: string;
  status: 'active' | 'suspended' | 'revoked';
  created_at: string;
  last_check_at: string | null;
  last_check_ok: boolean | null;
  check_count: number | string;
};

const LIST_COLUMNS =
  'id, key_hint, client_name, terminal_account, bot_name, duration_days, expires_at, status, created_at, last_check_at, last_check_ok, check_count';

export const maskKey = (hint: string): string => `NZ-••••-••••-••••-${hint}`;

const toLicense = (row: LicenseRow): License => {
  const expired = row.status === 'active' && new Date(row.expires_at).getTime() <= Date.now();
  return {
    id: row.id,
    license_key: maskKey(row.key_hint),
    key_hint: row.key_hint,
    client_name: row.client_name,
    terminal_account: Number(row.terminal_account),
    bot_name: row.bot_name,
    duration_days: row.duration_days,
    expiry_date: row.expires_at.slice(0, 10),
    status: expired ? 'expired' : row.status,
    created_at: row.created_at,
    last_check_at: row.last_check_at,
    last_check_ok: row.last_check_ok,
    check_count: Number(row.check_count),
  };
};

const friendlyError = (message: string): string => {
  if (message.includes('not_authorized')) return 'حسابك ما عنده صلاحية إصدار التراخيص';
  if (message.includes('invalid_duration')) return 'المدة غير مسموحة';
  if (message.includes('invalid_account')) return 'رقم الحساب غير صحيح';
  if (message.includes('invalid_client_name')) return 'اسم العميل غير صحيح';
  if (message.includes('invalid_bot_name')) return 'اسم البوت غير صحيح';
  return 'تعذر الاتصال بالخادم، حاول مرة ثانية';
};

export class LicenseError extends Error {}

export const isLicenseAdmin = async (): Promise<boolean> => {
  const { data, error } = await supabase.rpc('license_admin_status');
  if (error) return false;
  return data === true;
};

export const listLicenses = async (): Promise<License[]> => {
  const { data, error } = await supabase
    .from('licenses')
    .select(LIST_COLUMNS)
    .order('created_at', { ascending: false })
    .limit(500);
  if (error) throw new LicenseError(friendlyError(error.message));
  return (data as LicenseRow[]).map(toLicense);
};

export const issueLicense = async (input: IssueLicenseInput): Promise<License> => {
  const { data, error } = await supabase.rpc('issue_license', {
    p_bot_name: input.botName,
    p_client_name: input.clientName,
    p_terminal_account: input.terminalAccount,
    p_days: input.days,
  });
  if (error) throw new LicenseError(friendlyError(error.message));
  const row = (Array.isArray(data) ? data[0] : data) as
    | { id: string; license_key: string; key_hint: string; expires_at: string }
    | undefined;
  if (!row) throw new LicenseError(friendlyError('empty'));
  return {
    id: row.id,
    license_key: row.license_key,
    key_hint: row.key_hint,
    client_name: input.clientName,
    terminal_account: input.terminalAccount,
    bot_name: input.botName,
    duration_days: input.days,
    expiry_date: row.expires_at.slice(0, 10),
    status: 'active',
    created_at: new Date().toISOString(),
  };
};

export const setLicenseStatus = async (
  id: string,
  status: 'active' | 'suspended' | 'revoked',
): Promise<void> => {
  const { error } = await supabase.from('licenses').update({ status }).eq('id', id);
  if (error) throw new LicenseError(friendlyError(error.message));
};
