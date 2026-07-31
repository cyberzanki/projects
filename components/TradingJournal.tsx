'use client';

import React, { useState, useEffect } from 'react';
import { TradeHistoryItem } from '@/lib/types';
import { BookOpen, Tag, Image as ImageIcon, Plus, Trash2, Edit3, Search, Filter, Sparkles, ExternalLink, X, Upload } from 'lucide-react';
import { toast } from '@/lib/toast';

export interface JournalEntry {
  id: string;
  ticket: number | string;
  symbol: string;
  tradeType: 'buy' | 'sell';
  profit: number;
  tradeTime: number;
  sentiment: 'bullish' | 'bearish' | 'neutral' | 'fomo' | 'high_conviction' | 'systematic';
  notes: string;
  screenshotUrl?: string; // base64 or URL
  tags: string[];
  createdAt: number;
}

interface TradingJournalProps {
  history: TradeHistoryItem[];
}

const SENTIMENT_CONFIG = {
  bullish: { label: 'صعودي (Bullish)', bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/30', icon: '📈' },
  bearish: { label: 'هبوطي (Bearish)', bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'border-rose-500/30', icon: '📉' },
  neutral: { label: 'محايد (Neutral)', bg: 'bg-slate-500/10', text: 'text-slate-300', border: 'border-slate-500/30', icon: '⚖️' },
  high_conviction: { label: 'ثقة عالية (High Conviction)', bg: 'bg-cyan-500/10', text: 'text-cyan-300', border: 'border-cyan-500/30', icon: '🔥' },
  fomo: { label: 'عاطفي / FOMO', bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/30', icon: '⚡' },
  systematic: { label: 'استراتيجية برمجية (Systematic)', bg: 'bg-purple-500/10', text: 'text-purple-300', border: 'border-purple-500/30', icon: '🤖' },
};

export function TradingJournal({ history }: TradingJournalProps) {
  const [entries, setEntries] = useState<JournalEntry[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem('nz_trading_journal_entries');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    // Initial sample entries if none saved
    if (history.length > 0) {
      const sample1 = history[0];
      const sample2 = history[1] || history[0];
      return [
        {
          id: 'j_1',
          ticket: sample1.ticket,
          symbol: sample1.symbol,
          tradeType: sample1.type,
          profit: sample1.profit,
          tradeTime: sample1.time,
          sentiment: 'high_conviction',
          notes: 'تمت إشراك استراتيجية الارتداد الهيكلي بعد اختراق قمة آسيا. الالتزام بإدارة المخاطر كان ممتازاً.',
          tags: ['اختراق', 'نموذج_سعري', 'التزام'],
          createdAt: Date.now() - 86400000,
        },
        {
          id: 'j_2',
          ticket: sample2.ticket,
          symbol: sample2.symbol,
          tradeType: sample2.type,
          profit: sample2.profit,
          tradeTime: sample2.time,
          sentiment: 'bullish',
          notes: 'تداول مباشر عند إعادة اختبار مستوى الدعم المحوري. تحقق الهدف الأول بنجاح.',
          tags: ['دعم_ومقاومة', 'هدف_محقّق'],
          createdAt: Date.now() - 172800000,
        },
      ];
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('nz_trading_journal_entries', JSON.stringify(entries));
  }, [entries]);

  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<number | string>(history[0]?.ticket || 0);
  const [sentiment, setSentiment] = useState<JournalEntry['sentiment']>('bullish');
  const [notes, setNotes] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [screenshotUrl, setScreenshotUrl] = useState<string>('');

  // Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSentiment, setFilterSentiment] = useState<string>('all');

  // Preview Image Modal State
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const handleOpenAddModal = (tradeTicket?: number | string) => {
    setEditingEntryId(null);
    const targetTicket = tradeTicket || history[0]?.ticket || 0;
    setSelectedTicket(targetTicket);
    setSentiment('bullish');
    setNotes('');
    setTags([]);
    setScreenshotUrl('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (entry: JournalEntry) => {
    setEditingEntryId(entry.id);
    setSelectedTicket(entry.ticket);
    setSentiment(entry.sentiment);
    setNotes(entry.notes);
    setTags(entry.tags || []);
    setScreenshotUrl(entry.screenshotUrl || '');
    setIsModalOpen(true);
  };

  const handleAddTag = () => {
    const trimmed = tagInput.trim().replace(/^#/, '');
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast('حجم الصورة كبير جداً (الأقصى 5 ميجابايت)', 'err');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshotUrl(reader.result as string);
        toast('تم رفع لقطة الشاشة بنجاح');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim()) {
      toast('يرجى كتابة ملاحظة أو تحليل للصفقة', 'err');
      return;
    }

    const selectedTrade = history.find((t) => t.ticket === selectedTicket) || {
      ticket: selectedTicket || 9999,
      symbol: 'XAUUSD',
      type: 'buy' as const,
      profit: 0,
      time: Math.floor(Date.now() / 1000),
    };

    if (editingEntryId) {
      setEntries((prev) =>
        prev.map((item) =>
          item.id === editingEntryId
            ? {
                ...item,
                ticket: selectedTrade.ticket,
                symbol: selectedTrade.symbol,
                tradeType: selectedTrade.type,
                profit: selectedTrade.profit,
                tradeTime: selectedTrade.time,
                sentiment,
                notes,
                tags,
                screenshotUrl,
              }
            : item
        )
      );
      toast('تم تحديث مذكرات الصفقة بنجاح');
    } else {
      const newEntry: JournalEntry = {
        id: `journal_${Date.now()}`,
        ticket: selectedTrade.ticket,
        symbol: selectedTrade.symbol,
        tradeType: selectedTrade.type,
        profit: selectedTrade.profit,
        tradeTime: selectedTrade.time,
        sentiment,
        notes,
        tags,
        screenshotUrl,
        createdAt: Date.now(),
      };
      setEntries([newEntry, ...entries]);
      toast('تم توثيق الصفقة في دفتر التداول التجاري بنجاح!');
    }

    setIsModalOpen(false);
  };

  const handleDeleteEntry = (id: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
    toast('تم حذف التدوينة من دفتر التداول');
  };

  const filteredEntries = entries.filter((item) => {
    const matchesSentiment = filterSentiment === 'all' || item.sentiment === filterSentiment;
    const matchesSearch =
      item.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.ticket.toString().includes(searchQuery) ||
      item.notes.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesSentiment && matchesSearch;
  });

  return (
    <div className="p-6 rounded-lg bg-[#101624] border border-white/10 space-y-5 shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-slate-100 flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-400">
              <BookOpen className="w-4 h-4" />
            </span>
            دفتر التداول والتحليل الشخصي (Trading Journal)
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            توثيق الانطباعات والوسوم التحليلية ولقطات الشاشة للصفقات السابقة لتقييم وتطوير الأداء
          </p>
        </div>

        <button
          onClick={() => handleOpenAddModal()}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-lg shadow-blue-500/25 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة مذكرات صفقة</span>
        </button>
      </div>

      {/* Filters & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs bg-[#151C2E] p-4 rounded-lg border border-white/5">
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث حسب الرمز، التذكرة، الملاحظة..."
            className="w-full bg-[#101624] border border-white/10 rounded-lg pr-9 pl-3 py-1.5 text-slate-100 outline-none focus:border-blue-500/50"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="text-slate-400 shrink-0">تصفية الانطباع:</span>
          <select
            value={filterSentiment}
            onChange={(e) => setFilterSentiment(e.target.value)}
            className="bg-[#101624] border border-white/10 rounded-lg px-2.5 py-1.5 text-slate-200 outline-none cursor-pointer"
          >
            <option value="all">كافة الانطباعات ({entries.length})</option>
            {Object.entries(SENTIMENT_CONFIG).map(([key, cfg]) => (
              <option key={key} value={key}>
                {cfg.icon} {cfg.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Journal Cards List */}
      <div className="space-y-3">
        {filteredEntries.length === 0 ? (
          <div className="p-8 text-center rounded-lg bg-[#151C2E]/60 border border-white/5 space-y-2">
            <BookOpen className="w-8 h-8 text-slate-500 mx-auto" />
            <div className="text-sm font-semibold text-slate-300">لا توجد مذكرات مطابقة</div>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              اضغط على زر &quot;إضافة مذكرات صفقة&quot; لربط الملاحظات ولقطات الشاشة بصفقاتك السابقة.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredEntries.map((entry) => {
              const cfg = SENTIMENT_CONFIG[entry.sentiment] || SENTIMENT_CONFIG.neutral;
              return (
                <div
                  key={entry.id}
                  className="p-4 rounded-lg bg-[#151C2E] border border-white/10 hover:border-blue-500/30 transition-all space-y-3 relative group shadow-md"
                >
                  {/* Card Header */}
                  <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-sm text-slate-100">
                        #{entry.ticket} {entry.symbol}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold font-mono uppercase ${
                          entry.tradeType === 'buy'
                            ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                        }`}
                      >
                        {entry.tradeType}
                      </span>
                      <span
                        className={`font-mono font-semibold text-xs ${
                          entry.profit >= 0 ? 'text-cyan-400' : 'text-rose-400'
                        }`}
                      >
                        {entry.profit >= 0 ? `+$${entry.profit.toFixed(2)}` : `-$${Math.abs(entry.profit).toFixed(2)}`}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleOpenEditModal(entry)}
                        className="p-1 text-slate-400 hover:text-blue-400 cursor-pointer"
                        title="تعديل المذكرة"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteEntry(entry.id)}
                        className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer"
                        title="حذف المذكرة"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Sentiment Badge & Date */}
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={`px-2.5 py-1 rounded-lg ${cfg.bg} ${cfg.text} border ${cfg.border} font-semibold text-[11px] flex items-center gap-1`}
                    >
                      <span>{cfg.icon}</span>
                      <span>{cfg.label}</span>
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {new Date(entry.createdAt).toLocaleDateString('ar-EG', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  {/* Notes Body */}
                  <p className="text-xs text-slate-300 leading-relaxed bg-[#101624] p-4 rounded-lg border border-white/5 whitespace-pre-wrap">
                    {entry.notes}
                  </p>

                  {/* Screenshot Thumbnail Preview if available */}
                  {entry.screenshotUrl && (
                    <div className="relative group/img overflow-hidden rounded-lg border border-white/10 bg-black/40">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={entry.screenshotUrl}
                        alt="لقطة الشاشة"
                        className="w-full h-32 object-cover transition-transform group-hover/img:scale-105 cursor-pointer"
                        onClick={() => setPreviewImage(entry.screenshotUrl || null)}
                      />
                      <div
                        onClick={() => setPreviewImage(entry.screenshotUrl || null)}
                        className="absolute inset-0 bg-black/50 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center text-xs font-semibold text-white cursor-pointer gap-1"
                      >
                        <ImageIcon className="w-4 h-4" />
                        <span>عرض لقطة الشاشة كاملة</span>
                      </div>
                    </div>
                  )}

                  {/* Tags list */}
                  {entry.tags && entry.tags.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {entry.tags.map((tg, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-white/5 text-slate-400 text-[10px] border border-white/5 flex items-center gap-1"
                        >
                          <Tag className="w-2.5 h-2.5 text-blue-400" />
                          <span>#{tg}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Journal Entry Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[10000] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#101624] border border-white/15 rounded-lg shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h4 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-400" />
                <span>{editingEntryId ? 'تعديل مذكرات الصفقة' : 'إضافة مذكرات جديدة للصفقة'}</span>
              </h4>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEntry} className="space-y-4 text-xs">
              {/* Select Closed Trade Ticket */}
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">الصفقة المرتبطة من السجل:</label>
                <select
                  value={selectedTicket}
                  onChange={(e) => setSelectedTicket(e.target.value)}
                  className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono outline-none cursor-pointer"
                >
                  {history.map((t) => (
                    <option key={t.ticket} value={t.ticket}>
                      #{t.ticket} - {t.symbol} ({t.type.toUpperCase()}) | {t.profit >= 0 ? `+$${t.profit.toFixed(2)}` : `-$${Math.abs(t.profit).toFixed(2)}`}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sentiment Tag Selection */}
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">وسم الانطباع / النفسية (Sentiment):</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {Object.entries(SENTIMENT_CONFIG).map(([key, cfg]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSentiment(key as JournalEntry['sentiment'])}
                      className={`p-2 rounded-lg text-[11px] font-semibold border flex items-center justify-center gap-1 transition-all cursor-pointer ${
                        sentiment === key
                          ? `${cfg.bg} ${cfg.text} ${cfg.border} ring-2 ring-blue-500/50 shadow`
                          : 'bg-[#151C2E] border-white/5 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span>{cfg.icon}</span>
                      <span className="truncate">{cfg.label.split(' ')[0]}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Analysis Notes Area */}
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">التحليل والملاحظات التعليمية:</label>
                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="اكتب أسباب دخول الصفقة، وهل تم الالتزام بخطة التداول وإدارة المخاطر، وما الدروس المستفادة..."
                  className="w-full bg-[#151C2E] border border-white/10 rounded-lg p-4 text-slate-100 outline-none focus:border-blue-500/50 leading-relaxed"
                />
              </div>

              {/* Screenshot Attachment */}
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">إرفاق لقطة شاشة للشارت (Screenshot):</label>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <label className="flex-1 px-3 py-2 rounded-lg bg-[#151C2E] border border-white/10 text-slate-300 hover:text-white cursor-pointer flex items-center justify-center gap-2 transition-all">
                      <Upload className="w-4 h-4 text-blue-400" />
                      <span>رفع صورة من الجهاز</span>
                      <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                    </label>
                  </div>

                  <div className="text-center text-[10px] text-slate-500">أو أدخل رابط الصورة مباشرة:</div>

                  <input
                    type="url"
                    value={screenshotUrl}
                    onChange={(e) => setScreenshotUrl(e.target.value)}
                    placeholder="رابط صورة الشارت..."
                    className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono text-[11px] outline-none"
                  />

                  {screenshotUrl && (
                    <div className="relative rounded-lg overflow-hidden border border-white/10 max-h-36 bg-black/40">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={screenshotUrl} alt="معاينة الصورة" className="w-full h-32 object-cover" />
                      <button
                        type="button"
                        onClick={() => setScreenshotUrl('')}
                        className="absolute top-2 left-2 p-1 rounded-full bg-rose-600 text-white text-xs cursor-pointer"
                        title="إزالة الصورة"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Tags Input */}
              <div>
                <label className="block text-slate-400 mb-1 font-semibold">وسوم كيوورد (Tags):</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }}
                    placeholder="مثال: نمط_شمعة، كسر_كاذب..."
                    className="flex-1 bg-[#151C2E] border border-white/10 rounded-lg px-3 py-1.5 text-slate-100 outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 font-semibold cursor-pointer"
                  >
                    إضافة
                  </button>
                </div>

                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {tags.map((tg, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-lg bg-blue-500/20 text-blue-300 border border-blue-500/30 text-[11px] flex items-center gap-1"
                      >
                        <span>#{tg}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(tg)}
                          className="hover:text-rose-400 cursor-pointer"
                        >
                          &times;
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-white/10 text-slate-400 hover:text-white transition-all cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-500/25 transition-all cursor-pointer"
                >
                  {editingEntryId ? 'حفظ التعديلات' : 'توثيق الصفقة'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Screenshot Full Preview Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 z-[10001] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setPreviewImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] overflow-hidden rounded-lg border border-white/20 shadow-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={previewImage} alt="لقطة شاشة مكبرة" className="w-full h-auto max-h-[85vh] object-contain" />
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute top-4 right-3 p-2 rounded-full bg-black/70 text-white hover:bg-rose-600 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
