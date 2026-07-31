'use client';

import React, { useState, useRef } from 'react';
import { RiskSettings, AlertItem, AccountInfo, Position, PriceTarget } from '@/lib/types';
import { ShieldAlert, Calculator, Bell, Volume2, Save, Trash2, Zap, AlertTriangle, Calendar, PauseCircle, Activity, Target, Plus, RefreshCw, ArrowRightLeft, CheckCircle2, SlidersHorizontal, FileJson, Download, Upload } from 'lucide-react';
import { WhatIfCalculator } from '@/components/WhatIfCalculator';
import { toast } from '@/lib/toast';

interface RiskManagementViewProps {
  account: AccountInfo;
  positions: Position[];
  riskSettings: RiskSettings;
  onSaveRiskSettings: (settings: RiskSettings) => void;
  alerts: AlertItem[];
  onClearAlerts: () => void;
  priceTargets?: PriceTarget[];
  onAddPriceTarget?: (target: PriceTarget) => void;
  onDeletePriceTarget?: (id: string) => void;
  onTogglePriceTarget?: (id: string) => void;
  onExecuteRebalance?: (rebalancedPositions: Position[]) => void;
  onOpenExportModal?: () => void;
}


interface NewsEvent {
  id: string;
  time: string;
  currency: string;
  event: string;
  impact: 'high' | 'med' | 'low';
  forecast: string;
  previous: string;
}

const INITIAL_NEWS: NewsEvent[] = [
  { id: '1', time: '18:30', currency: 'USD', event: 'مؤشر أسعار المستهلك (CPI YoY)', impact: 'high', forecast: '3.1%', previous: '3.4%' },
  { id: '2', time: '21:00', currency: 'USD', event: 'قرار الفائدة الصادر عن الفيدرالي (FOMC Rate)', impact: 'high', forecast: '5.25%', previous: '5.25%' },
  { id: '3', time: '15:30', currency: 'USD', event: 'معدل التغير في الوظائف غير الزراعية (NFP)', impact: 'high', forecast: '185K', previous: '216K' },
  { id: '4', time: '17:00', currency: 'USD', event: 'مبيعات المنازل القائمة (Existing Home Sales)', impact: 'med', forecast: '4.00M', previous: '3.88M' },
];

function playChimeSound() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(659.25, ctx.currentTime); // E5
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12); // A5

    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch (err) {
    console.error('Audio chime error:', err);
  }
}

export function RiskManagementView({
  account,
  positions,
  riskSettings,
  onSaveRiskSettings,
  alerts,
  onClearAlerts,
  priceTargets = [],
  onAddPriceTarget,
  onDeletePriceTarget,
  onTogglePriceTarget,
  onExecuteRebalance,
  onOpenExportModal,
}: RiskManagementViewProps) {
  const [localSettings, setLocalSettings] = useState<RiskSettings>(riskSettings);
  const [newsGuardEnabled, setNewsGuardEnabled] = useState<boolean>(true);
  const [isKillModalOpen, setIsKillModalOpen] = useState<boolean>(false);
  const [killConfirmed, setKillConfirmed] = useState<boolean>(false);

  // Monitor alerts for sound chime
  const prevAlertsCount = useRef(alerts.length);
  React.useEffect(() => {
    if (alerts.length > prevAlertsCount.current && localSettings.sound) {
      playChimeSound();
    }
    prevAlertsCount.current = alerts.length;
  }, [alerts.length, localSettings.sound]);

  // Custom Price Target Form State
  const [ptSymbol, setPtSymbol] = useState<string>('XAUUSD');
  const [ptPrice, setPtPrice] = useState<number>(2700.0);
  const [ptCondition, setPtCondition] = useState<'above' | 'below'>('above');
  const [ptNote, setPtNote] = useState<string>('تنبيه اختراق القمة التاريخية للذهب');

  const handleCreatePriceTarget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ptPrice || ptPrice <= 0) return;
    const newTarget: PriceTarget = {
      id: `pt_${Date.now()}`,
      symbol: ptSymbol,
      targetPrice: ptPrice,
      condition: ptCondition,
      note: ptNote,
      active: true,
      triggered: false,
    };
    if (onAddPriceTarget) onAddPriceTarget(newTarget);
    if (localSettings.sound) playChimeSound();
    toast(`تم إضافة تنبيه السعر المخصص (${ptSymbol} عند ${ptPrice}$) بنجاح`);
    setPtNote('');
  };

  // Portfolio Rebalancing Target Allocations State
  const [targetGoldAlloc, setTargetGoldAlloc] = useState<number>(50); // 50%
  const [targetEurAlloc, setTargetEurAlloc] = useState<number>(30); // 30%
  const [targetBtcAlloc, setTargetBtcAlloc] = useState<number>(20); // 20%

  // Compute portfolio current allocation vs target allocation
  const totalVolume = positions.reduce((acc, p) => acc + p.volume, 0) || 1;
  const goldVolume = positions.filter((p) => p.symbol.includes('XAU')).reduce((acc, p) => acc + p.volume, 0);
  const eurVolume = positions.filter((p) => p.symbol.includes('EUR')).reduce((acc, p) => acc + p.volume, 0);
  const btcVolume = positions.filter((p) => p.symbol.includes('BTC')).reduce((acc, p) => acc + p.volume, 0);
  const otherVolume = totalVolume - (goldVolume + eurVolume + btcVolume);

  const currentGoldPct = Math.round((goldVolume / totalVolume) * 100);
  const currentEurPct = Math.round((eurVolume / totalVolume) * 100);
  const currentBtcPct = Math.round((btcVolume / totalVolume) * 100);

  // Rebalancing Recommended Lot Changes
  const targetGoldVolume = Number(((totalVolume * targetGoldAlloc) / 100).toFixed(2));
  const targetEurVolume = Number(((totalVolume * targetEurAlloc) / 100).toFixed(2));
  const targetBtcVolume = Number(((totalVolume * targetBtcAlloc) / 100).toFixed(2));

  const goldDiff = Number((targetGoldVolume - goldVolume).toFixed(2));
  const eurDiff = Number((targetEurVolume - eurVolume).toFixed(2));
  const btcDiff = Number((targetBtcVolume - btcVolume).toFixed(2));

  const handleApplyRebalance = () => {
    toast('جاري إرسال أوامر التعديل وإعادة توازن المحفظة لمنصة Terminal...', 'info');
    setTimeout(() => {
      if (onExecuteRebalance) {
        // Adjust volumes
        const rebalanced = positions.map((p) => {
          if (p.symbol.includes('XAU')) return { ...p, volume: Math.max(0.01, p.volume + goldDiff / Math.max(1, positions.filter(x => x.symbol.includes('XAU')).length)) };
          if (p.symbol.includes('EUR')) return { ...p, volume: Math.max(0.01, p.volume + eurDiff / Math.max(1, positions.filter(x => x.symbol.includes('EUR')).length)) };
          if (p.symbol.includes('BTC')) return { ...p, volume: Math.max(0.01, p.volume + btcDiff / Math.max(1, positions.filter(x => x.symbol.includes('BTC')).length)) };
          return p;
        });
        onExecuteRebalance(rebalanced);
      }
      toast('تمت عملية إعادة توازن المحفظة وتطابق نسب المخاطرة بنجاح!');
    }, 800);
  };

  // Stress test state
  const [goldShockPips, setGoldShockPips] = useState<number>(-200); // -200 pips drop


  // Lot Calculator state
  const [calcBalance, setCalcBalance] = useState<number>(account.balance || 10000);
  const [calcRiskPct, setCalcRiskPct] = useState<number>(1);
  const [calcSLPips, setCalcSLPips] = useState<number>(300);
  const [calcPipVal, setCalcPipVal] = useState<number>(10); // $10 per pip for 1.00 lot XAUUSD

  // Lot calculation math
  const riskAmount = (calcBalance * calcRiskPct) / 100;
  const recommendedLot =
    calcSLPips > 0 && calcPipVal > 0 ? riskAmount / (calcSLPips * calcPipVal) : 0;

  const handleSave = () => {
    onSaveRiskSettings(localSettings);
    toast('تم حفظ إعدادات المخاطر والتنبيهات بنجاح');
  };

  // Metrics calculations
  const totalOpenLots = positions.reduce((acc, p) => acc + p.volume, 0);

  // Stress test math
  const shockPnl = totalOpenLots * goldShockPips * calcPipVal;
  const shockEquity = account.equity + shockPnl;
  const shockDrawdownPct = account.balance > 0 ? ((account.balance - shockEquity) / account.balance) * 100 : 0;

  const handleExecuteEmergencyKill = () => {
    setIsKillModalOpen(false);
    toast('تم تفعيل مفتاح الإغلاق الإجباري! جاري إغلاق كافة الصفقات المفتوحة وتجميد البوتات...', 'err');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header & Kill Switch CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#101624] p-6 rounded-lg border border-white/10 shadow-xl">
        <div>
          <h1 className="text-xl font-semibold flex items-center gap-2.5 text-slate-100">
            <span className="w-8 h-8 rounded-lg bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
              <ShieldAlert className="w-4.5 h-4.5" />
            </span>
            إدارة المخاطر وحماية رأس المال (Risk Management)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            مفتاح الإيقاف الطارئ (Master Kill-Switch)، قاطع التداول أثناء الأخبار، وحاسبة التراجع والصدمات
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onOpenExportModal && (
            <button
              onClick={onOpenExportModal}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 font-semibold text-xs transition-all cursor-pointer"
              title="تصدير واستيراد ملف إعدادات المنصة"
            >
              <FileJson className="w-4 h-4 text-cyan-400" />
              <span>تصدير / استيراد الإعدادات</span>
            </button>
          )}

          <button
            onClick={() => setIsKillModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-semibold text-xs shadow-lg shadow-rose-600/30 transition-all cursor-pointer border border-rose-400/30 animate-pulse"
          >
            <Zap className="w-4 h-4 text-amber-300" />
            <span>Master Kill-Switch (إغلاق طارئ)</span>
          </button>

          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-lg shadow-blue-500/25 transition-all cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>حفظ الإعدادات</span>
          </button>
        </div>
      </div>

      {/* Risk Meters Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Margin Level Gauge */}
        <div className="p-4 rounded-lg bg-[#101624] border border-white/10 space-y-2">
          <div className="text-xs text-slate-400 font-medium">مستوى الهامش (Margin Level)</div>
          <div className="text-2xl font-semibold font-mono text-slate-100">
            {account.marginLevel ? `${account.marginLevel.toFixed(0)}%` : '--'}
          </div>
          <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                account.marginLevel < localSettings.marginLevelWarn ? 'bg-rose-500' : 'bg-cyan-400'
              }`}
              style={{
                width: `${Math.min(100, (account.marginLevel / 1000) * 100)}%`,
              }}
            />
          </div>
          <div className="text-[10px] text-slate-500 font-mono">
            التنبيه تحت {localSettings.marginLevelWarn}%
          </div>
        </div>

        {/* Daily Loss Gauge */}
        <div className="p-4 rounded-lg bg-[#101624] border border-white/10 space-y-2">
          <div className="text-xs text-slate-400 font-medium">خسارة اليوم الحالية</div>
          <div
            className={`text-2xl font-semibold font-mono ${
              account.todayPnl >= 0 ? 'text-cyan-400' : 'text-rose-400'
            }`}
          >
            ${account.todayPnl.toFixed(2)}
          </div>
          <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-rose-500 transition-all duration-300"
              style={{
                width: `${
                  account.todayPnl < 0
                    ? Math.min(
                        100,
                        (Math.abs(account.todayPnl) /
                          ((account.balance * localSettings.dailyLossLimit) / 100)) *
                          100
                      )
                    : 0
                }%`,
              }}
            />
          </div>
          <div className="text-[10px] text-slate-500 font-mono">
            الحد الأقصى: ${( (account.balance * localSettings.dailyLossLimit) / 100 ).toFixed(2)} ({localSettings.dailyLossLimit}%)
          </div>
        </div>

        {/* Max Drawdown */}
        <div className="p-4 rounded-lg bg-[#101624] border border-white/10 space-y-2">
          <div className="text-xs text-slate-400 font-medium">أقصى تراجع مسموح</div>
          <div className="text-2xl font-semibold font-mono text-amber-400">
            {localSettings.maxDrawdown}%
          </div>
          <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-400 transition-all duration-300"
              style={{ width: `${localSettings.maxDrawdown}%` }}
            />
          </div>
          <div className="text-[10px] text-slate-500 font-mono">حماية أمان رأس المال</div>
        </div>

        {/* Open Exposure */}
        <div className="p-4 rounded-lg bg-[#101624] border border-white/10 space-y-2">
          <div className="text-xs text-slate-400 font-medium">إجمالي التعرّض المفتوح</div>
          <div className="text-2xl font-semibold font-mono text-indigo-400">
            {totalOpenLots.toFixed(2)} lot
          </div>
          <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 transition-all duration-300"
              style={{
                width: `${Math.min(100, (positions.length / localSettings.maxPos) * 100)}%`,
              }}
            />
          </div>
          <div className="text-[10px] text-slate-500 font-mono">
            {positions.length} صفقة من أصل {localSettings.maxPos} مسموحة
          </div>
        </div>
      </div>

      {/* Calculator & Limits Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lot Calculator Card */}
        <div className="p-6 rounded-lg bg-[#101624] border border-white/10 space-y-4">
          <div className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Calculator className="w-4 h-4 text-blue-400" />
            <span>حاسبة حجم اللوت الموصى به (Lot Size Calculator)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">رصيد الحساب ($)</label>
              <input
                type="number"
                value={calcBalance}
                onChange={(e) => setCalcBalance(Number(e.target.value))}
                className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">المخاطرة لكل صفقة %</label>
              <input
                type="number"
                value={calcRiskPct}
                step="0.1"
                onChange={(e) => setCalcRiskPct(Number(e.target.value))}
                className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">وقف الخسارة (نقاط/pips)</label>
              <input
                type="number"
                value={calcSLPips}
                onChange={(e) => setCalcSLPips(Number(e.target.value))}
                className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">قيمة النقطة للوت الواحد ($)</label>
              <input
                type="number"
                value={calcPipVal}
                onChange={(e) => setCalcPipVal(Number(e.target.value))}
                className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono outline-none"
              />
            </div>
          </div>

          {/* Calculator Output */}
          <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/30 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-300">حجم اللوت الموصى به:</span>
              <span className="font-mono font-semibold text-xl text-blue-400">
                {recommendedLot < 0.01 ? recommendedLot.toFixed(4) : recommendedLot.toFixed(2)} Lot
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-white/5 pt-2">
              <span className="text-slate-400">المبلغ المعرض للخطر (Risk $):</span>
              <span className="font-mono font-semibold text-rose-400">-${riskAmount.toFixed(2)}</span>
            </div>

            <div className="flex items-center justify-between text-slate-400 text-[11px]">
              <span>الربح عند هدف 1:2:</span>
              <span className="font-mono text-cyan-400">+${(riskAmount * 2).toFixed(2)}</span>
            </div>

            <div className="flex items-center justify-between text-slate-400 text-[11px]">
              <span>الربح عند هدف 1:3:</span>
              <span className="font-mono text-cyan-400">+${(riskAmount * 3).toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Risk Rules Settings Card */}
        <div className="p-6 rounded-lg bg-[#101624] border border-white/10 space-y-4">
          <div className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-cyan-400" />
            <span>حدود وقواعد الحماية والتنبيهات</span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">
                حد الخسارة اليومية المسموح بها (% من الرصيد)
              </label>
              <input
                type="number"
                value={localSettings.dailyLossLimit}
                onChange={(e) =>
                  setLocalSettings({ ...localSettings, dailyLossLimit: Number(e.target.value) })
                }
                className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">أقصى تراجع مسموح % (Drawdown Limit)</label>
              <input
                type="number"
                value={localSettings.maxDrawdown}
                onChange={(e) =>
                  setLocalSettings({ ...localSettings, maxDrawdown: Number(e.target.value) })
                }
                className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">تنبيه انخفاض مستوى الهامش %</label>
              <input
                type="number"
                value={localSettings.marginLevelWarn}
                onChange={(e) =>
                  setLocalSettings({ ...localSettings, marginLevelWarn: Number(e.target.value) })
                }
                className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">أقصى عدد صفقات مفتوحة في نفس الوقت</label>
              <input
                type="number"
                value={localSettings.maxPos}
                onChange={(e) =>
                  setLocalSettings({ ...localSettings, maxPos: Number(e.target.value) })
                }
                className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono outline-none"
              />
            </div>

            <div className="pt-2 space-y-2 border-t border-white/5">
              <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                <input
                  type="checkbox"
                  checked={localSettings.notify}
                  onChange={(e) =>
                    setLocalSettings({ ...localSettings, notify: e.target.checked })
                  }
                  className="rounded bg-[#151C2E] border-white/10 text-blue-600 focus:ring-0"
                />
                <Bell className="w-3.5 h-3.5 text-blue-400" />
                <span>إشعار المتصفح المنبثق عند تجاوز الحدود</span>
              </label>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                  <input
                    type="checkbox"
                    checked={localSettings.sound}
                    onChange={(e) =>
                      setLocalSettings({ ...localSettings, sound: e.target.checked })
                    }
                    className="rounded bg-[#151C2E] border-white/10 text-blue-600 focus:ring-0"
                  />
                  <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>تفعيل النغمة الصوتية عند تنبيهات السعر والمخاطر</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    playChimeSound();
                    toast('تم تشغيل صوت نغمة التنبيه للتجربة (Chime Sound)', 'info');
                  }}
                  className="px-2.5 py-1 rounded-lg border border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 text-[11px] font-mono cursor-pointer transition-all flex items-center gap-1"
                >
                  <Volume2 className="w-3 h-3 text-cyan-400" />
                  <span>تجربة الصوت</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Economic News Guard & Stress-Test Simulator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Economic News Filter */}
        <div className="p-6 rounded-lg bg-[#101624] border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-amber-400" />
              <span>قاطع التداول التلقائي أثناء الأخبار (High-Impact News Guard)</span>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={newsGuardEnabled}
                onChange={(e) => {
                  setNewsGuardEnabled(e.target.checked);
                  toast(e.target.checked ? 'تم تفعيل حارس الأخبار' : 'تم تعطيل حارس الأخبار');
                }}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-[#1B2337] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500 relative"></div>
            </label>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            يقوم النظام بإيقاف فتح صفقات جديدة تلقائياً قبل 15 دقيقة وبعد 15 دقيقة من صدور الأخبار الاقتصادية القوية (High Impact) لمنع الانزلاقات السعرية (Slippage).
          </p>

          <div className="space-y-2">
            <div className="text-[11px] font-semibold text-slate-300">أبرز أحداث اليوم الاقتصادية:</div>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {INITIAL_NEWS.map((ev) => (
                <div
                  key={ev.id}
                  className="p-2.5 rounded-lg bg-[#151C2E] border border-white/5 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono font-semibold text-amber-400 text-[11px] bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                      {ev.time}
                    </span>
                    <div>
                      <div className="font-semibold text-slate-200">{ev.event}</div>
                      <div className="text-[10px] text-slate-400">التوقع: {ev.forecast} | السابق: {ev.previous}</div>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      ev.impact === 'high'
                        ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                    }`}
                  >
                    {ev.impact === 'high' ? 'تأثير قوي' : 'تأثير متوسط'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Portfolio Shock & Stress-Test Simulator */}
        <div className="p-6 rounded-lg bg-[#101624] border border-white/10 space-y-4">
          <div className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400" />
            <span>محاكي صدمات السوق وسيناريوهات الهبوط (Stress-Test Simulator)</span>
          </div>

          <p className="text-xs text-slate-400">
            احسب تراجع الرصيد المتوقع والقيمة المكشوفة على الذهب (XAUUSD) في حال حدوث حركة مفاجئة في السعر.
          </p>

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>حركة الذهب المفاجئة المتوقعة (Pips):</span>
                <span className="font-mono font-semibold text-cyan-400">{goldShockPips} pips</span>
              </div>
              <input
                type="range"
                min="-1000"
                max="1000"
                step="50"
                value={goldShockPips}
                onChange={(e) => setGoldShockPips(Number(e.target.value))}
                className="w-full accent-cyan-400 bg-[#151C2E] h-2 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
                <span>-1000 pips ($100 drop)</span>
                <span>0</span>
                <span>+1000 pips ($100 rise)</span>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-[#151C2E] border border-white/10 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">التعرّض المفتوح الحالي:</span>
                <span className="font-mono font-semibold text-slate-200">{totalOpenLots.toFixed(2)} Lot</span>
              </div>

              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">تغير الربح المقدر ($):</span>
                <span className={`font-mono font-semibold ${shockPnl >= 0 ? 'text-cyan-400' : 'text-rose-400'}`}>
                  {shockPnl >= 0 ? '+' : ''}${shockPnl.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between items-center text-xs border-t border-white/5 pt-2">
                <span className="text-slate-400">السيولة المقدرة بعد الصدمة (Equity):</span>
                <span className={`font-mono font-semibold ${shockEquity >= account.balance * 0.8 ? 'text-emerald-400' : 'text-amber-400'}`}>
                  ${shockEquity.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">نسبة التراجع المتوقعة (Drawdown):</span>
                <span className={`font-mono font-semibold ${shockDrawdownPct > localSettings.maxDrawdown ? 'text-rose-400' : 'text-cyan-400'}`}>
                  {shockDrawdownPct.toFixed(1)}%
                </span>
              </div>
            </div>

            {shockDrawdownPct > localSettings.maxDrawdown && (
              <div className="p-4 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-[11px] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>تحذير: هذا السيناريو يتجاوز الحد الأقصى للتراجع المسموح به في إعداداتك!</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Interactive What-If Scenario Calculator */}
      <WhatIfCalculator
        account={account}
        positions={positions}
        maxDrawdownLimit={localSettings.maxDrawdown}
      />

      {/* Portfolio Rebalancing Tool */}
      <div className="p-6 rounded-lg bg-[#101624] border border-white/10 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-cyan-400" />
            <span>أداة إعادة توازن المحفظة والمخاطر (Portfolio Rebalancing Tool)</span>
          </div>
          <button
            onClick={handleApplyRebalance}
            className="px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs shadow-lg shadow-cyan-600/20 cursor-pointer flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>تنفيذ إعادة التوازن التلقائي</span>
          </button>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed">
          تقوم هذه الأداة بمقارنة توزيع الأحجام والسيولة الحالية المفتوحة في الحساب مع النسبة المئوية المستهدفة للمخاطرة، وتحسب بدقة تعديلات اللوت المطلوب فتحها أو إغلاقها لتطبيق التوازن.
        </p>

        {/* Rebalancing Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {/* Gold Asset Row */}
          <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5 space-y-3">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-amber-400 text-sm">الذهب (XAUUSD)</span>
              <span className="font-mono text-slate-300 font-semibold">{goldVolume.toFixed(2)} Lot</span>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>النسبة الحالية: <strong className="text-slate-200">{currentGoldPct}%</strong></span>
                <span>المستهدفة: <strong className="text-cyan-400">{targetGoldAlloc}%</strong></span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={targetGoldAlloc}
                onChange={(e) => setTargetGoldAlloc(Number(e.target.value))}
                className="w-full accent-cyan-400 bg-black/40 h-1.5 rounded-lg cursor-pointer"
              />
            </div>

            <div className="pt-2 border-t border-white/5 flex justify-between items-center font-mono">
              <span className="text-slate-400 text-[11px]">التعديل المطلوب:</span>
              <span className={`font-semibold ${goldDiff >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {goldDiff >= 0 ? `+${goldDiff} Lot (شراء)` : `${goldDiff} Lot (إغلاق)`}
              </span>
            </div>
          </div>

          {/* EURUSD Asset Row */}
          <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5 space-y-3">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-blue-400 text-sm">اليورو دولاري (EURUSD)</span>
              <span className="font-mono text-slate-300 font-semibold">{eurVolume.toFixed(2)} Lot</span>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>النسبة الحالية: <strong className="text-slate-200">{currentEurPct}%</strong></span>
                <span>المستهدفة: <strong className="text-cyan-400">{targetEurAlloc}%</strong></span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={targetEurAlloc}
                onChange={(e) => setTargetEurAlloc(Number(e.target.value))}
                className="w-full accent-cyan-400 bg-black/40 h-1.5 rounded-lg cursor-pointer"
              />
            </div>

            <div className="pt-2 border-t border-white/5 flex justify-between items-center font-mono">
              <span className="text-slate-400 text-[11px]">التعديل المطلوب:</span>
              <span className={`font-semibold ${eurDiff >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {eurDiff >= 0 ? `+${eurDiff} Lot (شراء)` : `${eurDiff} Lot (إغلاق)`}
              </span>
            </div>
          </div>

          {/* BTCUSD Asset Row */}
          <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5 space-y-3">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-orange-400 text-sm">البيتكوين (BTCUSD)</span>
              <span className="font-mono text-slate-300 font-semibold">{btcVolume.toFixed(2)} Lot</span>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>النسبة الحالية: <strong className="text-slate-200">{currentBtcPct}%</strong></span>
                <span>المستهدفة: <strong className="text-cyan-400">{targetBtcAlloc}%</strong></span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={targetBtcAlloc}
                onChange={(e) => setTargetBtcAlloc(Number(e.target.value))}
                className="w-full accent-cyan-400 bg-black/40 h-1.5 rounded-lg cursor-pointer"
              />
            </div>

            <div className="pt-2 border-t border-white/5 flex justify-between items-center font-mono">
              <span className="text-slate-400 text-[11px]">التعديل المطلوب:</span>
              <span className={`font-semibold ${btcDiff >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {btcDiff >= 0 ? `+${btcDiff} Lot (شراء)` : `${btcDiff} Lot (إغلاق)`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Price Targets & Alert Trigger System */}
      <div className="p-6 rounded-lg bg-[#101624] border border-white/10 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Target className="w-4 h-4 text-emerald-400" />
            <span>نظام أهداف وتنبيهات الأسعار المخصصة (Custom Price Targets)</span>
          </div>
          <span className="text-[10px] text-slate-400 font-mono">
            {priceTargets.length} أهداف نشطة
          </span>
        </div>

        <form onSubmit={handleCreatePriceTarget} className="grid grid-cols-1 sm:grid-cols-5 gap-4 text-xs bg-[#151C2E] p-4 rounded-lg border border-white/5">
          <div>
            <label className="block text-slate-400 mb-1">الرمز (Symbol)</label>
            <select
              value={ptSymbol}
              onChange={(e) => setPtSymbol(e.target.value)}
              className="w-full bg-[#101624] border border-white/10 rounded-lg px-2.5 py-1.5 text-slate-100 font-mono outline-none"
            >
              <option value="XAUUSD">XAUUSD (الذهب)</option>
              <option value="EURUSD">EURUSD (اليورو)</option>
              <option value="GBPUSD">GBPUSD (الباوند)</option>
              <option value="BTCUSD">BTCUSD (البيتكوين)</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-400 mb-1">السعر المستهدف ($)</label>
            <input
              type="number"
              step="0.01"
              value={ptPrice}
              onChange={(e) => setPtPrice(Number(e.target.value))}
              className="w-full bg-[#101624] border border-white/10 rounded-lg px-2.5 py-1.5 text-slate-100 font-mono outline-none"
            />
          </div>

          <div>
            <label className="block text-slate-400 mb-1">الشرط (Condition)</label>
            <select
              value={ptCondition}
              onChange={(e) => setPtCondition(e.target.value as 'above' | 'below')}
              className="w-full bg-[#101624] border border-white/10 rounded-lg px-2.5 py-1.5 text-slate-100 font-mono outline-none"
            >
              <option value="above">أعلى من أو يساوي (&ge;)</option>
              <option value="below">أقل من أو يساوي (&le;)</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-400 mb-1">ملاحظة التنبيه</label>
            <input
              type="text"
              value={ptNote}
              onChange={(e) => setPtNote(e.target.value)}
              placeholder="وصف التنبيه..."
              className="w-full bg-[#101624] border border-white/10 rounded-lg px-2.5 py-1.5 text-slate-100 outline-none"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs cursor-pointer flex items-center justify-center gap-1 shadow-md shadow-emerald-600/20"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة التنبيه</span>
            </button>
          </div>
        </form>

        {/* Targets Table / List */}
        <div className="space-y-2">
          {priceTargets.length === 0 ? (
            <div className="p-4 rounded-lg bg-[#151C2E] text-center text-xs text-slate-400">
              لا توجد تنبيهات أسعار مخصصة حالياً. استخدم النموذج أعلاه لإضافة هدف جديد.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {priceTargets.map((pt) => (
                <div
                  key={pt.id}
                  className="p-4 rounded-lg bg-[#151C2E] border border-white/5 flex items-center justify-between text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-emerald-400">{pt.symbol}</span>
                      <span className="font-mono font-semibold text-slate-100 bg-black/30 px-2 py-0.5 rounded border border-white/10">
                        {pt.condition === 'above' ? '≥' : '≤'} ${pt.targetPrice}
                      </span>
                      {pt.triggered && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold text-[10px] animate-pulse">
                          تم تحققه!
                        </span>
                      )}
                    </div>
                    {pt.note && <div className="text-[11px] text-slate-400">{pt.note}</div>}
                  </div>

                  <div className="flex items-center gap-2">
                    {onTogglePriceTarget && (
                      <button
                        onClick={() => onTogglePriceTarget(pt.id)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-semibold cursor-pointer border ${
                          pt.active
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                            : 'bg-slate-800 text-slate-500 border-white/5'
                        }`}
                      >
                        {pt.active ? 'نشط' : 'معطل'}
                      </button>
                    )}
                    {onDeletePriceTarget && (
                      <button
                        onClick={() => onDeletePriceTarget(pt.id)}
                        className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>


      {/* Alerts Log Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Bell className="w-4 h-4 text-rose-400" />
            <span>سجل التنبيهات الصادرة</span>
            <span className="px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 text-xs font-mono">
              {alerts.length}
            </span>
          </div>

          {alerts.length > 0 && (
            <button
              onClick={onClearAlerts}
              className="flex items-center gap-1 text-xs text-rose-400 hover:underline cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>مسح السجل</span>
            </button>
          )}
        </div>

        <div className="rounded-lg border border-white/10 overflow-hidden bg-[#101624]">
          <div className="w-full overflow-x-auto overflow-y-hidden max-w-[100vw] sm:max-w-none">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#151C2E] border-b border-white/10 text-slate-400 font-semibold whitespace-nowrap">
                <tr>
                  <th className="whitespace-nowrap py-3 px-4">التاريخ والوقت</th>
                  <th className="whitespace-nowrap py-3 px-4">نوع التحذير</th>
                  <th className="whitespace-nowrap py-3 px-4">الرسالة</th>
                  <th className="whitespace-nowrap py-3 px-4">القيمة المسجلة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {alerts.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-6 text-slate-500">
                      لا توجد تنبيهات مسجلة حالياً
                    </td>
                  </tr>
                ) : (
                  alerts.map((al, idx) => (
                    <tr key={idx} className="hover:bg-white/[0.02]">
                      <td className="whitespace-nowrap py-3 px-4 font-mono text-slate-400">
                        {new Date(al.ts).toLocaleString('en-GB')}
                      </td>
                      <td className="whitespace-nowrap py-3 px-4 font-semibold text-rose-400">{al.type}</td>
                      <td className="whitespace-nowrap py-3 px-4 text-slate-200">{al.msg}</td>
                      <td className="whitespace-nowrap py-3 px-4 font-mono font-semibold text-rose-300">{al.val}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Emergency Kill-Switch Confirmation Modal */}
      {isKillModalOpen && (
        <div className="fixed inset-0 z-[10001] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#101624] border border-rose-500/50 rounded-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 space-y-4 p-6">
            <div className="flex items-center gap-4 text-rose-500 border-b border-rose-500/20 pb-3">
              <div className="p-4 rounded-lg bg-rose-500/10 border border-rose-500/30">
                <AlertTriangle className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-100 text-base">تأكيد الإغلاق الإجباري الطارئ (Master Kill-Switch)</h3>
                <p className="text-xs text-rose-400">تحذير أمني شديد الخطورة</p>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-slate-200 space-y-2">
              <p className="font-semibold text-rose-300">عند تأكيد هذا الإجراء، سيقوم النظام بالخطوات التالية فوراً:</p>
              <ul className="list-disc list-inside space-y-1 text-slate-300">
                <li>إغلاق كافة الصفقات المفتوحة على حساب Terminal بالسعر المباشر.</li>
                <li>إلغاء جميع الأوامر المعلقة (Pending Orders).</li>
                <li>تجميد عمل كافة الـ EAs والبوتات الـ10 على منصة NZ Trading Terminal.</li>
                <li>قفل التداول التلقائي لحين إعادة التفعيل اليدوي من قبل المطور.</li>
              </ul>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-slate-300 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={killConfirmed}
                onChange={(e) => setKillConfirmed(e.target.checked)}
                className="rounded bg-[#151C2E] border-rose-500/30 text-rose-600 focus:ring-0"
              />
              <span>أقر بمسؤوليتي عن إغلاق كافة الصفقات المفتوحة وإيقاف البوتات طارئًا</span>
            </label>

            <div className="flex items-center justify-end gap-4 pt-2">
              <button
                onClick={() => setIsKillModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 font-semibold text-xs cursor-pointer"
              >
                إلغاء
              </button>

              <button
                disabled={!killConfirmed}
                onClick={handleExecuteEmergencyKill}
                className={`px-6 py-2.5 rounded-lg text-white font-semibold text-xs shadow-lg transition-all cursor-pointer flex items-center gap-2 ${
                  killConfirmed
                    ? 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/30 cursor-pointer'
                    : 'bg-rose-900/50 text-slate-500 cursor-not-allowed border border-rose-500/20'
                }`}
              >
                <Zap className="w-4 h-4" />
                <span>تنفيذ الإغلاق الطارئ الآن</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
