'use client';

import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Eye, Plus, Search, Star, Trash2, RefreshCw, Zap, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { toast } from '@/lib/toast';

export interface WatchlistItem {
  symbol: string;
  name: string;
  category: 'forex' | 'crypto' | 'metals';
  price: number;
  change24h: number; // percentage
  high24h: number;
  low24h: number;
  volume: string;
  starred: boolean;
  digits: number;
}

const INITIAL_WATCHLIST: WatchlistItem[] = [
  { symbol: 'XAUUSD', name: 'الذهب مقابل الدولار', category: 'metals', price: 2694.50, change24h: +1.42, high24h: 2702.10, low24h: 2658.00, volume: '$18.4B', starred: true, digits: 2 },
  { symbol: 'BTCUSD', name: 'البيتكوين مقابل الدولار', category: 'crypto', price: 98450.00, change24h: +3.85, high24h: 99200.00, low24h: 94800.00, volume: '$42.1B', starred: true, digits: 2 },
  { symbol: 'EURUSD', name: 'اليورو مقابل الدولار', category: 'forex', price: 1.0845, change24h: -0.32, high24h: 1.0890, low24h: 1.0820, volume: '$28.6B', starred: true, digits: 4 },
  { symbol: 'ETHUSD', name: 'الإيثيريوم مقابل الدولار', category: 'crypto', price: 3420.80, change24h: +2.15, high24h: 3510.00, low24h: 3310.00, volume: '$15.8B', starred: false, digits: 2 },
  { symbol: 'GBPUSD', name: 'الجنيه الإسترليني مقابل الدولار', category: 'forex', price: 1.2915, change24h: +0.18, high24h: 1.2960, low24h: 1.2880, volume: '$12.3B', starred: true, digits: 4 },
  { symbol: 'USDJPY', name: 'الدولار مقابل الين الياباني', category: 'forex', price: 153.80, change24h: -0.65, high24h: 155.10, low24h: 153.20, volume: '$19.0B', starred: false, digits: 2 },
  { symbol: 'SOLUSD', name: 'سولانا مقابل الدولار', category: 'crypto', price: 194.30, change24h: +6.40, high24h: 198.50, low24h: 182.00, volume: '$8.2B', starred: false, digits: 2 },
];

export function WatchlistWidget() {
  const [items, setItems] = useState<WatchlistItem[]>(INITIAL_WATCHLIST);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('nz_watchlist_items');
      if (saved) setItems(JSON.parse(saved));
    } catch {}
  }, []);

  const [activeCategory, setActiveCategory] = useState<'all' | 'metals' | 'forex' | 'crypto'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSymbol, setNewSymbol] = useState('');
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<'forex' | 'crypto' | 'metals'>('forex');
  const [newPrice, setNewPrice] = useState('');

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('nz_watchlist_items', JSON.stringify(items));
  }, [items]);

  // Simulated live price ticks
  useEffect(() => {
    const interval = setInterval(() => {
      setItems((prev) =>
        prev.map((item) => {
          // 30% chance to update each item
          if (Math.random() > 0.3) return item;
          const deltaPercent = (Math.random() - 0.49) * 0.003; // small tick
          const updatedPrice = Number((item.price * (1 + deltaPercent)).toFixed(item.digits));
          const updatedChange = Number((item.change24h + deltaPercent * 10).toFixed(2));
          return {
            ...item,
            price: updatedPrice,
            change24h: updatedChange,
            high24h: Math.max(item.high24h, updatedPrice),
            low24h: Math.min(item.low24h, updatedPrice),
          };
        })
      );
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  const toggleStar = (symbol: string) => {
    setItems((prev) =>
      prev.map((item) => (item.symbol === symbol ? { ...item, starred: !item.starred } : item))
    );
  };

  const removeItem = (symbol: string) => {
    setItems((prev) => prev.filter((item) => item.symbol !== symbol));
    toast(`تم إزالة الزوج ${symbol} من قائمة المتابعة`);
  };

  const handleAddItem = () => {
    if (!newSymbol.trim()) {
      toast('يرجى كتابة رمز الزوج', 'err');
      return;
    }
    const cleanSym = newSymbol.trim().toUpperCase();
    if (items.some((i) => i.symbol === cleanSym)) {
      toast('الزوج موجود بالفعل في القائمة', 'err');
      return;
    }

    const priceNum = parseFloat(newPrice) || 100.0;
    const newItem: WatchlistItem = {
      symbol: cleanSym,
      name: newName.trim() || cleanSym,
      category: newCategory,
      price: priceNum,
      change24h: 0.0,
      high24h: priceNum * 1.02,
      low24h: priceNum * 0.98,
      volume: '$1.0B',
      starred: false,
      digits: priceNum < 10 ? 4 : 2,
    };

    setItems([newItem, ...items]);
    toast(`تم إضافة ${cleanSym} لقائمة المتابعة بنجاح`);
    setShowAddModal(false);
    setNewSymbol('');
    setNewName('');
    setNewPrice('');
  };

  const filteredItems = items.filter((item) => {
    if (activeCategory !== 'all' && item.category !== activeCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return item.symbol.toLowerCase().includes(q) || item.name.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="p-6 rounded-lg bg-[#101624] border border-white/10 space-y-4 shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Eye className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <span>قائمة المتابعة الحية (Live Watchlist)</span>
              <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-[10px] border border-cyan-500/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                أسعار فورية
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              متابعة حركة أزواج العملات، الذهب، والعملات الرقمية بمؤشرات ملونة واتجاهات فورية
            </p>
          </div>
        </div>

        {/* Filter Tabs & Add Button */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center p-1 rounded-lg bg-[#151C2E] border border-white/5 text-xs font-medium">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                activeCategory === 'all'
                  ? 'bg-cyan-500 text-black font-semibold shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              الكل
            </button>
            <button
              onClick={() => setActiveCategory('metals')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                activeCategory === 'metals'
                  ? 'bg-amber-500 text-black font-semibold shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              المعادن ✨
            </button>
            <button
              onClick={() => setActiveCategory('crypto')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                activeCategory === 'crypto'
                  ? 'bg-purple-500 text-white font-semibold shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              الكريبتو ⚡
            </button>
            <button
              onClick={() => setActiveCategory('forex')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                activeCategory === 'forex'
                  ? 'bg-blue-500 text-white font-semibold shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              الفوركس 🌐
            </button>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs shadow-md shadow-cyan-600/30 flex items-center gap-1 cursor-pointer transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة زوج</span>
          </button>
        </div>
      </div>

      {/* Grid of Symbol Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredItems.map((item) => {
          const isPositive = item.change24h >= 0;
          return (
            <div
              key={item.symbol}
              className={`p-4 rounded-lg border transition-all duration-300 relative group bg-[#151C2E] ${
                isPositive
                  ? 'border-emerald-500/20 hover:border-emerald-500/40 hover:bg-emerald-500/[0.03]'
                  : 'border-rose-500/20 hover:border-rose-500/40 hover:bg-rose-500/[0.03]'
              }`}
            >
              {/* Card Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleStar(item.symbol)}
                    className={`p-1 rounded hover:bg-white/10 transition-colors cursor-pointer ${
                      item.starred ? 'text-amber-400' : 'text-slate-600'
                    }`}
                  >
                    <Star className="w-3.5 h-3.5 fill-current" />
                  </button>
                  <div>
                    <span className="font-mono font-semibold text-slate-100 text-sm block">
                      {item.symbol}
                    </span>
                    <span className="text-[10px] text-slate-400 truncate block max-w-[110px]">
                      {item.name}
                    </span>
                  </div>
                </div>

                {/* Trend Badge */}
                <div
                  className={`px-2 py-0.5 rounded-lg text-xs font-mono font-semibold flex items-center gap-0.5 ${
                    isPositive
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                  }`}
                >
                  {isPositive ? (
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  ) : (
                    <ArrowDownRight className="w-3.5 h-3.5" />
                  )}
                  <span>{isPositive ? `+${item.change24h}%` : `${item.change24h}%`}</span>
                </div>
              </div>

              {/* Price Display */}
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-lg font-mono font-semibold text-slate-100 tracking-tight">
                  {item.price.toFixed(item.digits)}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  الحجم: {item.volume}
                </span>
              </div>

              {/* Range High/Low Bar */}
              <div className="mt-2.5 pt-2 border-t border-white/5 space-y-1 text-[10px] font-mono">
                <div className="flex justify-between text-slate-400">
                  <span>الأدنى: {item.low24h.toFixed(item.digits)}</span>
                  <span>الأعلى: {item.high24h.toFixed(item.digits)}</span>
                </div>
                <div className="w-full bg-black/40 h-1 rounded-full overflow-hidden flex">
                  <div
                    className={`h-full rounded-full ${
                      isPositive ? 'bg-emerald-500' : 'bg-rose-500'
                    }`}
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(
                          10,
                          ((item.price - item.low24h) / (item.high24h - item.low24h || 1)) * 100
                        )
                      )}%`,
                    }}
                  />
                </div>
              </div>

              {/* Quick Hover Actions */}
              <button
                onClick={() => removeItem(item.symbol)}
                className="absolute top-2 left-2 p-1 text-slate-600 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity rounded hover:bg-rose-500/10 cursor-pointer"
                title="إزالة من القائمة"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Add Symbol Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[10002] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#101624] border border-cyan-500/40 rounded-lg shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-semibold text-slate-100 text-sm flex items-center gap-2">
                <Plus className="w-4 h-4 text-cyan-400" />
                إضافة زوج جديد لقائمة المتابعة
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400">رمز الزوج (Symbol):</label>
                <input
                  type="text"
                  value={newSymbol}
                  onChange={(e) => setNewSymbol(e.target.value)}
                  placeholder="مثال: NZDUSD, SOLUSD, US30..."
                  className="w-full bg-[#151C2E] border border-white/10 text-slate-100 text-xs rounded-lg p-2.5 outline-none font-mono uppercase"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400">اسم الزوج بالكامل:</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="مثال: الدولار النيوزيلندي مقابل الدولار..."
                  className="w-full bg-[#151C2E] border border-white/10 text-slate-100 text-xs rounded-lg p-2.5 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-slate-400">التصنيف:</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full bg-[#151C2E] border border-white/10 text-slate-200 text-xs rounded-lg p-2.5 outline-none"
                  >
                    <option value="forex">فوركس 🌐</option>
                    <option value="crypto">كريبتو ⚡</option>
                    <option value="metals">معادن ✨</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400">السعر المبدئي:</label>
                  <input
                    type="number"
                    step="any"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    placeholder="مثال: 0.6120"
                    className="w-full bg-[#151C2E] border border-white/10 text-slate-100 text-xs rounded-lg p-2.5 outline-none font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-3.5 py-1.5 rounded-lg border border-white/10 text-slate-300 text-xs"
              >
                إلغاء
              </button>

              <button
                onClick={handleAddItem}
                className="px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs shadow-md shadow-cyan-600/30 cursor-pointer"
              >
                إضافة للقائمة
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
