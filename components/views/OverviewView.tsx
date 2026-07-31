'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { License, TradeHistoryItem } from '@/lib/types';
import { LayoutDashboard, CheckCircle2, AlertOctagon, BarChart3, Bot as BotIcon, TrendingUp, DollarSign, NotebookPen, Save, Check } from 'lucide-react';
import { toast } from '@/lib/toast';


import { AccountsStatsDashboard } from '@/components/AccountsStatsDashboard';

import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';

interface OverviewViewProps {
  licenses: License[];
  tradeHistory?: TradeHistoryItem[];
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-[#0B1120] border border-white/15 p-4 rounded-lg shadow-2xl text-xs space-y-1">
        <div className="font-semibold text-slate-200 border-b border-white/10 pb-1 mb-1 flex items-center justify-between gap-4">
          <span>التاريخ: {data.dateLabel}</span>
          <span className="text-[10px] text-slate-400 font-mono">({data.dateKey})</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-slate-400">الربح اليومي:</span>
          <span className={`font-mono font-semibold ${data.dailyPnl >= 0 ? 'text-cyan-400' : 'text-rose-400'}`}>
            ${data.dailyPnl.toFixed(2)}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-slate-400">الربح التراكمي:</span>
          <span className={`font-mono font-semibold ${data.cumPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            ${data.cumPnl.toFixed(2)}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-slate-400">عدد الصفقات:</span>
          <span className="font-mono text-slate-200 font-semibold">{data.tradesCount}</span>
        </div>
      </div>
    );
  }
  return null;
};

export function OverviewView({ licenses, tradeHistory = [] }: OverviewViewProps) {
  const activeCount = licenses.filter((l) => l.status === 'active').length;
  const expiredCount = licenses.filter((l) => l.status === 'expired' || l.status === 'suspended').length;

  const [quickNotes, setQuickNotes] = useState<string>('');
  
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('nz_overview_quick_notes');
        if (saved) {
          // eslint-disable-next-line react-hooks/exhaustive-deps
          setQuickNotes(saved);
        }
      } catch {}
    }
  }, []);
  const [isSaved, setIsSaved] = useState<boolean>(false);

  const handleSaveNotes = () => {
    try {
      localStorage.setItem('nz_overview_quick_notes', quickNotes);
      setIsSaved(true);
      toast('تم حفظ الملاحظات السريعة بنجاح');
      setTimeout(() => setIsSaved(false), 2000);
    } catch {
      toast('حدث خطأ أثناء حفظ الملاحظات', 'err');
    }
  };

  // Bot usage ranking
  const botUsageMap: Record<string, number> = {};
  licenses.forEach((l) => {
    botUsageMap[l.bot_name] = (botUsageMap[l.bot_name] || 0) + 1;
  });

  const sortedBots = Object.entries(botUsageMap).sort((a, b) => b[1] - a[1]);
  const maxUsage = sortedBots.length ? sortedBots[0][1] : 1;

  // 30-Day P&L Aggregation for Recharts
  const chartData = useMemo(() => {
    const result = [];
    const now = new Date();

    const pnlByDate: Record<string, { dailyPnl: number; count: number }> = {};

    tradeHistory.forEach((t) => {
      const d = new Date(t.time * 1000);
      const dateKey = d.toISOString().slice(0, 10);
      if (!pnlByDate[dateKey]) {
        pnlByDate[dateKey] = { dailyPnl: 0, count: 0 };
      }
      pnlByDate[dateKey].dailyPnl += t.profit;
      pnlByDate[dateKey].count += 1;
    });

    let cumPnl = 0;

    for (let i = 29; i >= 0; i--) {
      const day = new Date();
      day.setDate(now.getDate() - i);
      const dateKey = day.toISOString().slice(0, 10);
      const label = `${day.getMonth() + 1}/${day.getDate()}`;

      const entry = pnlByDate[dateKey] || { dailyPnl: 0, count: 0 };
      cumPnl += entry.dailyPnl;

      result.push({
        dateKey,
        dateLabel: label,
        dailyPnl: Number(entry.dailyPnl.toFixed(2)),
        cumPnl: Number(cumPnl.toFixed(2)),
        tradesCount: entry.count,
      });
    }

    return result;
  }, [tradeHistory]);

  const total30dPnl = chartData.reduce((acc, d) => acc + d.dailyPnl, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold flex items-center gap-2.5 text-slate-100">
          <span className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
            <LayoutDashboard className="w-4.5 h-4.5" />
          </span>
          نظرة عامة (Dashboard Overview)
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          ملخص التراخيص النشطة، تذبذب الأرباح خلال 30 يوماً، والبوتات الأكثر انتشاراً
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-6 rounded-lg bg-[#101624] border border-white/10 shadow-lg space-y-1">
          <div className="text-xs text-slate-400 font-medium">إجمالي التراخيص</div>
          <div className="text-3xl font-semibold font-mono text-slate-100">{licenses.length}</div>
          <div className="text-[11px] text-slate-500">مسجلة في قاعدة البيانات المحلية</div>
        </div>

        <div className="p-6 rounded-lg bg-[#101624] border border-white/10 shadow-lg space-y-1">
          <div className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
            <span>التراخيص الفعّالة</span>
          </div>
          <div className="text-3xl font-semibold font-mono text-cyan-400">{activeCount}</div>
          <div className="text-[11px] text-cyan-400/70">تراخيص تعمل الآن على Terminal</div>
        </div>

        <div className="p-6 rounded-lg bg-[#101624] border border-white/10 shadow-lg space-y-1">
          <div className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
            <AlertOctagon className="w-3.5 h-3.5 text-rose-400" />
            <span>الموقوفة أو المنتهية</span>
          </div>
          <div className="text-3xl font-semibold font-mono text-rose-400">{expiredCount}</div>
          <div className="text-[11px] text-rose-400/70">تحتاج لتجديد الاشتراك</div>
        </div>

        <div className="p-6 rounded-lg bg-[#101624] border border-white/10 shadow-lg space-y-1">
          <div className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
            <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
            <span>أرباح آخر 30 يوماً</span>
          </div>
          <div className={`text-3xl font-semibold font-mono ${total30dPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            ${total30dPnl.toFixed(2)}
          </div>
          <div className="text-[11px] text-slate-400">مجموع الأرباح المغلقة</div>
        </div>
      </div>

      {/* Quick Notes Section */}
      <div className="p-6 rounded-lg bg-[#101624] border border-white/10 space-y-3 shadow-xl">
        <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
          <div className="flex items-center gap-2">
            <NotebookPen className="w-4 h-4 text-cyan-400" />
            <span className="text-sm font-semibold text-slate-200">
              الملاحظات السريعة وملخص اليوم (Quick Notes)
            </span>
          </div>
          <button
            onClick={handleSaveNotes}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              isSaved
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                : 'bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
            }`}
          >
            {isSaved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            <span>{isSaved ? 'تم الحفظ!' : 'حفظ الملاحظة'}</span>
          </button>
        </div>

        <textarea
          value={quickNotes}
          onChange={(e) => setQuickNotes(e.target.value)}
          placeholder="اكتب هنا ملخص تداول اليوم، الأفكار، أو التوصيات الخاصة للرجوع إليها لاحقاً..."
          rows={3}
          className="w-full p-4 rounded-lg bg-[#151C2E] border border-white/10 focus:border-cyan-500/50 text-slate-200 placeholder-slate-500 text-xs font-mono transition-all outline-none resize-y"
        />
        <div className="text-[10px] text-slate-500 text-left dir-ltr">
          * Saved locally in browser storage (localStorage)
        </div>
      </div>

      {/* Recharts Real-Time 30-Day Line Chart */}
      <div className="p-6 rounded-lg bg-[#101624] border border-white/10 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-cyan-400" />
            <span>تذبذب الأرباح والخسائر اليومية والتراكمية (آخر 30 يوماً)</span>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
              <span className="text-slate-300">الربح اليومي</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              <span className="text-slate-300">الربح التراكمي</span>
            </div>
          </div>
        </div>

        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="pnlDailyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22D3EE" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
              <XAxis dataKey="dateLabel" stroke="#64748B" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine y={0} stroke="#475569" strokeDasharray="3 3" />
              <Area type="monotone" dataKey="dailyPnl" fill="url(#pnlDailyGrad)" stroke="#22D3EE" strokeWidth={2} />
              <Line type="monotone" dataKey="cumPnl" stroke="#3B82F6" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Accounts Performance Comparative Dashboard */}
      <AccountsStatsDashboard licenses={licenses} tradeHistory={tradeHistory} />

      {/* Top 10 Forex & Crypto Brokers Widget */}
      

      {/* Live Watchlist Widget */}
      

      {/* Trading Calendar Economic Widget */}
      

      {/* Bot Usage Ranking */}
      <div className="p-6 rounded-lg bg-[#101624] border border-white/10 space-y-4 shadow-xl">
        <div className="text-sm font-semibold text-slate-200 flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-blue-400" />
          <span>أكثر بوتات الذهب استخداماً وطلباً</span>
        </div>

        <div className="space-y-3">
          {sortedBots.length === 0 ? (
            <div className="text-xs text-slate-500 py-6 text-center">
              لا توجد بيانات تراخيص مسجلة لعرض الإحصائيات
            </div>
          ) : (
            sortedBots.map(([botName, count]) => {
              const pct = Math.round((count / maxUsage) * 100);
              return (
                <div key={botName} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                      <BotIcon className="w-3.5 h-3.5 text-blue-400" />
                      <span>{botName}</span>
                    </span>
                    <span className="font-mono text-slate-400 text-[11px]">{count} تراخيص</span>
                  </div>

                  <div className="w-full h-2.5 bg-[#1B2337] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
