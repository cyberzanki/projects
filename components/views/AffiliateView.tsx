'use client';

import React, { useState } from 'react';
import { KeyRound, Copy, ShieldCheck, Server, RefreshCw } from 'lucide-react';
import { toast } from '@/lib/toast';

export function AffiliateView() {
  const [apiKey, setApiKey] = useState('NZ-LIVE-8f72a4b9c1d3e6');
  const [apiSecret, setApiSecret] = useState('************************');
  const [showSecret, setShowSecret] = useState(false);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast('تم النسخ إلى الحافظة');
  };

  const handleRegenerate = () => {
    setApiKey(`NZ-LIVE-${Math.random().toString(16).slice(2, 10)}`);
    toast('تم إنشاء مفتاح API جديد بنجاح', 'info');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold flex items-center gap-2.5 text-slate-100">
          <span className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
            <KeyRound className="w-4.5 h-4.5" />
          </span>
          إعدادات الربط والـ API (API Connections)
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          إدارة مفاتيح الاتصال الخاصة بك للربط الآمن والمباشر مع منصات التداول.
        </p>
      </div>

      {/* Main Settings Card */}
      <div className="p-6 rounded-lg bg-gradient-to-br from-[#101624] via-[#101624] to-indigo-900/20 border border-indigo-500/30 space-y-6 shadow-2xl relative overflow-hidden">
        {/* Badges Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 font-mono text-xs text-emerald-400 flex items-center gap-1.5">
            <Server className="w-3.5 h-3.5" />
            <span>Live Server Active</span>
          </div>

          <div className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 font-mono text-xs text-cyan-300 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>End-to-End Encrypted</span>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-slate-100 mb-2">
            مفاتيح الاتصال المباشر (Direct Access Keys)
          </h2>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            استخدم هذه المفاتيح في منصات التداول الخارجية أو السكريبتات الخاصة بك للاتصال بخوادم التداول وتنفيذ الصفقات بشكل آلي وسريع. يرجى الحفاظ على سرية هذه المفاتيح.
          </p>
        </div>

        <div className="space-y-4">
          {/* API Key */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 pl-1">API Key (المفتاح العام)</label>
            <div className="p-4 bg-black/40 border border-indigo-500/30 rounded-lg flex items-center gap-4">
              <div className="font-mono text-xs text-indigo-400 truncate flex-1 select-all dir-ltr min-w-0">
                {apiKey}
              </div>
              <button
                onClick={() => handleCopy(apiKey)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200 shrink-0 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>نسخ</span>
              </button>
            </div>
          </div>

          {/* API Secret */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 pl-1">API Secret (المفتاح السري)</label>
            <div className="p-4 bg-black/40 border border-indigo-500/30 rounded-lg flex items-center gap-4">
              <div className="font-mono text-xs text-rose-400 truncate flex-1 select-all dir-ltr min-w-0">
                {showSecret ? 'sk_live_abc123xyz987lmnop456' : apiSecret}
              </div>
              <button
                onClick={() => setShowSecret(!showSecret)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200 shrink-0 cursor-pointer"
              >
                <span>{showSecret ? 'إخفاء' : 'إظهار'}</span>
              </button>
              <button
                onClick={() => handleCopy('sk_live_abc123xyz987lmnop456')}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200 shrink-0 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>نسخ</span>
              </button>
            </div>
          </div>
        </div>

        <div className="pt-2">
          <button
            onClick={handleRegenerate}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>إنشاء مفاتيح جديدة</span>
          </button>
        </div>
      </div>
    </div>
  );
}
