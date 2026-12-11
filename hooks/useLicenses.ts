'use client';

import { useCallback, useEffect, useState } from 'react';
import type { IssueLicenseInput, License } from '@/lib/types';
import {
  LicenseError,
  isLicenseAdmin,
  issueLicense,
  listLicenses,
  maskKey,
  setLicenseStatus,
} from '@/lib/licenses';
import { toast } from '@/lib/toast';

export type LicenseIssuer = (input: IssueLicenseInput) => Promise<License | null>;
export type LicenseToggler = (lic: License) => Promise<void>;

export const useLicenses = (enabled: boolean) => {
  const [licenses, setLicenses] = useState<License[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    try {
      const admin = await isLicenseAdmin();
      setIsAdmin(admin);
      setLicenses(admin ? await listLicenses() : []);
    } catch (err) {
      toast(err instanceof LicenseError ? err.message : 'تعذر تحميل التراخيص', 'err');
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) {
      setLicenses([]);
      setIsAdmin(false);
      return;
    }
    void refresh();
  }, [enabled, refresh]);

  const issue: LicenseIssuer = useCallback(
    async (input) => {
      if (!enabled) {
        toast('سجّل دخولك بحساب الإدارة لإصدار ترخيص حقيقي', 'err');
        return null;
      }
      try {
        const lic = await issueLicense(input);
        const stored: License = { ...lic, license_key: maskKey(lic.key_hint ?? '????') };
        setLicenses((prev) => [stored, ...prev]);
        return lic;
      } catch (err) {
        toast(err instanceof LicenseError ? err.message : 'تعذر إصدار الترخيص', 'err');
        return null;
      }
    },
    [enabled],
  );

  const toggle: LicenseToggler = useCallback(async (lic) => {
    if (!lic.id || lic.status === 'revoked') return;
    const next = lic.status === 'active' ? 'suspended' : 'active';
    try {
      await setLicenseStatus(lic.id, next);
      setLicenses((prev) => prev.map((l) => (l.id === lic.id ? { ...l, status: next } : l)));
      toast(next === 'active' ? 'تم تفعيل الترخيص' : 'تم إيقاف الترخيص');
    } catch (err) {
      toast(err instanceof LicenseError ? err.message : 'تعذر تحديث الحالة', 'err');
    }
  }, []);

  return { licenses, isAdmin, loading, issue, toggle, refresh };
};
