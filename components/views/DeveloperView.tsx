'use client';

import React from 'react';
import { Code2, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface DeveloperViewProps {
  partnerId: string;
}

export function DeveloperView({ partnerId }: DeveloperViewProps) {
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold flex items-center gap-2.5 text-slate-100">
          <span className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
            <Code2 className="w-4.5 h-4.5" />
          </span>
          المطور والمعلومات التقنية
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          بيانات المطور الرئيسي والمؤسس لنظام NZ Trading Pro 
        </p>
      </div>

      {/* Profile Card */}
      <div className="p-6 rounded-lg bg-[#101624] border border-white/10 flex flex-col md:flex-row items-center gap-6 shadow-2xl">
        <div className="w-24 h-24 rounded-lg bg-gradient-to-br from-blue-400 to-blue-700 flex items-center justify-center font-semibold text-2xl text-white shadow-xl shadow-blue-500/20 shrink-0">
          NA
        </div>

        <div className="space-y-3 text-center md:text-right flex-1 min-w-0">
          <div>
            <h2 className="text-xl font-semibold text-slate-100">Naif Khaled Alzanki</h2>
            <div className="text-xs font-semibold text-blue-400 font-mono mt-0.5">
              CEO & Lead Developer — NZ Trading Pro
            </div>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed max-w-xl">
            مؤسس ومطوّر منظومة NZ Trading Pro كاملة. 10 بوتات تداول متخصصة بأسواق الذهب (XAUUSD) على NZ Trading Terminal، نظام إدارة التراخيص المشفّرة، المارشال التفاعلي وسوق الاستراتيجيات.
          </p>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2 text-xs font-mono">
            <div>
              <div className="text-[10px] text-slate-400">TRADER ID</div>
              <div className="font-semibold text-blue-400">{partnerId || '1234567'}</div>
            </div>

            <div className="h-6 w-px bg-white/10 hidden sm:block" />

            <div>
              <div className="text-[10px] text-slate-400">BROKER</div>
              <div className="font-semibold text-slate-200">Trading</div>
            </div>

            <div className="h-6 w-px bg-white/10 hidden sm:block" />

            <div>
              <div className="text-[10px] text-slate-400">ACTIVE BOTS</div>
              <div className="font-semibold text-cyan-400">10 EAs</div>
            </div>

            <div className="h-6 w-px bg-white/10 hidden sm:block" />

            <div>
              <div className="text-[10px] text-slate-400">PRIMARY INSTRUMENT</div>
              <div className="font-semibold text-amber-400">XAUUSD Gold</div>
            </div>
          </div>
        </div>
      </div>

      {/* Config Guide */}
      <div className="p-6 rounded-lg bg-[#101624] border border-white/10 space-y-3 text-xs">
        <div className="font-semibold text-slate-200 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-cyan-400" />
          <span>توصيل قواعد البيانات السحابية (Supabase Database Setup)</span>
        </div>

        <p className="text-slate-300 leading-relaxed">
          يمكنك ربط لوحة التحكم بمتغيرات البيئة السحابية عبر إضافة مفاتيح <span className="font-mono text-cyan-300">NEXT_PUBLIC_SUPABASE_URL</span> و <span className="font-mono text-cyan-300">NEXT_PUBLIC_SUPABASE_KEY</span> في ملف <span className="font-mono text-slate-200">.env.example</span>.
        </p>

        <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5 font-mono text-[11px] text-slate-300 space-y-1">
          <div>NEXT_PUBLIC_SUPABASE_URL=&quot;https://your-project.supabase.co&quot;</div>
          <div>NEXT_PUBLIC_SUPABASE_KEY=&quot;your-anon-key&quot;</div>
        </div>
      </div>
    </div>
  );
}
