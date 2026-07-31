'use client';

import React, { useState, useRef, useEffect } from 'react';
import { License, Bot } from '@/lib/types';
import { BOTS } from '@/lib/data';
import { Key, Copy, Share2, QrCode, CheckCircle, AlertCircle, X, Download } from 'lucide-react';
import { toast } from '@/lib/toast';

interface KeysViewProps {
  licenses: License[];
  onAddLicense: (lic: License) => void;
  onToggleStatus: (key: string) => void;
  selectedBotPreset?: string;
}

export function KeysView({
  licenses,
  onAddLicense,
  onToggleStatus,
  selectedBotPreset = '',
}: KeysViewProps) {
  const [prevPreset, setPrevPreset] = useState(selectedBotPreset);
  const [botName, setBotName] = useState<string>(selectedBotPreset || BOTS[0].name);
  const [terminalAccount, setTerminalAccount] = useState<string>('');
  const [clientName, setClientName] = useState<string>('');
  const [lastGenerated, setLastGenerated] = useState<License | null>(null);

  const [qrModalLicense, setQrModalLicense] = useState<License | null>(null);
  const qrCanvasRef = useRef<HTMLCanvasElement>(null);

  if (selectedBotPreset !== prevPreset) {
    setPrevPreset(selectedBotPreset);
    if (selectedBotPreset) {
      setBotName(selectedBotPreset);
    }
  }

  const generateLicenseKeyStr = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const seg = () =>
      Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    return `NZ-${seg()}-${seg()}-${seg()}-${seg()}`;
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!terminalAccount.trim() || !/^\d+$/.test(terminalAccount.trim())) {
      toast('يرجى إدخال رقم حساب Terminal صحيح (أرقام فقط)', 'err');
      return;
    }

    const key = generateLicenseKeyStr();
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + 30);

    const newLic: License = {
      license_key: key,
      client_name: clientName.trim() || 'عميل افتراضي',
      terminal_account: Number(terminalAccount.trim()),
      bot_name: botName,
      duration_days: 30,
      expiry_date: expiry.toISOString().slice(0, 10),
      status: 'active',
      created_at: new Date().toISOString(),
    };

    onAddLicense(newLic);
    setLastGenerated(newLic);
    toast(`تم إنشاء وتثبيت المفتاح: ${key}`);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast('تم نسخ المفتاح إلى الحافظة');
  };

  // Canvas QR Code Generator Effect
  useEffect(() => {
    if (!qrModalLicense || !qrCanvasRef.current) return;
    const canvas = qrCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw stylized QR pattern based on hash
    const text = qrModalLicense.license_key;
    ctx.fillStyle = '#050810';
    const gridSize = 21;
    const cellSize = canvas.width / gridSize;

    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        // Simple deterministic pattern for visual QR effect
        const charCode = text.charCodeAt((r * gridSize + c) % text.length);
        if (
          (r < 7 && c < 7) || // Top-left finder
          (r < 7 && c > gridSize - 8) || // Top-right finder
          (r > gridSize - 8 && c < 7) || // Bottom-left finder
          (r + c + charCode) % 3 === 0
        ) {
          ctx.fillRect(c * cellSize, r * cellSize, cellSize - 0.5, cellSize - 0.5);
        }
      }
    }
  }, [qrModalLicense]);

  const downloadQR = () => {
    if (!qrCanvasRef.current) return;
    const link = document.createElement('a');
    link.download = `NZ_License_${qrModalLicense?.license_key}.png`;
    link.href = qrCanvasRef.current.toDataURL();
    link.click();
    toast('تم تنزيل رمز QR بنجاح');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold flex items-center gap-2.5 text-slate-100">
          <span className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
            <Key className="w-4.5 h-4.5" />
          </span>
          مفاتيح التشغيل والتراخيص (License Keys)
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          كل عميل أو حساب تداول يحتاج مفتاح مشفّر مرتبط برقم حساب Terminal لمنع إعادة الاستخدام غير المصرح به
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Generator Form */}
        <div className="p-6 rounded-lg bg-[#101624] border border-white/10 space-y-4">
          <div className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Key className="w-4 h-4 text-blue-400" />
            <span>توليد مفتاح ترخيص سريع</span>
          </div>

          <form onSubmit={handleGenerate} className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">اختر البوت *</label>
              <select
                value={botName}
                onChange={(e) => setBotName(e.target.value)}
                className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 outline-none focus:border-blue-500"
              >
                {BOTS.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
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
                className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">اسم العميل (اختياري)</label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="خالد العنزي"
                className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-semibold text-xs shadow-lg shadow-blue-500/25 transition-all cursor-pointer mt-2"
            >
              توليد المفتاح المشفّر الآن
            </button>
          </form>

          {/* Result Output Box */}
          {lastGenerated && (
            <div className="p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/30 space-y-2 animate-in fade-in">
              <div className="text-[11px] text-cyan-300 font-semibold">تم إصدار الترخيص بنجاح:</div>
              <div className="font-mono text-base font-semibold text-cyan-400 break-all select-all">
                {lastGenerated.license_key}
              </div>
              <div className="text-[11px] text-slate-400">
                {lastGenerated.client_name} — {lastGenerated.bot_name} — Terminal: {lastGenerated.terminal_account}
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => handleCopy(lastGenerated.license_key)}
                  className="flex items-center gap-1 px-3 py-1 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>نسخ المفتاح</span>
                </button>

                <button
                  onClick={() => setQrModalLicense(lastGenerated)}
                  className="flex items-center gap-1 px-3 py-1 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>رمز QR</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Instructions Card */}
        <div className="p-6 rounded-lg bg-[#101624] border border-white/10 space-y-4">
          <div className="text-sm font-semibold text-slate-200">طريقة استخدام المفتاح داخل Terminal</div>

          <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
            <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5">
              <div className="font-semibold text-blue-400 mb-1">1. إرسال المفتاح للعميل</div>
              <div>سلم العميل صيغة المفتاح المكونة من 4 مقاطع مثل NZ-XXXX-XXXX-XXXX.</div>
            </div>

            <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5">
              <div className="font-semibold text-blue-400 mb-1">2. اللصق في إعدادات البوت</div>
              <div>
                داخل منصة NZ Trading Terminal عند إضافة البوت للشارت الذهبي، افتح خيار (Inputs) والطق
                المفتاح في خيار <span className="font-mono text-cyan-300">InpLicenseKey</span>.
              </div>
            </div>

            <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5">
              <div className="font-semibold text-blue-400 mb-1">3. التحقق الأوتوماتيكي الفوري</div>
              <div>
                يتحقق البوت لحظياً من رقم حساب Terminal والمفتاح. في حال تم إيقافه أو انتهاء الصلاحية
                يتوقف التداول تلقائياً لحماية حقوقك.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Licenses Table */}
      <div className="space-y-3">
        <div className="text-sm font-semibold text-slate-200">جدول التراخيص الصادرة المؤخرة</div>

        <div className="rounded-lg border border-white/10 overflow-hidden bg-[#101624]">
          <div className="w-full overflow-x-auto overflow-y-hidden max-w-[100vw] sm:max-w-none">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#151C2E] border-b border-white/10 text-slate-400 font-semibold whitespace-nowrap">
                <tr>
                  <th className="whitespace-nowrap py-3 px-4">مفتاح الترخيص</th>
                  <th className="whitespace-nowrap py-3 px-4 hidden sm:table-cell">العميل</th>
                  <th className="whitespace-nowrap py-3 px-4">حساب Terminal</th>
                  <th className="whitespace-nowrap py-3 px-4">البوت</th>
                  <th className="whitespace-nowrap py-3 px-4">تاريخ الانتهاء</th>
                  <th className="whitespace-nowrap py-3 px-4">الحالة</th>
                  <th className="whitespace-nowrap py-3 px-4">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {licenses.map((lic) => (
                  <tr key={lic.license_key} className="hover:bg-white/[0.02]">
                    <td className="whitespace-nowrap py-3 px-4 font-mono font-semibold text-blue-400 select-all">
                      {lic.license_key}
                    </td>
                    <td className="whitespace-nowrap py-3 px-4 text-slate-200 font-medium">{lic.client_name}</td>
                    <td className="whitespace-nowrap py-3 px-4 font-mono text-slate-300">{lic.terminal_account}</td>
                    <td className="whitespace-nowrap py-3 px-4 text-slate-300">{lic.bot_name}</td>
                    <td className="whitespace-nowrap py-3 px-4 font-mono text-slate-400">{lic.expiry_date}</td>
                    <td className="whitespace-nowrap py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          lic.status === 'active'
                            ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                        }`}
                      >
                        {lic.status === 'active' ? 'فعّال' : 'موقوف'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleCopy(lic.license_key)}
                          className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-[11px] text-slate-300"
                        >
                          نسخ
                        </button>

                        <button
                          onClick={() => setQrModalLicense(lic)}
                          className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-[11px] text-slate-300"
                        >
                          QR
                        </button>

                        <button
                          onClick={() => {
                            onToggleStatus(lic.license_key);
                            toast(
                              lic.status === 'active'
                                ? 'تم إيقاف مفتاح الترخيص'
                                : 'تم تفعيل مفتاح الترخيص'
                            );
                          }}
                          className={`px-2 py-1 rounded text-[11px] font-semibold ${
                            lic.status === 'active'
                              ? 'text-rose-400 hover:bg-rose-500/10'
                              : 'text-cyan-400 hover:bg-cyan-500/10'
                          }`}
                        >
                          {lic.status === 'active' ? 'إيقاف' : 'تفعيل'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* QR Code Modal */}
      {qrModalLicense && (
        <div className="fixed inset-0 z-[10001] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#101624] border border-blue-500/30 rounded-lg p-6 text-center shadow-2xl animate-in fade-in">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-slate-100 text-sm">رمز QR للمفتاح</h3>
              <button
                onClick={() => setQrModalLicense(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-white p-4 rounded-lg inline-block mb-4">
              <canvas ref={qrCanvasRef} width={200} height={200} />
            </div>

            <div className="font-mono text-xs font-semibold text-blue-400 mb-2 select-all">
              {qrModalLicense.license_key}
            </div>
            <div className="text-xs text-slate-400 mb-6">
              {qrModalLicense.client_name} — {qrModalLicense.bot_name}
            </div>

            <div className="flex gap-2 justify-center">
              <button
                onClick={downloadQR}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-md"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تحميل PNG</span>
              </button>

              <button
                onClick={() => setQrModalLicense(null)}
                className="px-4 py-2 rounded-lg border border-white/10 text-slate-300 text-xs font-semibold"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
