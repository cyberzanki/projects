'use client';

import React, { useState, useEffect } from 'react';
import { Search, X, Bot, ArrowRight, CornerDownLeft } from 'lucide-react';
import { BOTS } from '@/lib/data';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPage: (pg: string) => void;
  onGoGenBot: (botName: string) => void;
}

export function CommandPalette({
  isOpen,
  onClose,
  onSelectPage,
  onGoGenBot,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const mainCommands = [
    { title: 'التداول المباشر', sub: 'صفحة الحساب والصفقات الحالية', action: () => onSelectPage('live') },
    { title: 'منصة Advanced WebTrader', sub: 'تداول حقيقي من المتصفح', action: () => onSelectPage('terminal') },
    { title: 'الشارت والتحليل الفني', sub: 'TradingView + مؤشرات', action: () => onSelectPage('charts') },
    { title: 'منظومة البوتات الـ10', sub: 'استراتيجيات الذهب XAUUSD', action: () => onSelectPage('bots') },
    { title: 'مفاتيح التشغيل', sub: 'توليد مفتاح سريع لـ Terminal', action: () => onSelectPage('keys') },
    { title: 'تحليلات الأداء والصفقات', sub: 'معدل الفوز ومصفوفة P&L', action: () => onSelectPage('analytics') },
    { title: 'إدارة المخاطر', sub: 'حاسبة اللوت وحدود الخسارة', action: () => onSelectPage('risk') },
    { title: 'إصدار ترخيص جديد', sub: 'ربط العميل برقم Terminal', action: () => onSelectPage('generate') },
    { title: 'قاعدة البيانات والتراخيص', sub: 'إدارة وحذف وإيقاف التراخيص', action: () => onSelectPage('database') },
    { title: 'سوق الاستراتيجيات', sub: 'نشر وتحميل استراتيجيات المجتمع', action: () => onSelectPage('market') },
    { title: 'حسابات التداول والربط', sub: 'إدارة الربط والحسابات المربوطة', action: () => onSelectPage('affiliate') },
  ];

  const botCommands = BOTS.map((b) => ({
    title: b.name,
    sub: `بوت ذهب — ${b.grp} (${b.tf})`,
    action: () => onGoGenBot(b.name),
  }));

  const allCommands = [...mainCommands, ...botCommands];

  const filteredCommands = query.trim()
    ? allCommands.filter(
        (c) =>
          c.title.toLowerCase().includes(query.toLowerCase()) ||
          c.sub.toLowerCase().includes(query.toLowerCase())
      )
    : allCommands;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          setQuery('');
        }
      }
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, filteredCommands.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredCommands[selectedIndex]) {
          filteredCommands[selectedIndex].action();
          onClose();
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex, filteredCommands, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[10000] bg-black/70 backdrop-blur-sm flex items-start justify-center pt-[10vh] px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#101624] border border-blue-500/30 rounded-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Input */}
        <div className="flex items-center gap-4 px-4 py-3.5 border-b border-white/10 text-slate-300">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="ابحث عن صفحة، بوت، مفتاح، أو أمر..."
            className="flex-1 bg-transparent border-none outline-none text-slate-100 text-sm placeholder:text-slate-500 font-medium"
            autoFocus
          />
          <button
            onClick={onClose}
            className="p-1 rounded-md hover:bg-white/10 text-slate-400 text-xs font-mono"
          >
            ESC
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-[50vh] overflow-y-auto p-2 divide-y divide-white/5">
          {filteredCommands.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-sm">
              لم يتم العثور على نتائج تطابق البحث
            </div>
          ) : (
            filteredCommands.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={idx}
                  onClick={() => {
                    item.action();
                    onClose();
                  }}
                  className={`flex items-center gap-4 px-3 py-2.5 rounded-lg cursor-pointer text-xs transition-colors ${
                    isSelected
                      ? 'bg-blue-600/20 text-blue-300 font-medium'
                      : 'text-slate-300 hover:bg-white/5'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                      isSelected ? 'bg-blue-500 text-white' : 'bg-white/5 text-slate-400'
                    }`}
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 truncate">
                    <div className="text-slate-100 font-semibold truncate">{item.title}</div>
                    <div className="text-[11px] text-slate-400 truncate">{item.sub}</div>
                  </div>
                  {isSelected && (
                    <CornerDownLeft className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
