'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Play, TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';
import { toast } from '@/lib/toast';

export interface SimulatedPosition {
  id: string;
  symbol: string;
  type: 'buy' | 'sell';
  lots: number;
  openPrice: number;
  sl?: number;
  tp?: number;
  openTime: number;
}

interface PaperTradeSimulatorProps {
  currentGoldPrice?: number;
}

export function PaperTradeSimulator({ currentGoldPrice = 2382.40 }: PaperTradeSimulatorProps) {
  const [virtualBalance, setVirtualBalance] = useState<number>(10000);
  const [positions, setPositions] = useState<SimulatedPosition[]>([]);
  const [tradeHistory, setTradeHistory] = useState<{ pnl: number; type: 'buy' | 'sell'; lots: number }[]>([]);

  // Order Inputs
  const [symbol] = useState<string>('XAUUSD');
  const [lots, setLots] = useState<number>(0.10);
  const [slOffset, setSlOffset] = useState<string>('5.0');
  const [tpOffset, setTpOffset] = useState<string>('10.0');

  const livePrice = currentGoldPrice;

  // Compute live positions with current PnL on the fly
  const computedPositions = positions.map((pos) => {
    const diff = pos.type === 'buy' ? livePrice - pos.openPrice : pos.openPrice - livePrice;
    const pnl = Number((diff * pos.lots * 100).toFixed(2));
    return {
      ...pos,
      currentPrice: livePrice,
      pnl,
    };
  });

  const handleClosePosition = useCallback((id: string, reason?: string) => {
    setPositions((prev) => {
      const target = prev.find((p) => p.id === id);
      if (!target) return prev;

      const diff = target.type === 'buy' ? livePrice - target.openPrice : target.openPrice - livePrice;
      const finalPnl = Number((diff * target.lots * 100).toFixed(2));

      setVirtualBalance((b) => b + finalPnl);
      setTradeHistory((h) => [{ pnl: finalPnl, type: target.type, lots: target.lots }, ...h]);

      toast(
        `تم إغلاق الصفقة ${target.type.toUpperCase()}: ${finalPnl >= 0 ? 'ربح' : 'خسارة'} $${finalPnl} ${
          reason ? `(${reason})` : ''
        }`
      );

      return prev.filter((p) => p.id !== id);
    });
  }, [livePrice]);

  // Check SL/TP triggers
  useEffect(() => {
    computedPositions.forEach((pos) => {
      if (pos.sl && pos.type === 'buy' && livePrice <= pos.sl) {
        handleClosePosition(pos.id, 'تم ضرب الوقف SL');
      } else if (pos.sl && pos.type === 'sell' && livePrice >= pos.sl) {
        handleClosePosition(pos.id, 'تم ضرب الوقف SL');
      } else if (pos.tp && pos.type === 'buy' && livePrice >= pos.tp) {
        handleClosePosition(pos.id, 'تم تحقق الهدف TP');
      } else if (pos.tp && pos.type === 'sell' && livePrice <= pos.tp) {
        handleClosePosition(pos.id, 'تم تحقق الهدف TP');
      }
    });
  }, [livePrice, computedPositions, handleClosePosition]);

  const floatingPnl = computedPositions.reduce((acc, p) => acc + p.pnl, 0);
  const virtualEquity = virtualBalance + floatingPnl;

  const handleOpenTrade = (type: 'buy' | 'sell') => {
    if (lots <= 0) {
      toast('يرجى تحديد حجم عقد صحيح', 'err');
      return;
    }

    const slVal = parseFloat(slOffset);
    const tpVal = parseFloat(tpOffset);

    const sl = slVal > 0 ? (type === 'buy' ? livePrice - slVal : livePrice + slVal) : undefined;
    const tp = tpVal > 0 ? (type === 'buy' ? livePrice + tpVal : livePrice - tpVal) : undefined;

    const newPos: SimulatedPosition = {
      id: Date.now().toString(),
      symbol,
      type,
      lots,
      openPrice: livePrice,
      sl: sl ? Number(sl.toFixed(2)) : undefined,
      tp: tp ? Number(tp.toFixed(2)) : undefined,
      openTime: Date.now(),
    };

    setPositions((prev) => [newPos, ...prev]);
    toast(`تم فتح صفقة ${type === 'buy' ? 'شراء BUY' : 'بيع SELL'} تجريبية (${lots} اللوت) بسعر $${livePrice}`);
  };

  const handleCloseAll = () => {
    if (computedPositions.length === 0) return;
    let totalPnl = 0;
    computedPositions.forEach((p) => {
      totalPnl += p.pnl;
      setTradeHistory((prev) => [{ pnl: p.pnl, type: p.type, lots: p.lots }, ...prev]);
    });
    setVirtualBalance((prev) => prev + totalPnl);
    setPositions([]);
    toast(`تم إغلاق جميع الصفقات المفتوحة ($${totalPnl.toFixed(2)})`);
  };

  const handleResetSimulator = () => {
    setVirtualBalance(10000);
    setPositions([]);
    setTradeHistory([]);
    toast('تم إعادة تعيين محاكي التداول والرصيد إلى $10,000');
  };

  const winsCount = tradeHistory.filter((t) => t.pnl > 0).length;
  const totalHistoryCount = tradeHistory.length;
  const winRate = totalHistoryCount > 0 ? Math.round((winsCount / totalHistoryCount) * 100) : 0;

  return (
    <div className="p-6 rounded-lg bg-[#101624] border border-white/10 space-y-5 shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-purple-500/10 border border-purple-500/30 text-purple-400">
              <Play className="w-4 h-4 fill-current" />
            </span>
            محاكي صفقات التداول اليدوي بالرصيد الافتراضي (Paper Trading Simulator)
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            اختبار الاستراتيجيات وفتح صفقات حية افتراضية في الوقت الفعلي دون مخاطرة بأموال حقيقية
          </p>
        </div>

        <button
          onClick={handleResetSimulator}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold transition-all cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>إعادة ضبط الرصيد ($10,000)</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono">
        <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5 space-y-1">
          <div className="text-[10px] text-slate-400 font-sans">الرصيد الافتراضي (Balance)</div>
          <div className="text-lg font-semibold text-cyan-400">${virtualBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
        </div>

        <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5 space-y-1">
          <div className="text-[10px] text-slate-400 font-sans">السيولة الحالية (Equity)</div>
          <div className="text-lg font-semibold text-slate-100">${virtualEquity.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
        </div>

        <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5 space-y-1">
          <div className="text-[10px] text-slate-400 font-sans">أرباح/خسائر الصفقات المفتوحة</div>
          <div className={`text-lg font-semibold ${floatingPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            ${floatingPnl.toFixed(2)}
          </div>
        </div>

        <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5 space-y-1">
          <div className="text-[10px] text-slate-400 font-sans">نسبة نجاح التجارب</div>
          <div className="text-lg font-semibold text-purple-400">{winRate}% ({winsCount}/{totalHistoryCount})</div>
        </div>
      </div>

      {/* Manual Order Controls */}
      <div className="p-4 rounded-lg bg-[#151C2E] border border-white/10 space-y-3 text-xs">
        <div className="flex items-center justify-between text-slate-200 font-semibold border-b border-white/10 pb-2">
          <span>تنفيذ أمر تجريبي جديد: السعر الحالي لـ {symbol} = ${livePrice.toFixed(2)}</span>
          <span className="text-[11px] text-emerald-400 font-mono animate-pulse">● مباشر Live Feed</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-[10px] text-slate-400 mb-1">حجم العقد (Lot)</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              max="10"
              value={lots}
              onChange={(e) => setLots(parseFloat(e.target.value) || 0.01)}
              className="w-full bg-[#1B2337] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono font-semibold outline-none"
            />
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 mb-1">إيقاف الخسارة SL (بالدولار)</label>
            <input
              type="number"
              step="0.5"
              value={slOffset}
              onChange={(e) => setSlOffset(e.target.value)}
              placeholder="مثال: 5.0"
              className="w-full bg-[#1B2337] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono font-semibold outline-none"
            />
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 mb-1">أخذ الربح TP (بالدولار)</label>
            <input
              type="number"
              step="0.5"
              value={tpOffset}
              onChange={(e) => setTpOffset(e.target.value)}
              placeholder="مثال: 10.0"
              className="w-full bg-[#1B2337] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono font-semibold outline-none"
            />
          </div>

          <div className="flex items-end gap-2">
            <button
              onClick={() => handleOpenTrade('buy')}
              className="flex-1 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs shadow-lg shadow-emerald-500/20 transition-all cursor-pointer flex items-center justify-center gap-1"
            >
              <TrendingUp className="w-4 h-4" />
              <span>شراء BUY</span>
            </button>

            <button
              onClick={() => handleOpenTrade('sell')}
              className="flex-1 py-2 rounded-lg bg-rose-500 hover:bg-rose-400 text-white font-semibold text-xs shadow-lg shadow-rose-500/20 transition-all cursor-pointer flex items-center justify-center gap-1"
            >
              <TrendingDown className="w-4 h-4" />
              <span>بيع SELL</span>
            </button>
          </div>
        </div>
      </div>

      {/* Open Positions Table */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
          <span>الصفقات المفتوحة حالياً ({computedPositions.length})</span>
          {computedPositions.length > 0 && (
            <button
              onClick={handleCloseAll}
              className="px-3 py-1 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/30 hover:bg-rose-500/30 transition-all cursor-pointer"
            >
              إغلاق كافة الصفقات
            </button>
          )}
        </div>

        <div className="w-full overflow-x-auto overflow-y-hidden max-w-[100vw] sm:max-w-none">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-white/10 text-slate-400 bg-[#151C2E]/60">
                <th className="whitespace-nowrap py-2 px-3">الرمز</th>
                <th className="whitespace-nowrap py-2 px-3">النوع</th>
                <th className="whitespace-nowrap py-2 px-3">اللوت</th>
                <th className="whitespace-nowrap py-2 px-3">سعر الدخول</th>
                <th className="whitespace-nowrap py-2 px-3">السعر الحالي</th>
                <th className="whitespace-nowrap py-2 px-3 hidden sm:table-cell">SL / TP</th>
                <th className="whitespace-nowrap py-2 px-3">الربح/الخسارة</th>
                <th className="whitespace-nowrap py-2 px-3">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-mono">
              {computedPositions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-6 text-center text-slate-500 font-sans">
                    لا توجد صفقات تجريبية مفتوحة. استخدم أزرار الشراء والبيع لتجربة الاستراتيجية.
                  </td>
                </tr>
              ) : (
                computedPositions.map((pos) => (
                  <tr key={pos.id} className="hover:bg-white/[0.02]">
                    <td className="whitespace-nowrap py-2.5 px-3 font-semibold text-slate-200">{pos.symbol}</td>
                    <td className="whitespace-nowrap py-2.5 px-3 font-semibold">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] ${
                          pos.type === 'buy'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                        }`}
                      >
                        {pos.type.toUpperCase()}
                      </span>
                    </td>
                    <td className="whitespace-nowrap py-2.5 px-3 text-slate-300">{pos.lots}</td>
                    <td className="whitespace-nowrap py-2.5 px-3 text-slate-300">${pos.openPrice.toFixed(2)}</td>
                    <td className="whitespace-nowrap py-2.5 px-3 text-cyan-400 font-semibold">${pos.currentPrice.toFixed(2)}</td>
                    <td className="whitespace-nowrap py-2.5 px-3 text-slate-400 text-[10px]">
                      {pos.sl ? `SL: $${pos.sl}` : '-'} | {pos.tp ? `TP: $${pos.tp}` : '-'}
                    </td>
                    <td className="whitespace-nowrap py-2.5 px-3 font-semibold">
                      <span className={pos.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                        {pos.pnl >= 0 ? `+$${pos.pnl}` : `-$${Math.abs(pos.pnl)}`}
                      </span>
                    </td>
                    <td className="whitespace-nowrap py-2.5 px-3">
                      <button
                        onClick={() => handleClosePosition(pos.id)}
                        className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 transition-all cursor-pointer text-[11px]"
                      >
                        إغلاق
                      </button>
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
