'use client';

import React, { useState } from 'react';
import { AccountInfo, Position } from '@/lib/types';
import { Calculator, Sparkles, TrendingUp, TrendingDown, AlertTriangle, RefreshCw, BarChart2, ShieldAlert } from 'lucide-react';

interface WhatIfCalculatorProps {
  account: AccountInfo;
  positions: Position[];
  maxDrawdownLimit: number;
}

interface ScenarioPreset {
  id: string;
  title: string;
  description: string;
  moves: {
    XAUUSD: number;
    EURUSD: number;
    GBPUSD: number;
    BTCUSD: number;
  };
}

const PRESET_SCENARIOS: ScenarioPreset[] = [
  {
    id: 'inflation_surge',
    title: 'أزمة تضخم وفائدة أمريكية (Inflation & Interest Surge)',
    description: 'ارتفاع حاد في عوائد السندات يؤدي إلى صعود الذهب وتراجع اليورو والعملات المشفّرة.',
    moves: { XAUUSD: 5, EURUSD: -3, GBPUSD: -2.5, BTCUSD: -12 },
  },
  {
    id: 'gold_ath',
    title: 'طفرة صعود الذهب التاريخية (Gold All-Time High Rally)',
    description: 'تحليق سعر أونصة الذهب بمقدار 10% بفضل التحوط العالمي والتيسير النقدي.',
    moves: { XAUUSD: 10, EURUSD: 2, GBPUSD: 1.5, BTCUSD: 8 },
  },
  {
    id: 'crypto_crash',
    title: 'انهيار سوق العملات المشفّرة (Crypto Flash Crash)',
    description: 'هبوط مفاجئ للبيتكوين بنسبة 25% مع انتقال السيولة للملاذ الآمن الذهب.',
    moves: { XAUUSD: 3, EURUSD: -1, GBPUSD: -0.5, BTCUSD: -25 },
  },
  {
    id: 'global_recession',
    title: 'ركود اقتصادي عالمي (Global Stagflation Panic)',
    description: 'مخاوف ركود تضغط على أسواق الأسهم والعملات مع ارتفاع الطلب على الذهب.',
    moves: { XAUUSD: 7, EURUSD: -5, GBPUSD: -4, BTCUSD: -18 },
  },
  {
    id: 'moderate_correction',
    title: 'تصحيح سوقي متزن (Moderate Market Correction)',
    description: 'حركة تذبذب طبيعية وتراجع طفيف لجميع الأصول بنسب متقاربة.',
    moves: { XAUUSD: -3, EURUSD: -1.5, GBPUSD: -1, BTCUSD: -5 },
  },
];

export function WhatIfCalculator({ account, positions, maxDrawdownLimit }: WhatIfCalculatorProps) {
  // Percentage move state per symbol
  const [moves, setMoves] = useState<{ [symbol: string]: number }>({
    XAUUSD: 0,
    EURUSD: 0,
    GBPUSD: 0,
    BTCUSD: 0,
  });

  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  const handleSliderChange = (symbol: string, value: number) => {
    setActivePresetId(null);
    setMoves((prev) => ({ ...prev, [symbol]: value }));
  };

  const handleSelectPreset = (preset: ScenarioPreset) => {
    setActivePresetId(preset.id);
    setMoves({ ...preset.moves });
  };

  const handleReset = () => {
    setActivePresetId(null);
    setMoves({ XAUUSD: 0, EURUSD: 0, GBPUSD: 0, BTCUSD: 0 });
  };

  // Calculate simulated P&L for each position
  const simulatedPositions = positions.map((pos) => {
    // find match percentage move
    let pctMove = 0;
    if (pos.symbol.includes('XAU')) pctMove = moves.XAUUSD || 0;
    else if (pos.symbol.includes('EUR')) pctMove = moves.EURUSD || 0;
    else if (pos.symbol.includes('GBP')) pctMove = moves.GBPUSD || 0;
    else if (pos.symbol.includes('BTC')) pctMove = moves.BTCUSD || 0;

    // Approximate contract nominal value
    const isGold = pos.symbol.includes('XAU');
    const isBtc = pos.symbol.includes('BTC');
    const contractMultiplier = isGold ? 100 : isBtc ? 1 : 100000;

    const notionalValue = pos.volume * pos.currentPrice * (isGold || isBtc ? (isGold ? 100 : 1) : 1);
    
    // Price delta in currency units
    const priceShift = pos.currentPrice * (pctMove / 100);
    const newPrice = pos.currentPrice + priceShift;

    // P&L delta
    const pnlDelta = pos.type === 'buy'
      ? (priceShift / pos.currentPrice) * (pos.openPrice * pos.volume * (isGold ? 100 : 100))
      : -((priceShift / pos.currentPrice) * (pos.openPrice * pos.volume * (isGold ? 100 : 100)));

    const simulatedPnl = pos.pnl + pnlDelta;

    return {
      ...pos,
      pctMove,
      newPrice,
      simulatedPnl,
      pnlDelta,
    };
  });

  const currentTotalPnl = positions.reduce((acc, p) => acc + p.pnl, 0);
  const simulatedTotalPnl = simulatedPositions.reduce((acc, p) => acc + p.simulatedPnl, 0);
  const netScenarioDelta = simulatedTotalPnl - currentTotalPnl;

  const simulatedEquity = account.balance + simulatedTotalPnl;
  const projectedDrawdownPct = account.balance > 0
    ? Math.max(0, ((account.balance - simulatedEquity) / account.balance) * 100)
    : 0;

  const projectedMarginLevel = account.margin > 0 ? (simulatedEquity / account.margin) * 100 : 0;

  return (
    <div className="p-6 rounded-lg bg-[#101624] border border-white/10 space-y-5 shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-slate-100 flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <Calculator className="w-4 h-4" />
            </span>
            حاسبة سيناريوهات المحفظة المقارنة (What-If P&L Calculator)
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            محاكاة تفاعلية لحركات الأسعار المئوية وتأثيرها المباشر على الأرباح والسيولة ونسبة التراجع لكل أصل
          </p>
        </div>

        <button
          onClick={handleReset}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold transition-all cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>إعادة ضبط السيناريو (0%)</span>
        </button>
      </div>

      {/* Preset Scenario Buttons */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>اختر سيناريو سوقي جاهز:</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 text-xs">
          {PRESET_SCENARIOS.map((sc) => {
            const isSelected = activePresetId === sc.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => handleSelectPreset(sc)}
                className={`p-4 rounded-lg border text-right transition-all cursor-pointer space-y-1 ${
                  isSelected
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-md ring-1 ring-amber-500/30'
                    : 'bg-[#151C2E] border-white/5 text-slate-300 hover:bg-white/5'
                }`}
              >
                <div className="font-semibold text-[11px] truncate">{sc.title.split('(')[0]}</div>
                <div className="text-[10px] text-slate-400 line-clamp-2">{sc.description}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sliders Grid per Asset */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-lg bg-[#151C2E] border border-white/10">
        {/* Gold XAUUSD */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs font-semibold">
            <span className="text-amber-400">الذهب (XAUUSD)</span>
            <span className={`font-mono text-sm ${moves.XAUUSD >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {moves.XAUUSD >= 0 ? `+${moves.XAUUSD}%` : `${moves.XAUUSD}%`}
            </span>
          </div>
          <input
            type="range"
            min="-20"
            max="20"
            step="0.5"
            value={moves.XAUUSD}
            onChange={(e) => handleSliderChange('XAUUSD', parseFloat(e.target.value))}
            className="w-full accent-amber-400 bg-black/40 h-2 rounded-lg cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-mono">
            <span>-20%</span>
            <span>0%</span>
            <span>+20%</span>
          </div>
        </div>

        {/* EURUSD */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs font-semibold">
            <span className="text-blue-400">اليورو (EURUSD)</span>
            <span className={`font-mono text-sm ${moves.EURUSD >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {moves.EURUSD >= 0 ? `+${moves.EURUSD}%` : `${moves.EURUSD}%`}
            </span>
          </div>
          <input
            type="range"
            min="-10"
            max="10"
            step="0.5"
            value={moves.EURUSD}
            onChange={(e) => handleSliderChange('EURUSD', parseFloat(e.target.value))}
            className="w-full accent-blue-400 bg-black/40 h-2 rounded-lg cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-mono">
            <span>-10%</span>
            <span>0%</span>
            <span>+10%</span>
          </div>
        </div>

        {/* GBPUSD */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs font-semibold">
            <span className="text-cyan-400">الباوند (GBPUSD)</span>
            <span className={`font-mono text-sm ${moves.GBPUSD >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {moves.GBPUSD >= 0 ? `+${moves.GBPUSD}%` : `${moves.GBPUSD}%`}
            </span>
          </div>
          <input
            type="range"
            min="-10"
            max="10"
            step="0.5"
            value={moves.GBPUSD}
            onChange={(e) => handleSliderChange('GBPUSD', parseFloat(e.target.value))}
            className="w-full accent-cyan-400 bg-black/40 h-2 rounded-lg cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-mono">
            <span>-10%</span>
            <span>0%</span>
            <span>+10%</span>
          </div>
        </div>

        {/* BTCUSD */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs font-semibold">
            <span className="text-orange-400">البيتكوين (BTCUSD)</span>
            <span className={`font-mono text-sm ${moves.BTCUSD >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {moves.BTCUSD >= 0 ? `+${moves.BTCUSD}%` : `${moves.BTCUSD}%`}
            </span>
          </div>
          <input
            type="range"
            min="-30"
            max="30"
            step="1"
            value={moves.BTCUSD}
            onChange={(e) => handleSliderChange('BTCUSD', parseFloat(e.target.value))}
            className="w-full accent-orange-400 bg-black/40 h-2 rounded-lg cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-mono">
            <span>-30%</span>
            <span>0%</span>
            <span>+30%</span>
          </div>
        </div>
      </div>

      {/* Impact KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs font-mono">
        <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5 space-y-1">
          <div className="text-[10px] text-slate-400 font-sans">تغيّر الأرباح المقدر لهذا السيناريو</div>
          <div className={`text-lg font-semibold ${netScenarioDelta >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {netScenarioDelta >= 0 ? `+$${netScenarioDelta.toFixed(2)}` : `-$${Math.abs(netScenarioDelta).toFixed(2)}`}
          </div>
          <div className="text-[10px] text-slate-500 font-sans">صافي تأثير الحركة</div>
        </div>

        <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5 space-y-1">
          <div className="text-[10px] text-slate-400 font-sans">إجمالي السيولة المقدرة (Simulated Equity)</div>
          <div className="text-lg font-semibold text-slate-100">${simulatedEquity.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
          <div className="text-[10px] text-slate-500 font-sans">الرصيد الأصلي + الأرباح المفترضة</div>
        </div>

        <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5 space-y-1">
          <div className="text-[10px] text-slate-400 font-sans">نسبة التراجع المتوقعة (Projected Drawdown)</div>
          <div className={`text-lg font-semibold ${projectedDrawdownPct > maxDrawdownLimit ? 'text-rose-400' : 'text-cyan-400'}`}>
            {projectedDrawdownPct.toFixed(1)}%
          </div>
          <div className="text-[10px] text-slate-500 font-sans">حد الأمان المسموح: {maxDrawdownLimit}%</div>
        </div>

        <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5 space-y-1">
          <div className="text-[10px] text-slate-400 font-sans">مستوى الهامش المقدر (Projected Margin)</div>
          <div className="text-lg font-semibold text-purple-400">
            {projectedMarginLevel > 0 ? `${projectedMarginLevel.toFixed(0)}%` : '--'}
          </div>
          <div className="text-[10px] text-slate-500 font-sans">سلامة التغطية ضد Margin Call</div>
        </div>
      </div>

      {/* Warning Notice if Limit Exceeded */}
      {projectedDrawdownPct > maxDrawdownLimit && (
        <div className="p-4 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 shrink-0 text-rose-400 animate-bounce" />
          <div>
            <strong className="block font-semibold">تحذير حرج من سيناريو المخاطرة:</strong>
            <span>يتسبب هذا السيناريو في تجاوز نسبة التراجع القصوى المحددة ({maxDrawdownLimit}%). يُنصح بتقليل أحجام اللوت أو وضع وقف خسارة محكم لحماية الحساب.</span>
          </div>
        </div>
      )}

      {/* Position Breakdown Table */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-slate-200">تأثير السيناريو تفصيلياً على الصفقات المفتوحة:</div>
        <div className="overflow-x-auto rounded-lg border border-white/10 bg-[#151C2E]">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-white/10 text-slate-400 bg-black/20">
                <th className="whitespace-nowrap py-2.5 px-3">التذكرة</th>
                <th className="whitespace-nowrap py-2.5 px-3">الرمز</th>
                <th className="whitespace-nowrap py-2.5 px-3">النوع</th>
                <th className="whitespace-nowrap py-2.5 px-3">الحجم</th>
                <th className="whitespace-nowrap py-2.5 px-3">سعر الدخول</th>
                <th className="whitespace-nowrap py-2.5 px-3">السعر الافتراضي</th>
                <th className="whitespace-nowrap py-2.5 px-3">الحركة المئوية</th>
                <th className="whitespace-nowrap py-2.5 px-3">الربح الافتراضي المقدر</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-mono">
              {simulatedPositions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-6 text-center text-slate-500 font-sans">
                    لا توجد صفقات مفتوحة حالياً لمحاكاتها.
                  </td>
                </tr>
              ) : (
                simulatedPositions.map((pos) => (
                  <tr key={pos.ticket} className="hover:bg-white/[0.02]">
                    <td className="whitespace-nowrap py-2.5 px-3 font-semibold text-slate-300">#{pos.ticket}</td>
                    <td className="whitespace-nowrap py-2.5 px-3 font-semibold text-slate-100">{pos.symbol}</td>
                    <td className="whitespace-nowrap py-2.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          pos.type === 'buy'
                            ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                        }`}
                      >
                        {pos.type.toUpperCase()}
                      </span>
                    </td>
                    <td className="whitespace-nowrap py-2.5 px-3 text-slate-300">{pos.volume.toFixed(2)}</td>
                    <td className="whitespace-nowrap py-2.5 px-3 text-slate-300">${pos.openPrice.toFixed(2)}</td>
                    <td className="whitespace-nowrap py-2.5 px-3 text-amber-300 font-semibold">${pos.newPrice.toFixed(2)}</td>
                    <td className="whitespace-nowrap py-2.5 px-3">
                      <span className={pos.pctMove >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                        {pos.pctMove >= 0 ? `+${pos.pctMove}%` : `${pos.pctMove}%`}
                      </span>
                    </td>
                    <td className="whitespace-nowrap py-2.5 px-3 font-semibold">
                      <span className={pos.simulatedPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                        {pos.simulatedPnl >= 0 ? `+$${pos.simulatedPnl.toFixed(2)}` : `-$${Math.abs(pos.simulatedPnl).toFixed(2)}`}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
