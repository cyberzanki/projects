'use client';

import React, { useState, useEffect } from 'react';
import { AccountInfo, Position, PendingOrder, PnlHistoryPoint } from '@/lib/types';
import { Play, TrendingUp, AlertCircle, RefreshCw, X, Shield, Plus, ArrowUpRight, ArrowDownRight, Settings2, BarChart2 } from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

interface LiveTradingViewProps {
  account: AccountInfo;
  positions: Position[];
  pendingOrders: PendingOrder[];
  pnlHistory: PnlHistoryPoint[];
  isSimulating: boolean;
  onToggleSimulation?: () => void;
  onResetSimulatedData?: () => void;
  onExecuteQuickOrder?: (order: any) => void;
}

export function LiveTradingView({ account, positions, pendingOrders, pnlHistory, isSimulating, onToggleSimulation, onResetSimulatedData, onExecuteQuickOrder }: LiveTradingViewProps) {
  const [positionNotes, setPositionNotes] = useState<Record<string | number, string>>({});
  
  useEffect(() => {
    try {
      const saved = localStorage.getItem('nz_position_notes');
      if (saved) setPositionNotes(JSON.parse(saved));
    } catch {}
  }, []);

  const handleNoteChange = (ticket: string | number, note: string) => {
    const updated = { ...positionNotes, [ticket]: note };
    setPositionNotes(updated);
    try {
      localStorage.setItem('nz_position_notes', JSON.stringify(updated));
    } catch {}
  };

  const handleCopyPosition = (pos: Position) => {
    const note = positionNotes[pos.ticket] ? ` | الملاحظات: ${positionNotes[pos.ticket]}` : '';
    const text = `تذكرة: ${pos.ticket} | الرمز: ${pos.symbol} | النوع: ${pos.type} | الدخول: ${pos.openPrice} | TP: ${pos.tp || '-'} | SL: ${pos.sl || '-'}${note}`;
    navigator.clipboard.writeText(text);
    alert('تم النسخ');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Play className="w-6 h-6 text-emerald-400" />
            التداول المباشر
            {isSimulating && (
              <span className="text-xs px-2 py-1 bg-amber-500/20 text-amber-400 rounded-full border border-amber-500/30">
                وضع المحاكاة
              </span>
            )}
          </h2>
          <p className="text-slate-400 text-sm mt-1">متابعة حسابات التداول المباشرة أو المحاكاة (Paper Trading)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#151C2E] border border-white/5 rounded-xl p-5">
          <div className="text-slate-400 text-sm mb-1">الرصيد (Balance)</div>
          <div className="text-2xl font-bold font-mono">${account.balance.toLocaleString()}</div>
        </div>
        <div className="bg-[#151C2E] border border-white/5 rounded-xl p-5">
          <div className="text-slate-400 text-sm mb-1">السيولة (Equity)</div>
          <div className="text-2xl font-bold font-mono">${account.equity.toLocaleString()}</div>
        </div>
        <div className="bg-[#151C2E] border border-white/5 rounded-xl p-5">
          <div className="text-slate-400 text-sm mb-1">الهامش المتاح (Free Margin)</div>
          <div className="text-2xl font-bold font-mono">${account.freeMargin.toLocaleString()}</div>
        </div>
        <div className="bg-[#151C2E] border border-white/5 rounded-xl p-5">
          <div className="text-slate-400 text-sm mb-1">الربح/خسارة اليوم</div>
          <div className={`text-2xl font-bold font-mono ${account.todayPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {account.todayPnl >= 0 ? '+' : ''}${account.todayPnl.toLocaleString()}
          </div>
        </div>
      </div>

      <div className="bg-[#151C2E] border border-white/5 rounded-xl overflow-hidden flex flex-col">
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <h3 className="font-semibold flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-400" />
            الصفقات المفتوحة ({positions.length})
          </h3>
        </div>
        <div className="w-full overflow-x-auto overflow-y-hidden max-w-[100vw] sm:max-w-none">
          <table className="w-full text-right text-sm">
            <thead className="bg-[#0B101E] text-slate-400">
              <tr>
                <th className="whitespace-nowrap py-3 px-4">التذكرة</th>
                <th className="whitespace-nowrap py-3 px-4">الرمز</th>
                <th className="whitespace-nowrap py-3 px-4">النوع</th>
                <th className="whitespace-nowrap py-3 px-4">الحجم</th>
                <th className="whitespace-nowrap py-3 px-4">سعر الدخول</th>
                <th className="whitespace-nowrap py-3 px-4">الحالي</th>
                <th className="whitespace-nowrap py-3 px-4 hidden sm:table-cell">SL</th>
                <th className="whitespace-nowrap py-3 px-4 hidden sm:table-cell">TP</th>
                <th className="whitespace-nowrap py-3 px-4">ربح/خسارة</th>
                <th className="whitespace-nowrap py-3 px-4">ملاحظات</th>
                <th className="whitespace-nowrap py-3 px-4">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {positions.length === 0 ? (
                <tr><td colSpan={11} className="py-8 text-center text-slate-500">لا توجد صفقات مفتوحة</td></tr>
              ) : positions.map(pos => (
                <tr key={pos.ticket} className="hover:bg-white/[0.02] transition-colors">
                  <td className="whitespace-nowrap py-3 px-4 text-slate-300 font-mono">{pos.ticket}</td>
                  <td className="whitespace-nowrap py-3 px-4 font-bold">{pos.symbol}</td>
                  <td className="whitespace-nowrap py-3 px-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${pos.type === 'buy' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                      {pos.type.toUpperCase()}
                    </span>
                  </td>
                  <td className="whitespace-nowrap py-3 px-4 font-mono">{pos.volume}</td>
                  <td className="whitespace-nowrap py-3 px-4 font-mono">{pos.openPrice}</td>
                  <td className="whitespace-nowrap py-3 px-4 font-mono">{pos.currentPrice}</td>
                  <td className="whitespace-nowrap py-3 px-4 font-mono text-slate-400 hidden sm:table-cell">{pos.sl || '-'}</td>
                  <td className="whitespace-nowrap py-3 px-4 font-mono text-slate-400 hidden sm:table-cell">{pos.tp || '-'}</td>
                  <td className={`whitespace-nowrap py-3 px-4 font-mono font-bold ${pos.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    ${pos.pnl.toFixed(2)}
                  </td>
                  <td className="whitespace-nowrap py-3 px-4">
                    <input
                      type="text"
                      className="bg-black/20 border border-white/10 rounded px-2 py-1 text-xs w-32 focus:outline-none focus:border-blue-500"
                      placeholder="ملاحظات..."
                      value={positionNotes[pos.ticket] || ''}
                      onChange={(e) => handleNoteChange(pos.ticket, e.target.value)}
                    />
                  </td>
                  <td className="whitespace-nowrap py-3 px-4">
                    <button onClick={() => handleCopyPosition(pos)} className="text-xs bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 px-3 py-1 rounded transition-colors">
                      نسخ
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-[#151C2E] border border-white/5 rounded-xl overflow-hidden flex flex-col">
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <h3 className="font-semibold flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-amber-400" />
            الأوامر المعلقة ({pendingOrders.length})
          </h3>
        </div>
        <div className="w-full overflow-x-auto overflow-y-hidden max-w-[100vw] sm:max-w-none">
          <table className="w-full text-right text-sm">
            <thead className="bg-[#0B101E] text-slate-400">
              <tr>
                <th className="whitespace-nowrap py-3 px-4">التذكرة</th>
                <th className="whitespace-nowrap py-3 px-4">الرمز</th>
                <th className="whitespace-nowrap py-3 px-4">النوع</th>
                <th className="whitespace-nowrap py-3 px-4">الحجم</th>
                <th className="whitespace-nowrap py-3 px-4">السعر المستهدف</th>
                <th className="whitespace-nowrap py-3 px-4 hidden sm:table-cell">SL</th>
                <th className="whitespace-nowrap py-3 px-4 hidden sm:table-cell">TP</th>
                <th className="whitespace-nowrap py-3 px-4">البوت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {pendingOrders.length === 0 ? (
                <tr><td colSpan={8} className="py-8 text-center text-slate-500">لا توجد أوامر معلقة</td></tr>
              ) : pendingOrders.map(ord => (
                <tr key={ord.ticket} className="hover:bg-white/[0.02] transition-colors">
                  <td className="whitespace-nowrap py-3 px-4 text-slate-300 font-mono">{ord.ticket}</td>
                  <td className="whitespace-nowrap py-3 px-4 font-bold">{ord.symbol}</td>
                  <td className="whitespace-nowrap py-3 px-4">
                    <span className="px-2 py-1 rounded text-xs font-bold bg-amber-500/20 text-amber-400">
                      {ord.type.toUpperCase()}
                    </span>
                  </td>
                  <td className="whitespace-nowrap py-3 px-4 font-mono">{ord.volume}</td>
                  <td className="whitespace-nowrap py-3 px-4 font-mono text-blue-400">{ord.price}</td>
                  <td className="whitespace-nowrap py-3 px-4 font-mono text-slate-400 hidden sm:table-cell">{ord.sl || '-'}</td>
                  <td className="whitespace-nowrap py-3 px-4 font-mono text-slate-400 hidden sm:table-cell">{ord.tp || '-'}</td>
                  <td className="whitespace-nowrap py-3 px-4 text-slate-300">{ord.botName || 'يدوي'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
