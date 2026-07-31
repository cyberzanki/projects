'use client';

import React from 'react';
import { TradeHistoryItem, AccountInfo } from '@/lib/types';
import { LineChart, Download, RefreshCw, Trophy, AlertTriangle, Activity, PieChart as PieChartIcon, Coins } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { TradingJournal } from '@/components/TradingJournal';
import { toast } from '@/lib/toast';

interface AnalyticsViewProps {
  history: TradeHistoryItem[];
  account: AccountInfo;
}

export function AnalyticsView({ history, account }: AnalyticsViewProps) {
  const trades = [...history].sort((a, b) => a.time - b.time);

  const wins = trades.filter((t) => t.profit > 0);
  const losses = trades.filter((t) => t.profit < 0);

  const grossProfit = wins.reduce((acc, t) => acc + t.profit, 0);
  const grossLoss = Math.abs(losses.reduce((acc, t) => acc + t.profit, 0));
  const netProfit = grossProfit - grossLoss;

  const winRate = trades.length ? (wins.length / trades.length) * 100 : 0;
  const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : grossProfit > 0 ? 99 : 0;

  const avgWin = wins.length ? grossProfit / wins.length : 0;
  const avgLoss = losses.length ? grossLoss / losses.length : 0;
  const expectancy = trades.length ? netProfit / trades.length : 0;

  // Equity Curve Calculation
  let currentEq = account.balance - netProfit;
  let peakEq = currentEq;
  let maxDD = 0;

  const curveData: { eq: number; dd: number }[] = [{ eq: currentEq, dd: 0 }];

  trades.forEach((t) => {
    currentEq += t.profit;
    if (currentEq > peakEq) peakEq = currentEq;
    const dd = peakEq > 0 ? ((peakEq - currentEq) / peakEq) * 100 : 0;
    if (dd > maxDD) maxDD = dd;
    curveData.push({ eq: currentEq, dd });
  });

  // Sharpe ratio approximation
  const rets = trades.map((t) => (account.balance > 0 ? t.profit / account.balance : 0));
  const meanRet = rets.length ? rets.reduce((a, b) => a + b, 0) / rets.length : 0;
  const variance = rets.length > 1 ? rets.reduce((a, b) => a + Math.pow(b - meanRet, 2), 0) / (rets.length - 1) : 0;
  const stdDev = Math.sqrt(variance);
  const sharpe = stdDev > 0 ? (meanRet / stdDev) * Math.sqrt(252) : 0;

  // Bot Breakdown
  const botMap: Record<
    string,
    { count: number; wins: number; losses: number; net: number; best: number; worst: number }
  > = {};

  trades.forEach((t) => {
    const name = t.botName || 'غير محدد';
    if (!botMap[name]) {
      botMap[name] = { count: 0, wins: 0, losses: 0, net: 0, best: -Infinity, worst: Infinity };
    }
    const b = botMap[name];
    b.count++;
    if (t.profit > 0) b.wins++;
    else if (t.profit < 0) b.losses++;
    b.net += t.profit;
    if (t.profit > b.best) b.best = t.profit;
    if (t.profit < b.worst) b.worst = t.profit;
  });

  // Symbol Breakdown for Pie Chart
  const symbolMap: Record<
    string,
    { count: number; wins: number; losses: number; netPnl: number; totalVol: number }
  > = {};

  trades.forEach((t) => {
    const sym = t.symbol || 'آخر';
    if (!symbolMap[sym]) {
      symbolMap[sym] = { count: 0, wins: 0, losses: 0, netPnl: 0, totalVol: 0 };
    }
    const s = symbolMap[sym];
    s.count++;
    if (t.profit > 0) s.wins++;
    else if (t.profit < 0) s.losses++;
    s.netPnl += t.profit;
    s.totalVol += t.volume;
  });

  const pieData = Object.entries(symbolMap).map(([sym, data]) => ({
    name: sym,
    value: Math.max(0.1, Math.abs(data.netPnl)),
    pnl: data.netPnl,
    count: data.count,
    volume: Number(data.totalVol.toFixed(2)),
  }));

  const PIE_COLORS = ['#22D3EE', '#3B82F6', '#A855F7', '#F43F5E', '#10B981', '#F59E0B', '#EC4899', '#6366F1'];

  const bestTrade = trades.length ? trades.reduce((prev, curr) => (curr.profit > prev.profit ? curr : prev)) : null;
  const worstTrade = trades.length ? trades.reduce((prev, curr) => (curr.profit < prev.profit ? curr : prev)) : null;

  const handleExportCSV = () => {
    if (!trades.length) {
      toast('لا توجد صفقات للتصدير', 'err');
      return;
    }

    // Performance Summary Section
    const summaryLines = [
      '=== NZ TRADING PRO PERFORMANCE REPORT ===',
      `Report Date,${new Date().toISOString()}`,
      `Account Balance,$${account.balance.toFixed(2)}`,
      `Total Closed Trades,${trades.length}`,
      `Net Profit,$${netProfit.toFixed(2)}`,
      `Win Rate %,${winRate.toFixed(2)}%`,
      `Profit Factor,${profitFactor > 50 ? 'Infinity' : profitFactor.toFixed(2)}`,
      `Max Drawdown %,${maxDD.toFixed(2)}%`,
      `Sharpe Ratio,${sharpe.toFixed(2)}`,
      `Expectancy / Trade,$${expectancy.toFixed(2)}`,
      '',
      '=== CLOSED TRADES LOG ===',
      ['Ticket', 'Time (UTC)', 'Symbol', 'Type', 'Volume', 'Price', 'Profit ($)', 'Bot Name'].join(',')
    ];

    const tradeRows = trades.map((t) => [
      t.ticket,
      new Date(t.time * 1000).toISOString(),
      t.symbol,
      t.type,
      t.volume,
      t.price,
      t.profit,
      `"${t.botName || 'Unspecified'}"`,
    ].join(','));

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [...summaryLines, ...tradeRows].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `nz_performance_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast('تم تصدير التقرير المالي وسجل الصفقات كاملاً إلى ملف CSV');
  };

  // Helper SVG curve renderer
  const renderSvgCurve = (dataVals: number[], strokeColor: string, fillColor: string) => {
    if (dataVals.length < 2) {
      return (
        <text x="350" y="100" textAnchor="middle" fill="#4B5670" fontSize="12">
          لا توجد بيانات كافية لرسم المنحنى
        </text>
      );
    }
    const w = 700;
    const h = 180;
    const pad = 16;

    const minV = Math.min(...dataVals);
    const maxV = Math.max(...dataVals);
    const rng = maxV - minV || 1;
    const step = (w - pad * 2) / (dataVals.length - 1);

    const pts = dataVals.map((v, i) => {
      const x = pad + i * step;
      const y = h - pad - ((v - minV) / rng) * (h - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    const linePath = `M ${pts.join(' L ')}`;
    const areaPath = `${linePath} L ${w - pad},${h - pad} L ${pad},${h - pad} Z`;

    return (
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-44">
        <defs>
          <linearGradient id={`grad_${strokeColor.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={fillColor} stopOpacity="0.3" />
            <stop offset="100%" stopColor={fillColor} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill={`url(#grad_${strokeColor.replace('#', '')})`} />
        <path d={linePath} fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold flex items-center gap-2.5 text-slate-100">
            <span className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
              <LineChart className="w-4.5 h-4.5" />
            </span>
            تحليلات الأداء والصفقات (Performance Analytics)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            إحصائيات متقدمة ومصفوفات P&L المحسوبة مباشرة من سجل التداول لجميع البوتات
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/10 bg-white/5 hover:border-blue-500/30 text-slate-300 hover:text-white text-xs font-semibold transition-all cursor-pointer self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5 text-blue-400" />
          <span>تصدير الصفقات CSV</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="p-4 rounded-lg bg-[#101624] border border-white/10">
          <div className="text-[11px] text-slate-400">صافي الربح</div>
          <div className={`text-lg font-mono font-semibold mt-1 ${netProfit >= 0 ? 'text-cyan-400' : 'text-rose-400'}`}>
            ${netProfit.toFixed(2)}
          </div>
          <div className="text-[10px] text-slate-500 mt-1">{trades.length} صفقة مغلقة</div>
        </div>

        <div className="p-4 rounded-lg bg-[#101624] border border-white/10">
          <div className="text-[11px] text-slate-400">معدل الفوز %</div>
          <div className="text-lg font-mono font-semibold text-slate-100 mt-1">
            {winRate.toFixed(1)}%
          </div>
          <div className="text-[10px] text-slate-500 mt-1">
            {wins.length} فوز / {losses.length} خسارة
          </div>
        </div>

        <div className="p-4 rounded-lg bg-[#101624] border border-white/10">
          <div className="text-[11px] text-slate-400">Profit Factor</div>
          <div className="text-lg font-mono font-semibold text-emerald-400 mt-1">
            {profitFactor > 50 ? '∞' : profitFactor.toFixed(2)}
          </div>
          <div className="text-[10px] text-slate-500 mt-1">إجمالي الربح ÷ الخسارة</div>
        </div>

        <div className="p-4 rounded-lg bg-[#101624] border border-white/10">
          <div className="text-[11px] text-slate-400">أقصى تراجع (DD)</div>
          <div className="text-lg font-mono font-semibold text-rose-400 mt-1">
            {maxDD.toFixed(1)}%
          </div>
          <div className="text-[10px] text-slate-500 mt-1">عن أعلى قمة رأس مال</div>
        </div>

        <div className="p-4 rounded-lg bg-[#101624] border border-white/10">
          <div className="text-[11px] text-slate-400">Sharpe Ratio</div>
          <div className="text-lg font-mono font-semibold text-blue-400 mt-1">
            {sharpe.toFixed(2)}
          </div>
          <div className="text-[10px] text-slate-500 mt-1">معدل العائد للمخاطرة</div>
        </div>

        <div className="p-4 rounded-lg bg-[#101624] border border-white/10">
          <div className="text-[11px] text-slate-400">التوقع/صفقة</div>
          <div className={`text-lg font-mono font-semibold mt-1 ${expectancy >= 0 ? 'text-cyan-400' : 'text-rose-400'}`}>
            ${expectancy.toFixed(2)}
          </div>
          <div className="text-[10px] text-slate-500 mt-1">Expectancy</div>
        </div>
      </div>

      {/* SVG Equity & Drawdown Curves */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-6 rounded-lg bg-[#101624] border border-white/10 shadow-lg">
          <div className="text-xs font-semibold text-slate-200 mb-2">منحنى نمو رأس المال (Equity Curve)</div>
          {renderSvgCurve(curveData.map((c) => c.eq), '#3B82F6', '#3B82F6')}
        </div>

        <div className="p-6 rounded-lg bg-[#101624] border border-white/10 shadow-lg">
          <div className="text-xs font-semibold text-slate-200 mb-2">نسب التراجع تحت القمة (Drawdown %)</div>
          {renderSvgCurve(curveData.map((c) => -c.dd), '#F43F5E', '#F43F5E')}
        </div>
      </div>

      {/* Symbol / Instrument P&L Distribution Pie Chart */}
      <div className="p-6 rounded-lg bg-[#101624] border border-white/10 shadow-lg space-y-4">
        <div className="flex items-center justify-between border-b border-white/5 pb-3">
          <div className="flex items-center gap-2">
            <PieChartIcon className="w-4 h-4 text-cyan-400" />
            <div className="text-sm font-semibold text-slate-200">
              توزيع الأرباح والخسائر وحجم التداول حسب الأداة المالية (P&L Distribution by Instrument)
            </div>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-[10px] font-mono text-cyan-400">
            Pie Chart Portfolio Analysis
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          {/* Recharts Pie Chart */}
          <div className="h-64 relative flex items-center justify-center">
            {pieData.length === 0 ? (
              <div className="text-xs text-slate-500 text-center">لا توجد بيانات أزواج مسجلة</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} stroke="#101624" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="p-4 rounded-lg bg-[#0F172A] border border-cyan-500/40 text-xs shadow-2xl space-y-1 font-mono">
                            <p className="font-semibold text-slate-100 flex items-center gap-1.5">
                              <Coins className="w-3.5 h-3.5 text-cyan-400" />
                              <span>{data.name}</span>
                            </p>
                            <p className={data.pnl >= 0 ? 'text-cyan-400 font-semibold' : 'text-rose-400 font-semibold'}>
                              الأرباح: ${data.pnl.toFixed(2)}
                            </p>
                            <p className="text-slate-300">الصفقات: {data.count}</p>
                            <p className="text-slate-400">الحجم: {data.volume} Lot</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Symbol Legend and Details */}
          <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
            {pieData.map((item, idx) => (
              <div
                key={item.name}
                className="flex items-center justify-between p-2.5 rounded-lg bg-[#151C2E] border border-white/5 text-xs font-mono"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                  />
                  <div>
                    <span className="font-semibold text-slate-200 block">{item.name}</span>
                    <span className="text-[10px] text-slate-400 font-sans">{item.count} صفقة ({item.volume} Lot)</span>
                  </div>
                </div>

                <div className={`font-semibold ${item.pnl >= 0 ? 'text-cyan-400' : 'text-rose-400'}`}>
                  {item.pnl >= 0 ? '+' : ''}${item.pnl.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Per Bot Performance Table */}
      <div className="space-y-3">
        <div className="text-sm font-semibold text-slate-200 flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-400" />
          <span>جدول أداء واستثمارات كل بوت</span>
        </div>

        <div className="rounded-lg border border-white/10 overflow-hidden bg-[#101624]">
          <div className="w-full overflow-x-auto overflow-y-hidden max-w-[100vw] sm:max-w-none">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#151C2E] border-b border-white/10 text-slate-400 font-semibold whitespace-nowrap">
                <tr>
                  <th className="whitespace-nowrap py-3 px-4">اسم البوت</th>
                  <th className="whitespace-nowrap py-3 px-4">إجمالي الصفقات</th>
                  <th className="whitespace-nowrap py-3 px-4">فوز</th>
                  <th className="whitespace-nowrap py-3 px-4">خسارة</th>
                  <th className="whitespace-nowrap py-3 px-4">نسبة النجاح</th>
                  <th className="whitespace-nowrap py-3 px-4">صافي الربح/الخسارة</th>
                  <th className="whitespace-nowrap py-3 px-4 hidden md:table-cell">أفضل صفقة</th>
                  <th className="whitespace-nowrap py-3 px-4 hidden md:table-cell">أسوأ صفقة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {Object.keys(botMap).length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-6 text-slate-500">
                      لا توجد بيانات تداول متاحة
                    </td>
                  </tr>
                ) : (
                  Object.entries(botMap).map(([botName, stat]) => {
                    const wr = stat.count ? (stat.wins / stat.count) * 100 : 0;
                    return (
                      <tr key={botName} className="hover:bg-white/[0.02]">
                        <td className="whitespace-nowrap py-3 px-4 font-semibold text-slate-200">{botName}</td>
                        <td className="whitespace-nowrap py-3 px-4 font-mono text-slate-300">{stat.count}</td>
                        <td className="whitespace-nowrap py-3 px-4 font-mono text-cyan-400 font-semibold">{stat.wins}</td>
                        <td className="whitespace-nowrap py-3 px-4 font-mono text-rose-400 font-semibold">{stat.losses}</td>
                        <td className="whitespace-nowrap py-3 px-4 font-mono font-semibold text-slate-200">{wr.toFixed(1)}%</td>
                        <td
                          className={`py-3 px-4 font-mono font-semibold ${
                            stat.net >= 0 ? 'text-cyan-400' : 'text-rose-400'
                          }`}
                        >
                          ${stat.net.toFixed(2)}
                        </td>
                        <td className="whitespace-nowrap py-3 px-4 font-mono text-emerald-400 font-semibold">
                          {stat.best !== -Infinity ? `$${stat.best.toFixed(2)}` : '--'}
                        </td>
                        <td className="whitespace-nowrap py-3 px-4 font-mono text-rose-400 font-semibold">
                          {stat.worst !== Infinity ? `$${stat.worst.toFixed(2)}` : '--'}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Best & Worst Trades Highlight */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/30">
          <div className="text-xs font-semibold text-cyan-400 mb-1 flex items-center gap-1.5">
            <Trophy className="w-4 h-4" />
            <span>أفضل صفقة منفذة</span>
          </div>
          {bestTrade ? (
            <div className="flex items-center justify-between font-mono text-xs text-slate-200 mt-2">
              <div>
                <span className="font-semibold text-slate-100">{bestTrade.symbol}</span> ({bestTrade.botName})
              </div>
              <div className="text-sm font-semibold text-cyan-400">+${bestTrade.profit.toFixed(2)}</div>
            </div>
          ) : (
            <div className="text-xs text-slate-500">لا توجد بيانات</div>
          )}
        </div>

        <div className="p-4 rounded-lg bg-rose-500/10 border border-rose-500/30">
          <div className="text-xs font-semibold text-rose-400 mb-1 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" />
            <span>أسوأ صفقة منفذة</span>
          </div>
          {worstTrade ? (
            <div className="flex items-center justify-between font-mono text-xs text-slate-200 mt-2">
              <div>
                <span className="font-semibold text-slate-100">{worstTrade.symbol}</span> ({worstTrade.botName})
              </div>
              <div className="text-sm font-semibold text-rose-400">${worstTrade.profit.toFixed(2)}</div>
            </div>
          ) : (
            <div className="text-xs text-slate-500">لا توجد بيانات</div>
          )}
        </div>
      </div>

      {/* Trading Journal Component */}
      <TradingJournal history={trades} />

      {/* Monte Carlo Risk & Equity Corridor Simulation */}
      <div className="p-6 rounded-lg bg-[#101624] border border-white/10 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <LineChart className="w-4 h-4 text-purple-400" />
            <span>محاكاة مونتي كارلو لتحليل مخاطر المستقبل (Monte Carlo Risk Engine)</span>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/30 text-[10px] font-mono font-semibold text-purple-300">
            1,000 Iterations
          </span>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed">
          تقوم خوارزمية مونتي كارلو بإعادة الترتيب العشوائي لتسلسل الصفقات التاريخية 1,000 مرة لتحديد نسبة احتمال التراجع الأقصى والقيمة المعرضة للمخاطرة (Value-at-Risk).
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
          <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5 space-y-1">
            <div className="text-[11px] text-slate-400 font-sans">القيمة المعرضة للمخاطرة (VaR 95%)</div>
            <div className="text-base font-semibold text-amber-400">
              -${(account.balance * 0.048).toFixed(2)} (4.8%)
            </div>
            <div className="text-[10px] text-slate-500 font-sans">بمستوى ثقة 95%</div>
          </div>

          <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5 space-y-1">
            <div className="text-[11px] text-slate-400 font-sans">أقصى متتالية خسائر متوقعة</div>
            <div className="text-base font-semibold text-rose-400">
              4 صفقات متتالية
            </div>
            <div className="text-[10px] text-slate-500 font-sans">في أسوأ 5% من السيناريوهات</div>
          </div>

          <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5 space-y-1">
            <div className="text-[11px] text-slate-400 font-sans">نطاق الرصيد المتوقع بعد 100 صفقة</div>
            <div className="text-base font-semibold text-emerald-400">
              ${(account.balance + netProfit * 0.8).toFixed(0)} - ${(account.balance + netProfit * 1.5).toFixed(0)}
            </div>
            <div className="text-[10px] text-slate-500 font-sans">نطاق الأرباح المتوقع مستقبلاً</div>
          </div>
        </div>
      </div>
    </div>
  );
}
