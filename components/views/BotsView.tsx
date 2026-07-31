'use client';

import React, { useState } from 'react';
import { BOTS } from '@/lib/data';
import { renderBotIcon } from '@/components/Icons';
import { Bot, Key, Shield, Download, Sliders, FileCode, HelpCircle, X, CheckCircle, Server, Terminal } from 'lucide-react';
import { toast } from '@/lib/toast';

interface BotsViewProps {
  onGoGenerate: (botName: string) => void;
}

export function BotsView({ onGoGenerate }: BotsViewProps) {
  const [selectedSetConfigBot, setSelectedSetConfigBot] = useState<any | null>(null);
  const [isInstallGuideOpen, setIsInstallGuideOpen] = useState(false);

  // EA Preset Config State
  const [lotMode, setLotMode] = useState<'fixed' | 'risk'>('fixed');
  const [fixedLot, setFixedLot] = useState<number>(0.1);
  const [riskPercent, setRiskPercent] = useState<number>(1.0);
  const [stopLossPips, setStopLossPips] = useState<number>(300);
  const [takeProfitPips, setTakeProfitPips] = useState<number>(600);
  const [trailingStop, setTrailingStop] = useState<number>(150);
  const [trailingStep, setTrailingStep] = useState<number>(50);
  const [maxSpreadPips, setMaxSpreadPips] = useState<number>(25);
  const [magicNumber, setMagicNumber] = useState<number>(888123);

  const handleDownloadSetFile = (bot: any) => {
    const setContent = `; NZ Trading Terminal Preset Configuration File (.set)
; Bot Name: ${bot.name}
; Strategy Group: ${bot.grp}
; Generated via NZ Trading Pro Platform
; Date: ${new Date().toISOString()}

LotMode=${lotMode === 'fixed' ? '0' : '1'}
FixedLot=${fixedLot.toFixed(2)}
RiskPercent=${riskPercent.toFixed(2)}
StopLoss_Pips=${stopLossPips}
TakeProfit_Pips=${takeProfitPips}
TrailingStop_Pips=${trailingStop}
TrailingStep_Pips=${trailingStep}
MaxSpread_Pips=${maxSpreadPips}
MagicNumber=${magicNumber}
NewsFilter_Enabled=1
NZ_LicenseServer_URL="https://api.trading-server.com/nz_v1"
`;

    const blob = new Blob([setContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${bot.name.replace(/\s+/g, '_')}_Config.set`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast(`تم تصدير وتحميل ملف الإعدادات ${bot.name}_Config.set بنجاح!`);
    setSelectedSetConfigBot(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold flex items-center gap-2.5 text-slate-100">
            <span className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
              <Bot className="w-4.5 h-4.5" />
            </span>
            منظومة البوتات الـ10 الاحترافية (Trading EAs)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            10 روبوتات تداول خوارزمية ذكية متخصصة بالذهب (XAUUSD) مصممة لمنصة NZ Trading Terminal وأسواق المال
          </p>
        </div>

        <button
          onClick={() => setIsInstallGuideOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 font-semibold text-xs shadow-md cursor-pointer self-start sm:self-auto"
        >
          <HelpCircle className="w-4 h-4" />
          <span>دليل التثبيت على Terminal & VPS</span>
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {BOTS.map((bot) => (
          <div
            key={bot.id}
            className="p-6 rounded-lg border border-white/10 bg-[#101624] hover:border-blue-500/40 transition-all shadow-xl flex flex-col justify-between group"
          >
            <div>
              {/* Bot Header */}
              <div className="flex items-start gap-4 mb-3">
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center text-blue-400 border border-white/10 shrink-0 group-hover:scale-105 transition-transform"
                  style={{ backgroundColor: bot.bg }}
                >
                  {renderBotIcon(bot.ico, 26)}
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm text-slate-100 group-hover:text-blue-400 transition-colors">
                    {bot.name}
                  </h3>
                  <div className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-[10px] font-mono text-blue-300">
                    <Shield className="w-2.5 h-2.5" />
                    <span>{bot.grp}</span>
                  </div>
                </div>
              </div>

              {/* Strategy Details */}
              <p className="text-xs text-slate-300 leading-relaxed mb-3">{bot.desc}</p>

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {bot.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-md bg-[#1B2337] border border-white/10 text-[10px] font-mono text-slate-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs">
              <button
                onClick={() => setSelectedSetConfigBot(bot)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-slate-200 font-medium text-[11px] cursor-pointer"
              >
                <Sliders className="w-3 h-3 text-cyan-400" />
                <span>ضبط ملف .SET</span>
              </button>

              <button
                onClick={() => onGoGenerate(bot.name)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-md shadow-blue-500/20 transition-all cursor-pointer"
              >
                <Key className="w-3.5 h-3.5" />
                <span>إصدار ترخيص</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Preset .SET Config Modal */}
      {selectedSetConfigBot && (
        <div className="fixed inset-0 z-[10001] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#101624] border border-cyan-500/30 rounded-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 space-y-4 p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-100 text-base">تخصيص مدخلات الإعدادات (.SET File)</h3>
                  <p className="text-xs text-slate-400">{selectedSetConfigBot.name}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedSetConfigBot(null)}
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">نظام حساب حجم اللوت (Lot Mode)</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setLotMode('fixed')}
                    className={`py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                      lotMode === 'fixed'
                        ? 'bg-blue-600 text-white border-blue-500'
                        : 'bg-[#151C2E] text-slate-400 border-white/10'
                    }`}
                  >
                    لوت ثابت (Fixed Lot)
                  </button>
                  <button
                    onClick={() => setLotMode('risk')}
                    className={`py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                      lotMode === 'risk'
                        ? 'bg-blue-600 text-white border-blue-500'
                        : 'bg-[#151C2E] text-slate-400 border-white/10'
                    }`}
                  >
                    نسبة مخاطرة % (Risk %)
                  </button>
                </div>
              </div>

              {lotMode === 'fixed' ? (
                <div>
                  <label className="block text-slate-400 mb-1">حجم اللوت الثابت (Fixed Lot Size)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={fixedLot}
                    onChange={(e) => setFixedLot(Number(e.target.value))}
                    className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono outline-none"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-slate-400 mb-1">نسبة المخاطرة لكل صفقة (%)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={riskPercent}
                    onChange={(e) => setRiskPercent(Number(e.target.value))}
                    className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono outline-none"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1">Stop Loss (Pips)</label>
                  <input
                    type="number"
                    value={stopLossPips}
                    onChange={(e) => setStopLossPips(Number(e.target.value))}
                    className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Take Profit (Pips)</label>
                  <input
                    type="number"
                    value={takeProfitPips}
                    onChange={(e) => setTakeProfitPips(Number(e.target.value))}
                    className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1">Trailing Stop (Pips)</label>
                  <input
                    type="number"
                    value={trailingStop}
                    onChange={(e) => setTrailingStop(Number(e.target.value))}
                    className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Max Spread Filter (Pips)</label>
                  <input
                    type="number"
                    value={maxSpreadPips}
                    onChange={(e) => setMaxSpreadPips(Number(e.target.value))}
                    className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-4 border-t border-white/10">
              <button
                onClick={() => setSelectedSetConfigBot(null)}
                className="px-4 py-2 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 font-semibold text-xs cursor-pointer"
              >
                إلغاء
              </button>

              <button
                onClick={() => handleDownloadSetFile(selectedSetConfigBot)}
                className="px-6 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs shadow-lg shadow-cyan-500/20 cursor-pointer flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>تحميل ملف الإعدادات (.SET)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Installation & VPS Guide Modal */}
      {isInstallGuideOpen && (
        <div className="fixed inset-0 z-[10001] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-[#101624] border border-white/15 rounded-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-400">
                  <Server className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-100 text-base">دليل تشغيل ورُباط الاكسبرتات على NZ Trading Terminal و VPS</h3>
                  <p className="text-xs text-slate-400">خطوات خطوة بخطوة للتشغيل التلقائي بنجاح</p>
                </div>
              </div>
              <button
                onClick={() => setIsInstallGuideOpen(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-300 max-h-[60vh] overflow-y-auto pr-1">
              <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5 space-y-1.5">
                <div className="font-semibold text-cyan-400 flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4" />
                  <span>الخطوة 1: تنزيل وتثبيت ملف الـ EA (.EX5)</span>
                </div>
                <p className="text-slate-400">
                  قم بتحميل ملف الروبوت المطلوب بصيغة <code className="text-amber-300 font-mono">.ex5</code> وضعه في مجلد منصة Terminal عبر المسار:
                  <br />
                  <span className="font-mono text-[11px] text-slate-200">File &gt; Open Data Folder &gt; MQL5 &gt; Experts</span>
                </p>
              </div>

              <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5 space-y-1.5">
                <div className="font-semibold text-cyan-400 flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4" />
                  <span>الخطوة 2: السماح بالربط وبالمكالمات الخارجية (WebRequest)</span>
                </div>
                <p className="text-slate-400">
                  افتح إعدادات المنصة عبر <span className="font-mono text-slate-200">Tools &gt; Options &gt; Expert Advisors</span> وقم بتفعيل خيار:
                  <br />
                  <span className="text-emerald-400 font-semibold">Allow WebRequest for listed URL</span> وأضف الرابط التالي:
                  <br />
                  <code className="text-cyan-300 font-mono text-[11px] bg-black/40 px-2 py-0.5 rounded border border-white/10 block mt-1">
                    https://api.trading-server.com
                  </code>
                </p>
              </div>

              <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5 space-y-1.5">
                <div className="font-semibold text-cyan-400 flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4" />
                  <span>الخطوة 3: تطبيق ملف الإعدادات (.SET) وتفعيل التداول الآلي</span>
                </div>
                <p className="text-slate-400">
                  اسحب الاكسبرت إلى شارت الذهب (XAUUSD)، وقم بالضغط على <span className="font-mono text-slate-200">Load</span> واختيار ملف الإعدادات المخصص الذي قمت بتنزيله، ثم تأكد من تفعيل زر <span className="text-emerald-400 font-semibold">Algo Trading</span> باللون الأخضر في أعلى المنصة.
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-white/10 flex justify-end">
              <button
                onClick={() => setIsInstallGuideOpen(false)}
                className="px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-lg cursor-pointer"
              >
                فهمت، إغلاق الدليل
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

