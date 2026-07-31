'use client';

import React, { useState } from 'react';
import { TrendingUp, TrendingDown, X, Zap, Shield, Target, DollarSign } from 'lucide-react';
import { toast } from '@/lib/toast';

interface OrderExecutionModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialType: 'buy' | 'sell';
  onExecuteOrder: (order: {
    symbol: string;
    type: 'buy' | 'sell';
    volume: number;
    slPips?: number;
    tpPips?: number;
    openPrice: number;
  }) => void;
  currentPrices?: { [symbol: string]: number };
}

const SYMBOL_PRICES: { [key: string]: { price: number; pipValue: number; spread: number } } = {
  XAUUSD: { price: 2382.40, pipValue: 10, spread: 0.15 },
  EURUSD: { price: 1.0850, pipValue: 10, spread: 0.0001 },
  GBPUSD: { price: 1.2940, pipValue: 10, spread: 0.0002 },
  BTCUSD: { price: 67450.00, pipValue: 1, spread: 5.00 },
};

export function OrderExecutionModal({
  isOpen,
  onClose,
  initialType,
  onExecuteOrder,
  currentPrices,
}: OrderExecutionModalProps) {
  const [symbol, setSymbol] = useState<string>('XAUUSD');
  const [type, setType] = useState<'buy' | 'sell'>(initialType);
  const [prevInitialType, setPrevInitialType] = useState<'buy' | 'sell'>(initialType);
  const [volume, setVolume] = useState<number>(0.10);
  const [slPips, setSlPips] = useState<number>(30);
  const [tpPips, setTpPips] = useState<number>(60);

  if (initialType !== prevInitialType) {
    setPrevInitialType(initialType);
    setType(initialType);
  }

  if (!isOpen) return null;

  const symbolData = SYMBOL_PRICES[symbol] || SYMBOL_PRICES.XAUUSD;
  const currentPrice = currentPrices?.[symbol] || symbolData.price;

  const estimatedRisk = ((slPips * symbolData.pipValue) * volume).toFixed(2);
  const estimatedReward = ((tpPips * symbolData.pipValue) * volume).toFixed(2);

  const handleExecute = (e: React.FormEvent) => {
    e.preventDefault();
    if (volume <= 0) {
      toast('يرجى تحديد حجم عقد صحّي', 'err');
      return;
    }

    onExecuteOrder({
      symbol,
      type,
      volume,
      slPips,
      tpPips,
      openPrice: currentPrice,
    });

    toast(
      `تم تنفيذ أمر ${type === 'buy' ? 'شراء BUY' : 'بيع SELL'} (${volume} Lot) على ${symbol} بسعر $${currentPrice}`
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[10000] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#101624] border border-white/15 rounded-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 space-y-4 p-6">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <span
              className={`p-2 rounded-lg text-white font-semibold ${
                type === 'buy' ? 'bg-emerald-600' : 'bg-rose-600'
              }`}
            >
              {type === 'buy' ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
            </span>
            <div>
              <h3 className="text-base font-semibold text-slate-100">
                تنفيذ أمر سريع ({type === 'buy' ? 'شراء BUY' : 'بيع SELL'})
              </h3>
              <p className="text-[11px] text-slate-400">
                اختصار الكيبورد السريع (Ctrl+B / Ctrl+S)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleExecute} className="space-y-4 text-xs">
          {/* Symbol & Order Type Toggle */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">رمز الأصل:</label>
              <select
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono font-semibold outline-none cursor-pointer"
              >
                <option value="XAUUSD">XAUUSD (الذهب)</option>
                <option value="EURUSD">EURUSD (اليورو)</option>
                <option value="GBPUSD">GBPUSD (الباوند)</option>
                <option value="BTCUSD">BTCUSD (البيتكوين)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-semibold">نوع الصفقة:</label>
              <div className="grid grid-cols-2 gap-1 p-1 bg-[#151C2E] border border-white/10 rounded-lg">
                <button
                  type="button"
                  onClick={() => setType('buy')}
                  className={`py-1.5 rounded-lg font-semibold text-[11px] transition-all cursor-pointer ${
                    type === 'buy'
                      ? 'bg-emerald-500 text-black shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  BUY
                </button>
                <button
                  type="button"
                  onClick={() => setType('sell')}
                  className={`py-1.5 rounded-lg font-semibold text-[11px] transition-all cursor-pointer ${
                    type === 'sell'
                      ? 'bg-rose-500 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  SELL
                </button>
              </div>
            </div>
          </div>

          {/* Current Live Price Banner */}
          <div className="p-4 rounded-lg bg-[#151C2E] border border-white/10 flex items-center justify-between font-mono">
            <div>
              <span className="text-slate-400 text-[10px] block font-sans">السعر المباشر الحقيقي:</span>
              <span className="text-lg font-semibold text-cyan-400">${currentPrice}</span>
            </div>
            <div className="text-left">
              <span className="text-slate-400 text-[10px] block font-sans">الفارق (Spread):</span>
              <span className="text-xs text-slate-300 font-semibold">{symbolData.spread}</span>
            </div>
          </div>

          {/* Volume / Lot Size */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-slate-400 font-semibold">حجم العقد (Lot Size):</label>
              <div className="flex items-center gap-1">
                {[0.01, 0.05, 0.10, 0.50, 1.00].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setVolume(v)}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono cursor-pointer border ${
                      volume === v
                        ? 'bg-blue-500/20 text-blue-300 border-blue-500/40 font-semibold'
                        : 'bg-white/5 text-slate-400 border-white/5 hover:bg-white/10'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            <input
              type="number"
              step="0.01"
              min="0.01"
              max="50"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value) || 0.01)}
              className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono font-semibold text-sm outline-none"
            />
          </div>

          {/* SL / TP pips */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">
                وقف الخسارة SL (نقاط):
              </label>
              <input
                type="number"
                value={slPips}
                onChange={(e) => setSlPips(Number(e.target.value))}
                className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-1.5 text-slate-100 font-mono outline-none"
              />
              <span className="text-[10px] text-rose-400 mt-0.5 block font-mono">
                المخاطرة: -${estimatedRisk}
              </span>
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-semibold">
                أخذ الربح TP (نقاط):
              </label>
              <input
                type="number"
                value={tpPips}
                onChange={(e) => setTpPips(Number(e.target.value))}
                className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-1.5 text-slate-100 font-mono outline-none"
              />
              <span className="text-[10px] text-emerald-400 mt-0.5 block font-mono">
                الربح المقدر: +${estimatedReward}
              </span>
            </div>
          </div>

          {/* Hotkey hint alert */}
          <div className="p-2.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-[11px] text-blue-300 flex items-center justify-between font-mono">
            <div className="flex items-center gap-1.5 font-sans">
              <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>مفتوح بواسطة اختصار اللوحة العالمي</span>
            </div>
            <span className="bg-black/40 px-2 py-0.5 rounded border border-white/10 font-semibold">
              {type === 'buy' ? 'Ctrl+B' : 'Ctrl+S'}
            </span>
          </div>

          {/* Action Button */}
          <div className="pt-2">
            <button
              type="submit"
              className={`w-full py-3 rounded-lg font-semibold text-xs shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2 ${
                type === 'buy'
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-black shadow-emerald-500/30'
                  : 'bg-rose-500 hover:bg-rose-400 text-white shadow-rose-500/30'
              }`}
            >
              <span>تنفيذ صفقة {type === 'buy' ? 'الشراء BUY' : 'البيع SELL'} الآن</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
