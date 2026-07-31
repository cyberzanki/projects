'use client';

import React, { useState } from 'react';
import { License } from '@/lib/types';
import { BOTS } from '@/lib/data';
import { PlusCircle, Copy, CheckCircle } from 'lucide-react';
import { toast } from '@/lib/toast';

interface GenerateLicenseViewProps {
  onAddLicense: (lic: License) => void;
  selectedBotPreset?: string;
}

export function GenerateLicenseView({
  onAddLicense,
  selectedBotPreset = '',
}: GenerateLicenseViewProps) {
  const [botName, setBotName] = useState<string>(selectedBotPreset || BOTS[0].name);
  const [duration, setDuration] = useState<number>(30);
  const [clientName, setClientName] = useState<string>('');
  const [terminalAccount, setTerminalAccount] = useState<string>('');
  const [generatedLic, setGeneratedLic] = useState<License | null>(null);

  const generateKey = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const seg = () =>
      Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    return `NZ-${seg()}-${seg()}-${seg()}-${seg()}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) {
      toast('يرجى كتابة اسم العميل', 'err');
      return;
    }
    if (!terminalAccount.trim() || !/^\d+$/.test(terminalAccount.trim())) {
      toast('يرجى كتابة رقم حساب Terminal صحيح (أرقام فقط)', 'err');
      return;
    }

    const key = generateKey();
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + duration);

    const newLic: License = {
      license_key: key,
      client_name: clientName.trim(),
      terminal_account: Number(terminalAccount.trim()),
      bot_name: botName,
      duration_days: duration,
      expiry_date: expiry.toISOString().slice(0, 10),
      status: 'active',
      created_at: new Date().toISOString(),
    };

    onAddLicense(newLic);
    setGeneratedLic(newLic);
    toast('تم إصدار المفتاح وإضافته لقاعدة البيانات');
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast('تم نسخ المفتاح إلى الحافظة');
  };

  const handleReset = () => {
    setClientName('');
    setTerminalAccount('');
    setGeneratedLic(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold flex items-center gap-2.5 text-slate-100">
          <span className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
            <PlusCircle className="w-4.5 h-4.5" />
          </span>
          إصدار ترخيص جديد (Issue New License)
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          قم بتوليد مفتاح ترخيص رسمي للعميل مع توثيق مدة الاشتراك ورقم حساب Terminal
        </p>
      </div>

      <div className="p-6 rounded-lg bg-[#101624] border border-white/10 space-y-6 max-w-2xl shadow-xl">
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 mb-1">اختر البوت المطلوب *</label>
              <select
                value={botName}
                onChange={(e) => setBotName(e.target.value)}
                className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2.5 text-slate-100 outline-none focus:border-blue-500"
              >
                {BOTS.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-400 mb-1">مدة الترخيص *</label>
              <select
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2.5 text-slate-100 outline-none focus:border-blue-500"
              >
                <option value={7}>7 أيام (تجريبي)</option>
                <option value={30}>30 يوم (شهري)</option>
                <option value={90}>90 يوم (ربع سنوي)</option>
                <option value={180}>180 يوم (6 أشهر)</option>
                <option value={365}>365 يوم (سنة كاملة)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 mb-1">اسم العميل *</label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="مثال: عبدالله الشمري"
                className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2.5 text-slate-100 outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">
                رقم حساب Terminal للعميل <span className="text-rose-400">* إلزامي</span>
              </label>
              <input
                type="text"
                value={terminalAccount}
                onChange={(e) => setTerminalAccount(e.target.value)}
                placeholder="25316500"
                className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2.5 text-slate-100 font-mono outline-none focus:border-blue-500"
                required
              />
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-semibold text-xs shadow-lg shadow-blue-500/25 transition-all cursor-pointer"
            >
              إصدار الترخيص الآن
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2.5 rounded-lg border border-white/10 text-slate-300 hover:text-white text-xs font-semibold transition-all cursor-pointer"
            >
              تفريغ النموذج
            </button>
          </div>
        </form>

        {/* Output box */}
        {generatedLic && (
          <div className="p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/30 space-y-2 animate-in fade-in">
            <div className="text-[11px] text-cyan-300 font-semibold flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-cyan-400" />
              <span>تم إنشاء مفتاح الترخيص المشفّر:</span>
            </div>

            <div className="font-mono text-lg font-semibold text-cyan-400 select-all break-all">
              {generatedLic.license_key}
            </div>

            <div className="text-xs text-slate-300">
              العميل: <strong className="text-white">{generatedLic.client_name}</strong> | Terminal:{' '}
              <strong className="text-white font-mono">{generatedLic.terminal_account}</strong> | تاريخ
              الانتهاء: <strong className="text-white font-mono">{generatedLic.expiry_date}</strong>
            </div>

            <div className="pt-2">
              <button
                onClick={() => handleCopy(generatedLic.license_key)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>نسخ المفتاح</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
