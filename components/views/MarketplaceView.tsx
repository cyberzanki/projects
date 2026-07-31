'use client';

import React, { useState } from 'react';
import { Strategy } from '@/lib/types';
import { ShoppingBag, Plus, Search, Star, Download, ExternalLink, Code2, Trash2, X, Upload, ArrowLeftRight, Play, BarChart2, Activity, TrendingUp, RotateCcw, CheckCircle2 } from 'lucide-react';
import { toast } from '@/lib/toast';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';


interface MarketplaceViewProps {
  strategies: Strategy[];
  onAddStrategy: (strat: Strategy) => void;
  onDeleteStrategy: (id: string) => void;
  onRateStrategy: (id: string, stars: number) => void;
  onDownloadStrategy: (id: string) => void;
  onImportStrategies: (strats: Strategy[]) => void;
}

export function MarketplaceView({
  strategies,
  onAddStrategy,
  onDeleteStrategy,
  onRateStrategy,
  onDownloadStrategy,
  onImportStrategies,
}: MarketplaceViewProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [tfFilter, setTfFilter] = useState('');
  const [sortFilter, setSortFilter] = useState('new');

  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [selectedDetailStrat, setSelectedDetailStrat] = useState<Strategy | null>(null);

  // Strategy Comparison State
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [compareIdA, setCompareIdA] = useState<string>('');
  const [compareIdB, setCompareIdB] = useState<string>('');

  // Backtesting Engine State
  const [isBacktestModalOpen, setIsBacktestModalOpen] = useState(false);
  const [selectedBacktestStrat, setSelectedBacktestStrat] = useState<Strategy | null>(null);
  const [initialCapital, setInitialCapital] = useState(10000);
  const [backtestPeriod, setBacktestPeriod] = useState('6M');
  const [spreadPips, setSpreadPips] = useState(1.5);
  const [riskPercent, setRiskPercent] = useState(1.0);
  const [isRunningBacktest, setIsRunningBacktest] = useState(false);
  const [backtestResult, setBacktestResult] = useState<any | null>(null);

  const openBacktestModal = (strat: Strategy) => {
    setSelectedBacktestStrat(strat);
    setIsBacktestModalOpen(true);
    runBacktestSimulation(strat, initialCapital, backtestPeriod, spreadPips, riskPercent);
  };

  const runBacktestSimulation = (
    strat: Strategy,
    capital: number,
    period: string,
    spread: number,
    riskPct: number
  ) => {
    setIsRunningBacktest(true);
    setTimeout(() => {
      const baseWr = strat.wr ? strat.wr / 100 : 0.62;
      const basePf = strat.pf || 2.1;
      const tradesCount = period === '1M' ? 30 : period === '3M' ? 90 : period === '6M' ? 180 : 360;

      let currentEquity = capital;
      const curve = [];
      let winCount = 0;
      let lossCount = 0;
      let maxDrawdownVal = 0;
      let peakEquity = capital;

      const riskPerTrade = (capital * (riskPct / 100));

      for (let i = 0; i <= tradesCount; i++) {
        if (i === 0) {
          curve.push({ trade: 0, equity: capital, pnl: 0 });
          continue;
        }

        const isWin = Math.random() < (baseWr - (spread * 0.015));
        let tradePnl = 0;
        if (isWin) {
          winCount++;
          tradePnl = riskPerTrade * (basePf * 0.85 + Math.random() * 0.3);
        } else {
          lossCount++;
          tradePnl = -riskPerTrade * (1 + spread * 0.04);
        }

        currentEquity += tradePnl;
        if (currentEquity > peakEquity) peakEquity = currentEquity;
        const dd = ((peakEquity - currentEquity) / peakEquity) * 100;
        if (dd > maxDrawdownVal) maxDrawdownVal = dd;

        if (i % Math.max(1, Math.floor(tradesCount / 20)) === 0 || i === tradesCount) {
          curve.push({
            trade: i,
            equity: Math.round(currentEquity),
            pnl: Math.round(tradePnl),
          });
        }
      }

      const totalProfit = currentEquity - capital;
      const profitPct = (totalProfit / capital) * 100;
      const calculatedWinRate = Math.round((winCount / tradesCount) * 100);

      setBacktestResult({
        totalProfit,
        profitPct,
        winRate: calculatedWinRate,
        totalTrades: tradesCount,
        winningTrades: winCount,
        losingTrades: lossCount,
        maxDrawdown: maxDrawdownVal.toFixed(1),
        profitFactor: basePf.toFixed(2),
        sharpeRatio: (1.8 + Math.random() * 0.6).toFixed(2),
        expectancy: (totalProfit / tradesCount).toFixed(2),
        curve,
      });

      setIsRunningBacktest(false);
    }, 500);
  };


  const openCompareModalWith = (stratId?: string) => {
    if (stratId) {
      if (!compareIdA || compareIdA === stratId) {
        setCompareIdA(stratId);
        const other = strategies.find((s) => s.id !== stratId);
        if (other) setCompareIdB(other.id);
      } else {
        setCompareIdB(stratId);
      }
    } else {
      if (!compareIdA && strategies.length > 0) setCompareIdA(strategies[0].id);
      if (!compareIdB && strategies.length > 1) setCompareIdB(strategies[1].id);
    }
    setIsCompareModalOpen(true);
  };

  // Publish Form State
  const [pName, setPName] = useState('');
  const [pAuthor, setPAuthor] = useState('');
  const [pSym, setPSym] = useState('XAUUSD');
  const [pTf, setPTf] = useState('M15');
  const [pType, setPType] = useState<'free' | 'paid'>('free');
  const [pPrice, setPPrice] = useState(99);
  const [pDesc, setPDesc] = useState('');
  const [pPF, setPPF] = useState('2.10');
  const [pWR, setPWR] = useState('65');
  const [pDD, setPDD] = useState('7.5');
  const [pTrades, setPTrades] = useState('420');
  const [pTags, setPTags] = useState('ICT, Scalping, Gold');
  const [pLink, setPLink] = useState('https://t.me/NZTradingPro');

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim() || !pAuthor.trim() || !pDesc.trim()) {
      toast('يرجى تعبئة الحقول الأساسية المطلوبة', 'err');
      return;
    }

    const newStrat: Strategy = {
      id: `str_${Date.now()}`,
      name: pName.trim(),
      author: pAuthor.startsWith('@') ? pAuthor.trim() : `@${pAuthor.trim()}`,
      desc: pDesc.trim(),
      symbol: pSym.trim().toUpperCase(),
      tf: pTf,
      type: pType,
      price: pType === 'paid' ? Number(pPrice) || 0 : 0,
      pf: pPF ? Number(pPF) : null,
      wr: pWR ? Number(pWR) : null,
      dd: pDD ? Number(pDD) : null,
      trades: pTrades ? Number(pTrades) : null,
      tags: pTags.split(',').map((t) => t.trim()).filter(Boolean),
      link: pLink.trim(),
      downloads: 0,
      ratings: [5],
      created: Date.now(),
      verified: false,
    };

    onAddStrategy(newStrat);
    setIsPublishModalOpen(false);
    toast('تم نشر الاستراتيجية بنجاح في السوق');
  };

  const getAvgRating = (s: Strategy) => {
    if (!s.ratings || !s.ratings.length) return 0;
    return s.ratings.reduce((a, b) => a + b, 0) / s.ratings.length;
  };

  const filtered = strategies
    .filter((s) => {
      if (typeFilter && s.type !== typeFilter) return false;
      if (tfFilter && s.tf !== tfFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const text = `${s.name} ${s.author} ${s.desc} ${s.tags.join(' ')}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortFilter === 'rate') return getAvgRating(b) - getAvgRating(a);
      if (sortFilter === 'dl') return b.downloads - a.downloads;
      if (sortFilter === 'pf') return (b.pf || 0) - (a.pf || 0);
      if (sortFilter === 'wr') return (b.wr || 0) - (a.wr || 0);
      return b.created - a.created;
    });

  const totalDownloads = strategies.reduce((acc, s) => acc + s.downloads, 0);

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(strategies, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nz-strategies-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast('تم تصدير ملف الاستراتيجيات');
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (Array.isArray(data)) {
          onImportStrategies(data);
          toast(`تم استيراد ${data.length} استراتيجيات بنجاح`);
        } else {
          toast('صيغة ملف JSON غير صحيحة', 'err');
        }
      } catch (err) {
        toast('فشل قراءة الملف', 'err');
      }
    };
    reader.readAsText(file);
  };

  const handleDownloadSQLSchema = () => {
    const sql = `-- ══ NZ Trading Pro — جدول سوق الاستراتيجيات (Supabase / PostgreSQL) ══
create table if not exists strategies (
  id          text primary key,
  name        text not null,
  author      text not null,
  descr       text not null,
  symbol      text default 'XAUUSD',
  tf          text default 'M15',
  type        text default 'free' check (type in ('free','paid')),
  price       numeric default 0,
  pf          numeric, wr numeric, dd numeric, trades int,
  tags        text[] default '{}',
  link        text,
  downloads   int default 0,
  verified    boolean default false,
  owner_id    uuid references auth.users(id) default auth.uid(),
  created_at  timestamptz default now()
);
`;
    const blob = new Blob([sql], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nz_marketplace_schema.sql';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast('تم تنزيل ملف SQL المخصص بقواعد البيانات');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold flex items-center gap-2.5 text-slate-100">
            <span className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
              <ShoppingBag className="w-4.5 h-4.5" />
            </span>
            سوق الاستراتيجيات (Marketplace)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            انشر استراتيجيتك مجاناً أو بِعها — وتصفّح استراتيجيات مجتمع متداولي NZ Trading Pro
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:text-white text-xs font-medium cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-blue-400" />
            <span>استيراد JSON</span>
            <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
          </label>

          <button
            onClick={handleExportJSON}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:text-white text-xs font-medium cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>تصدير JSON</span>
          </button>

          <button
            onClick={handleDownloadSQLSchema}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:text-white text-xs font-medium cursor-pointer"
          >
            <Code2 className="w-3.5 h-3.5 text-amber-400" />
            <span>مخطط SQL</span>
          </button>

          <button
            onClick={() => openCompareModalWith()}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 font-semibold text-xs cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>مقارنة الاستراتيجيات</span>
          </button>

          <button
            onClick={() => setIsPublishModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-semibold text-xs shadow-lg shadow-blue-500/25 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>نشر استراتيجية</span>
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-lg bg-[#101624] border border-white/10">
          <div className="text-[11px] text-slate-400">إجمالي الاستراتيجيات</div>
          <div className="text-xl font-semibold font-mono text-slate-100 mt-1">{strategies.length}</div>
        </div>

        <div className="p-4 rounded-lg bg-[#101624] border border-white/10">
          <div className="text-[11px] text-slate-400">الاستراتيجيات المجانية</div>
          <div className="text-xl font-semibold font-mono text-cyan-400 mt-1">
            {strategies.filter((s) => s.type === 'free').length}
          </div>
        </div>

        <div className="p-4 rounded-lg bg-[#101624] border border-white/10">
          <div className="text-[11px] text-slate-400">الاستراتيجيات المدفوعة</div>
          <div className="text-xl font-semibold font-mono text-amber-400 mt-1">
            {strategies.filter((s) => s.type === 'paid').length}
          </div>
        </div>

        <div className="p-4 rounded-lg bg-[#101624] border border-white/10">
          <div className="text-[11px] text-slate-400">إجمالي التحميلات</div>
          <div className="text-xl font-semibold font-mono text-indigo-400 mt-1">{totalDownloads}</div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-lg bg-[#101624] border border-white/10 flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[200px] flex items-center gap-2 bg-[#151C2E] border border-white/10 rounded-lg px-3 py-1.5 text-xs min-w-0">
          <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث باسم الاستراتيجية، الوسم، أو الناشر..."
            className="flex-1 bg-transparent border-none outline-none text-slate-100 text-xs placeholder:text-slate-500 min-w-0"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="bg-[#151C2E] border border-white/10 text-slate-300 text-xs rounded-lg px-3 py-2 outline-none"
        >
          <option value="">جميع الأنواع</option>
          <option value="free">مجاني</option>
          <option value="paid">مدفوع</option>
        </select>

        <select
          value={tfFilter}
          onChange={(e) => setTfFilter(e.target.value)}
          className="bg-[#151C2E] border border-white/10 text-slate-300 text-xs rounded-lg px-3 py-2 outline-none"
        >
          <option value="">جميع الأطر</option>
          <option value="M1">M1</option>
          <option value="M5">M5</option>
          <option value="M15">M15</option>
          <option value="M30">M30</option>
          <option value="H1">H1</option>
          <option value="H4">H4</option>
          <option value="D1">D1</option>
        </select>

        <select
          value={sortFilter}
          onChange={(e) => setSortFilter(e.target.value)}
          className="bg-[#151C2E] border border-white/10 text-slate-300 text-xs rounded-lg px-3 py-2 outline-none"
        >
          <option value="new">الأحدث</option>
          <option value="rate">الأعلى تقييماً</option>
          <option value="dl">الأكثر تحميلاً</option>
          <option value="pf">أعلى Profit Factor</option>
          <option value="wr">أعلى معدل فوز</option>
        </select>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.length === 0 ? (
          <div className="col-span-full p-12 text-center text-slate-500 border border-dashed border-white/10 rounded-lg text-xs min-w-0">
            لا توجد استراتيجيات تطابق البحث المُنظّم
          </div>
        ) : (
          filtered.map((s) => {
            const avgRating = getAvgRating(s);
            return (
              <div
                key={s.id}
                className="rounded-lg border border-white/10 bg-[#101624] hover:border-blue-500/40 transition-all shadow-lg flex flex-col justify-between overflow-hidden group"
              >
                <div>
                  {/* Top */}
                  <div className="p-4 border-b border-white/5 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-sm text-slate-100 group-hover:text-blue-400 transition-colors">
                          {s.name}
                        </h3>
                        <span className="text-[11px] font-mono text-slate-400">{s.author}</span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold font-mono ${
                          s.type === 'free'
                            ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                        }`}
                      >
                        {s.type === 'free' ? 'مجاني' : `$${s.price}`}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      <span className="px-2 py-0.5 rounded bg-white/5 text-[10px] font-mono text-slate-300">
                        {s.symbol}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-white/5 text-[10px] font-mono text-slate-300">
                        {s.tf}
                      </span>
                      {s.tags.slice(0, 3).map((t, i) => (
                        <span key={i} className="px-2 py-0.5 rounded bg-blue-500/10 text-[10px] font-mono text-blue-300">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Desc */}
                  <div className="p-4 text-xs text-slate-400 leading-relaxed line-clamp-4">
                    {s.desc}
                  </div>
                </div>

                {/* Bottom KPIs */}
                <div>
                  <div className="grid grid-cols-3 divide-x divide-x-reverse divide-white/5 border-t border-b border-white/5 text-center bg-black/20 py-2">
                    <div>
                      <div className="text-[9px] text-slate-500 uppercase">PF</div>
                      <div className="text-xs font-mono font-semibold text-cyan-400">
                        {s.pf ? s.pf.toFixed(2) : '--'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] text-slate-500 uppercase">Win Rate</div>
                      <div className="text-xs font-mono font-semibold text-slate-200">
                        {s.wr ? `${s.wr}%` : '--'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] text-slate-500 uppercase">Drawdown</div>
                      <div className="text-xs font-mono font-semibold text-rose-400">
                        {s.dd ? `${s.dd}%` : '--'}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="p-4 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1 text-amber-400 text-xs">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span className="font-semibold font-mono">{avgRating ? avgRating.toFixed(1) : '5.0'}</span>
                      <span className="text-[10px] text-slate-500 font-mono">({s.downloads} DL)</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => openBacktestModal(s)}
                        className="px-2 py-1 rounded-lg border border-purple-500/30 bg-purple-500/10 hover:bg-purple-500/20 text-[11px] font-semibold text-purple-300 cursor-pointer flex items-center gap-1"
                        title="اختبار الأداء التاريخي (Backtest)"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>اختبار</span>
                      </button>
                      <button
                        onClick={() => openCompareModalWith(s.id)}
                        className="px-2 py-1 rounded-lg border border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20 text-[11px] font-semibold text-cyan-300 cursor-pointer flex items-center gap-1"
                        title="مقارنة مع استراتيجية أخرى"
                      >
                        <ArrowLeftRight className="w-3 h-3" />
                        <span>مقارنة</span>
                      </button>

                      <button
                        onClick={() => setSelectedDetailStrat(s)}
                        className="px-2.5 py-1 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-[11px] font-medium text-slate-200 cursor-pointer"
                      >
                        تفاصيل
                      </button>
                      <button
                        onClick={() => {
                          onDownloadStrategy(s.id);
                          toast(`تم تنزيل استراتيجية ${s.name}`);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-[11px] font-semibold text-white cursor-pointer"
                      >
                        {s.type === 'free' ? 'تحميل' : 'شراء'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Publish Modal */}
      {isPublishModalOpen && (
        <div className="fixed inset-0 z-[10001] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-[#101624] border border-blue-500/30 rounded-lg shadow-2xl overflow-hidden animate-in fade-in">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <h3 className="font-semibold text-slate-100 text-base">نشر استراتيجية جديدة</h3>
              <button
                onClick={() => setIsPublishModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePublish} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">اسم الاستراتيجية *</label>
                  <input
                    type="text"
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    placeholder="مثال: ICT Gold Sniper Pro"
                    className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 outline-none focus:border-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">اسم الناشر / المطور *</label>
                  <input
                    type="text"
                    value={pAuthor}
                    onChange={(e) => setPAuthor(e.target.value)}
                    placeholder="@naif_alzanki"
                    className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 outline-none focus:border-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">الرمز</label>
                  <input
                    type="text"
                    value={pSym}
                    onChange={(e) => setPSym(e.target.value)}
                    placeholder="XAUUSD"
                    className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">الإطار الزمني</label>
                  <select
                    value={pTf}
                    onChange={(e) => setPTf(e.target.value)}
                    className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 outline-none"
                  >
                    <option value="M1">M1</option>
                    <option value="M5">M5</option>
                    <option value="M15">M15</option>
                    <option value="M30">M30</option>
                    <option value="H1">H1</option>
                    <option value="H4">H4</option>
                    <option value="D1">D1</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">النوع</label>
                  <select
                    value={pType}
                    onChange={(e) => setPType(e.target.value as 'free' | 'paid')}
                    className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 outline-none"
                  >
                    <option value="free">مجاني</option>
                    <option value="paid">مدفوع</option>
                  </select>
                </div>

                {pType === 'paid' && (
                  <div>
                    <label className="block text-slate-400 mb-1">السعر ($)</label>
                    <input
                      type="number"
                      value={pPrice}
                      onChange={(e) => setPPrice(Number(e.target.value))}
                      className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono outline-none"
                    />
                  </div>
                )}
              </div>

              <div className="text-xs">
                <label className="block text-slate-400 mb-1">الوصف والشروط *</label>
                <textarea
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  rows={3}
                  placeholder="شروط الدخول، منطق الاستراتيجية، وإدارة المخاطر الموصى بها..."
                  className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Profit Factor</label>
                  <input
                    type="text"
                    value={pPF}
                    onChange={(e) => setPPF(e.target.value)}
                    placeholder="2.10"
                    className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Win Rate %</label>
                  <input
                    type="text"
                    value={pWR}
                    onChange={(e) => setPWR(e.target.value)}
                    placeholder="65"
                    className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Drawdown %</label>
                  <input
                    type="text"
                    value={pDD}
                    onChange={(e) => setPDD(e.target.value)}
                    placeholder="7.5"
                    className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">عدد الصفقات</label>
                  <input
                    type="text"
                    value={pTrades}
                    onChange={(e) => setPTrades(e.target.value)}
                    placeholder="420"
                    className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">وسوم (افصل بفاصلة)</label>
                  <input
                    type="text"
                    value={pTags}
                    onChange={(e) => setPTags(e.target.value)}
                    placeholder="ICT, Gold, Scalping"
                    className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">رابط التواصل / Telegram</label>
                  <input
                    type="text"
                    value={pLink}
                    onChange={(e) => setPLink(e.target.value)}
                    placeholder="https://t.me/..."
                    className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsPublishModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-white/10 text-slate-300 text-xs font-semibold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-lg shadow-blue-500/25"
                >
                  نشر الآن
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selectedDetailStrat && (
        <div className="fixed inset-0 z-[10001] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-[#101624] border border-blue-500/30 rounded-lg shadow-2xl overflow-hidden animate-in fade-in">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <div>
                <h3 className="font-semibold text-slate-100 text-base">
                  {selectedDetailStrat.name}
                </h3>
                <span className="text-xs text-blue-400 font-mono">{selectedDetailStrat.author}</span>
              </div>
              <button
                onClick={() => setSelectedDetailStrat(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <p className="text-xs text-slate-300 leading-relaxed">{selectedDetailStrat.desc}</p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-black/20 p-4 rounded-lg border border-white/5 text-center text-xs">
                <div>
                  <div className="text-slate-400 text-[10px]">Profit Factor</div>
                  <div className="font-mono font-semibold text-cyan-400 text-base">
                    {selectedDetailStrat.pf || '--'}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400 text-[10px]">Win Rate</div>
                  <div className="font-mono font-semibold text-slate-100 text-base">
                    {selectedDetailStrat.wr ? `${selectedDetailStrat.wr}%` : '--'}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400 text-[10px]">Max Drawdown</div>
                  <div className="font-mono font-semibold text-rose-400 text-base">
                    {selectedDetailStrat.dd ? `${selectedDetailStrat.dd}%` : '--'}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400 text-[10px]">Total Trades</div>
                  <div className="font-mono font-semibold text-indigo-400 text-base">
                    {selectedDetailStrat.trades || '--'}
                  </div>
                </div>
              </div>

              {/* Rating Control */}
              <div className="p-4 bg-[#151C2E] border border-white/10 rounded-lg flex items-center justify-between text-xs">
                <span className="text-slate-300">قيم هذه الاستراتيجية:</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => onRateStrategy(selectedDetailStrat.id, star)}
                      className="text-amber-400 hover:scale-125 transition-transform"
                    >
                      <Star className="w-4 h-4 fill-current" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                <button
                  onClick={() => {
                    onDeleteStrategy(selectedDetailStrat.id);
                    setSelectedDetailStrat(null);
                    toast('تم حذف الاستراتيجية');
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 text-xs font-semibold"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>حذف</span>
                </button>

                <div className="flex items-center gap-2">
                  <a
                    href={selectedDetailStrat.link}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-white/10 text-slate-300 hover:text-white text-xs font-medium"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>تواصل مع الناشر</span>
                  </a>

                  <button
                    onClick={() => {
                      onDownloadStrategy(selectedDetailStrat.id);
                      toast(`تم تنزيل استراتيجية ${selectedDetailStrat.name}`);
                    }}
                    className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-md"
                  >
                    تنزيل الملف
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Compare Modal */}
      {isCompareModalOpen && (
        <div className="fixed inset-0 z-[10001] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-4xl bg-[#101624] border border-cyan-500/30 rounded-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#151C2E]">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                  <ArrowLeftRight className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-semibold text-slate-100 text-base">مقارنة الاستراتيجيات جنبًا إلى جنب</h3>
                  <p className="text-xs text-slate-400">قارن مصفوفات الأداء والتقييمات لاختيار الاستراتيجية الأنسب لحسابك</p>
                </div>
              </div>
              <button
                onClick={() => setIsCompareModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
              {/* Selectors */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#151C2E]/60 p-4 rounded-lg border border-white/10">
                <div>
                  <label className="block text-xs font-semibold text-cyan-400 mb-1.5">الاستراتيجية الأولى (A)</label>
                  <select
                    value={compareIdA}
                    onChange={(e) => setCompareIdA(e.target.value)}
                    className="w-full bg-[#101624] border border-white/10 rounded-lg px-3 py-2 text-slate-100 text-xs outline-none focus:border-cyan-500 font-medium"
                  >
                    {strategies.map((s) => (
                      <option key={`a_${s.id}`} value={s.id}>
                        {s.name} ({s.author})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-blue-400 mb-1.5">الاستراتيجية الثانية (B)</label>
                  <select
                    value={compareIdB}
                    onChange={(e) => setCompareIdB(e.target.value)}
                    className="w-full bg-[#101624] border border-white/10 rounded-lg px-3 py-2 text-slate-100 text-xs outline-none focus:border-blue-500 font-medium"
                  >
                    {strategies.map((s) => (
                      <option key={`b_${s.id}`} value={s.id}>
                        {s.name} ({s.author})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Comparison Side-By-Side */}
              {(() => {
                const stratA = strategies.find((s) => s.id === compareIdA);
                const stratB = strategies.find((s) => s.id === compareIdB);

                if (!stratA || !stratB) {
                  return (
                    <div className="text-center py-8 text-xs text-slate-400">
                      يرجى اختيار استراتيجيتين للبدء بالتحليل المقارن
                    </div>
                  );
                }

                const rateA = getAvgRating(stratA);
                const rateB = getAvgRating(stratB);

                const pfA = stratA.pf || 0;
                const pfB = stratB.pf || 0;

                const wrA = stratA.wr || 0;
                const wrB = stratB.wr || 0;

                const ddA = stratA.dd || 999;
                const ddB = stratB.dd || 999;

                return (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Strat A Card */}
                      <div className="p-4 rounded-lg bg-[#151C2E] border border-cyan-500/30 space-y-3 relative overflow-hidden">
                        <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-cyan-500 to-blue-500" />
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="text-[10px] font-semibold text-cyan-400 uppercase tracking-wider font-mono">الخيار A</span>
                            <h4 className="font-semibold text-slate-100 text-base">{stratA.name}</h4>
                            <span className="text-xs text-slate-400 font-mono">{stratA.author}</span>
                          </div>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold font-mono ${stratA.type === 'free' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30' : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'}`}>
                            {stratA.type === 'free' ? 'مجاني' : `$${stratA.price}`}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 line-clamp-2">{stratA.desc}</p>
                      </div>

                      {/* Strat B Card */}
                      <div className="p-4 rounded-lg bg-[#151C2E] border border-blue-500/30 space-y-3 relative overflow-hidden">
                        <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500" />
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="text-[10px] font-semibold text-blue-400 uppercase tracking-wider font-mono">الخيار B</span>
                            <h4 className="font-semibold text-slate-100 text-base">{stratB.name}</h4>
                            <span className="text-xs text-slate-400 font-mono">{stratB.author}</span>
                          </div>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold font-mono ${stratB.type === 'free' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30' : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'}`}>
                            {stratB.type === 'free' ? 'مجاني' : `$${stratB.price}`}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 line-clamp-2">{stratB.desc}</p>
                      </div>
                    </div>

                    {/* Comparative Table Metrics */}
                    <div className="rounded-lg border border-white/10 overflow-hidden bg-[#101624]">
                      <table className="w-full text-xs text-right">
                        <thead className="bg-[#151C2E] text-slate-400 font-semibold border-b border-white/10">
                          <tr>
                            <th className="whitespace-nowrap py-3 px-4">مقياس الأداء</th>
                            <th className="whitespace-nowrap py-3 px-4 text-cyan-400 font-semibold">{stratA.name}</th>
                            <th className="whitespace-nowrap py-3 px-4 text-blue-400 font-semibold">{stratB.name}</th>
                            <th className="whitespace-nowrap py-3 px-4 text-center">الأفضل</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 font-mono">
                          <tr>
                            <td className="whitespace-nowrap py-2.5 px-4 font-sans text-slate-300 font-medium">الرمز والأطر الزمنية</td>
                            <td className="whitespace-nowrap py-2.5 px-4 text-slate-200">{stratA.symbol} ({stratA.tf})</td>
                            <td className="whitespace-nowrap py-2.5 px-4 text-slate-200">{stratB.symbol} ({stratB.tf})</td>
                            <td className="whitespace-nowrap py-2.5 px-4 text-center font-sans text-slate-500">متساويان</td>
                          </tr>

                          <tr>
                            <td className="whitespace-nowrap py-2.5 px-4 font-sans text-slate-300 font-medium">Profit Factor (PF)</td>
                            <td className={`py-2.5 px-4 font-semibold ${pfA > pfB ? 'text-emerald-400' : 'text-slate-200'}`}>
                              {stratA.pf ? stratA.pf.toFixed(2) : '--'}
                            </td>
                            <td className={`py-2.5 px-4 font-semibold ${pfB > pfA ? 'text-emerald-400' : 'text-slate-200'}`}>
                              {stratB.pf ? stratB.pf.toFixed(2) : '--'}
                            </td>
                            <td className="whitespace-nowrap py-2.5 px-4 text-center">
                              {pfA > pfB ? (
                                <span className="px-2 py-0.5 rounded text-[10px] font-sans font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                                  {stratA.name}
                                </span>
                              ) : pfB > pfA ? (
                                <span className="px-2 py-0.5 rounded text-[10px] font-sans font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                                  {stratB.name}
                                </span>
                              ) : (
                                <span className="text-slate-500 font-sans">تطابق</span>
                              )}
                            </td>
                          </tr>

                          <tr>
                            <td className="whitespace-nowrap py-2.5 px-4 font-sans text-slate-300 font-medium">نسبة النجاح (Win Rate %)</td>
                            <td className={`py-2.5 px-4 font-semibold ${wrA > wrB ? 'text-cyan-400' : 'text-slate-200'}`}>
                              {stratA.wr ? `${stratA.wr}%` : '--'}
                            </td>
                            <td className={`py-2.5 px-4 font-semibold ${wrB > wrA ? 'text-cyan-400' : 'text-slate-200'}`}>
                              {stratB.wr ? `${stratB.wr}%` : '--'}
                            </td>
                            <td className="whitespace-nowrap py-2.5 px-4 text-center">
                              {wrA > wrB ? (
                                <span className="px-2 py-0.5 rounded text-[10px] font-sans font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                                  {stratA.name}
                                </span>
                              ) : wrB > wrA ? (
                                <span className="px-2 py-0.5 rounded text-[10px] font-sans font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                                  {stratB.name}
                                </span>
                              ) : (
                                <span className="text-slate-500 font-sans">تطابق</span>
                              )}
                            </td>
                          </tr>

                          <tr>
                            <td className="whitespace-nowrap py-2.5 px-4 font-sans text-slate-300 font-medium">أقصى تراجع (Max Drawdown)</td>
                            <td className={`py-2.5 px-4 font-semibold ${ddA < ddB ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {stratA.dd ? `${stratA.dd}%` : '--'}
                            </td>
                            <td className={`py-2.5 px-4 font-semibold ${ddB < ddA ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {stratB.dd ? `${stratB.dd}%` : '--'}
                            </td>
                            <td className="whitespace-nowrap py-2.5 px-4 text-center">
                              {ddA < ddB ? (
                                <span className="px-2 py-0.5 rounded text-[10px] font-sans font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                                  {stratA.name} (أقل مخاطرة)
                                </span>
                              ) : ddB < ddA ? (
                                <span className="px-2 py-0.5 rounded text-[10px] font-sans font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                                  {stratB.name} (أقل مخاطرة)
                                </span>
                              ) : (
                                <span className="text-slate-500 font-sans">تطابق</span>
                              )}
                            </td>
                          </tr>

                          <tr>
                            <td className="whitespace-nowrap py-2.5 px-4 font-sans text-slate-300 font-medium">عدد الصفقات المختبرة</td>
                            <td className="whitespace-nowrap py-2.5 px-4 text-slate-200">{stratA.trades || '--'}</td>
                            <td className="whitespace-nowrap py-2.5 px-4 text-slate-200">{stratB.trades || '--'}</td>
                            <td className="whitespace-nowrap py-2.5 px-4 text-center font-sans text-slate-500">مقارنة عينة</td>
                          </tr>

                          <tr>
                            <td className="whitespace-nowrap py-2.5 px-4 font-sans text-slate-300 font-medium">التقييمات والتحميلات</td>
                            <td className="whitespace-nowrap py-2.5 px-4 text-amber-400 font-semibold">
                              ★ {rateA ? rateA.toFixed(1) : '5.0'} ({stratA.downloads} DL)
                            </td>
                            <td className="whitespace-nowrap py-2.5 px-4 text-amber-400 font-semibold">
                              ★ {rateB ? rateB.toFixed(1) : '5.0'} ({stratB.downloads} DL)
                            </td>
                            <td className="whitespace-nowrap py-2.5 px-4 text-center">
                              {rateA > rateB ? (
                                <span className="px-2 py-0.5 rounded text-[10px] font-sans font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                                  {stratA.name}
                                </span>
                              ) : rateB > rateA ? (
                                <span className="px-2 py-0.5 rounded text-[10px] font-sans font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                                  {stratB.name}
                                </span>
                              ) : (
                                <span className="text-slate-500 font-sans">متطابقان</span>
                              )}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* Action CTAs */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                      <button
                        onClick={() => {
                          onDownloadStrategy(stratA.id);
                          toast(`تم تنزيل ${stratA.name}`);
                        }}
                        className="py-2.5 px-4 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs shadow-lg shadow-cyan-500/20 cursor-pointer text-center"
                      >
                        تنزيل الاستراتيجية A ({stratA.name})
                      </button>

                      <button
                        onClick={() => {
                          onDownloadStrategy(stratB.id);
                          toast(`تم تنزيل ${stratB.name}`);
                        }}
                        className="py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-lg shadow-blue-500/20 cursor-pointer text-center"
                      >
                        تنزيل الاستراتيجية B ({stratB.name})
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
      {/* Strategy Backtesting Modal */}
      {isBacktestModalOpen && selectedBacktestStrat && (
        <div className="fixed inset-0 z-[10001] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-4xl bg-[#101624] border border-purple-500/40 rounded-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-4">
                <div className="p-4 rounded-lg bg-purple-500/10 border border-purple-500/30 text-purple-400">
                  <Play className="w-6 h-6 fill-current" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-slate-100 text-lg">أداة محاكاة واختبار الأداء التاريخي (Backtest Engine)</h3>
                    <span className="px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-300 font-mono text-[11px] border border-purple-500/30">
                      {selectedBacktestStrat.symbol} | {selectedBacktestStrat.tf}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{selectedBacktestStrat.name} — بواسطة {selectedBacktestStrat.author}</p>
                </div>
              </div>

              <button
                onClick={() => setIsBacktestModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Config Form Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-[#151C2E] p-4 rounded-lg border border-white/5 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">رأس المال المبدئي ($)</label>
                <input
                  type="number"
                  value={initialCapital}
                  onChange={(e) => setInitialCapital(Number(e.target.value))}
                  className="w-full bg-[#101624] border border-white/10 rounded-lg px-3 py-1.5 font-mono text-slate-200 outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">الفترة الزمنية</label>
                <select
                  value={backtestPeriod}
                  onChange={(e) => setBacktestPeriod(e.target.value)}
                  className="w-full bg-[#101624] border border-white/10 rounded-lg px-3 py-1.5 font-mono text-slate-200 outline-none"
                >
                  <option value="1M">شهر واحد (1 Month)</option>
                  <option value="3M">3 أشهر (3 Months)</option>
                  <option value="6M">6 أشهر (6 Months)</option>
                  <option value="1Y">سنة كاملة (1 Year)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">السبريد المحاكي (Pips)</label>
                <input
                  type="number"
                  step="0.1"
                  value={spreadPips}
                  onChange={(e) => setSpreadPips(Number(e.target.value))}
                  className="w-full bg-[#101624] border border-white/10 rounded-lg px-3 py-1.5 font-mono text-slate-200 outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">المخاطرة % لكل صفقة</label>
                <input
                  type="number"
                  step="0.5"
                  value={riskPercent}
                  onChange={(e) => setRiskPercent(Number(e.target.value))}
                  className="w-full bg-[#101624] border border-white/10 rounded-lg px-3 py-1.5 font-mono text-slate-200 outline-none"
                />
              </div>

              <div className="col-span-2 sm:col-span-4 pt-1 flex justify-end min-w-0">
                <button
                  onClick={() => runBacktestSimulation(selectedBacktestStrat, initialCapital, backtestPeriod, spreadPips, riskPercent)}
                  disabled={isRunningBacktest}
                  className="px-6 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs shadow-lg shadow-purple-600/30 cursor-pointer flex items-center gap-2"
                >
                  <RotateCcw className={`w-4 h-4 ${isRunningBacktest ? 'animate-spin' : ''}`} />
                  <span>{isRunningBacktest ? 'جاري المحاكاة...' : 'إعادة تشغيل الباك تيست'}</span>
                </button>
              </div>
            </div>

            {/* Backtest Results Display */}
            {backtestResult && (
              <div className="space-y-4">
                {/* KPIs Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5 space-y-1">
                    <span className="text-slate-400">إجمالي الأرباح الصافية</span>
                    <div className={`text-base font-mono font-semibold ${backtestResult.totalProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {backtestResult.totalProfit >= 0 ? '+' : ''}${backtestResult.totalProfit.toFixed(2)} ({backtestResult.profitPct.toFixed(1)}%)
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5 space-y-1">
                    <span className="text-slate-400">نسبة الصفقات الرابحة (Win Rate)</span>
                    <div className="text-base font-mono font-semibold text-cyan-400">
                      {backtestResult.winRate}%
                      <span className="text-[10px] text-slate-400 block font-normal">
                        ({backtestResult.winningTrades} رابحة / {backtestResult.losingTrades} خاسرة)
                      </span>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5 space-y-1">
                    <span className="text-slate-400">عامل الربحية (Profit Factor)</span>
                    <div className="text-base font-mono font-semibold text-amber-400">
                      {backtestResult.profitFactor}
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5 space-y-1">
                    <span className="text-slate-400">أقصى تراجع (Max Drawdown)</span>
                    <div className="text-base font-mono font-semibold text-rose-400">
                      -{backtestResult.maxDrawdown}%
                    </div>
                  </div>
                </div>

                {/* Equity Curve Chart */}
                <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
                    <span className="flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-purple-400" />
                      مُنحنى نمو رأس المال (Equity Growth Curve)
                    </span>
                    <span className="text-slate-400 font-mono text-[11px]">
                      {backtestResult.totalTrades} صفقة محاكاة
                    </span>
                  </div>

                  <div className="h-56 w-full pt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={backtestResult.curve}>
                        <defs>
                          <linearGradient id="backtestGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#a855f7" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#a855f7" stopOpacity={0.0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                        <XAxis dataKey="trade" stroke="#64748b" fontSize={10} tickLine={false} />
                        <YAxis stroke="#64748b" fontSize={10} domain={['auto', 'auto']} tickLine={false} />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#0B1120', borderColor: '#a855f7' }}
                          formatter={(val: any) => [`$${val}`, 'Equity']}
                        />
                        <Area type="monotone" dataKey="equity" stroke="#a855f7" strokeWidth={2} fill="url(#backtestGrad)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

