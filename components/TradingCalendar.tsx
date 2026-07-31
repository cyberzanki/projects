'use client';

import React, { useState } from 'react';
import { Calendar, AlertCircle, Clock, TrendingUp, Filter, BellRing, ExternalLink, ChevronRight, Info, CheckCircle2 } from 'lucide-react';
import { toast } from '@/lib/toast';

export interface CalendarEvent {
  id: string;
  title: string;
  titleAr: string;
  currency: 'USD' | 'EUR' | 'GBP' | 'JPY';
  flag: string;
  impact: 'high' | 'medium' | 'low';
  time: string; // e.g. "15:30"
  date: string; // e.g. "اليوم" or "غداً" or "28 يوليو"
  forecast: string;
  previous: string;
  actual?: string;
  status: 'upcoming' | 'live' | 'released';
  descriptionAr: string;
  marketImpact: string; // e.g. "ارتفاع الرقم عن المتوقع يدعم الدولار ويهبط بالذهب"
}

const INITIAL_EVENTS: CalendarEvent[] = [
  {
    id: 'ev_1',
    title: 'US CPI Inflation Rate (YoY)',
    titleAr: 'مؤشر أسعار المستهلكين الأمريكي (التضخم السنوي)',
    currency: 'USD',
    flag: '🇺🇸',
    impact: 'high',
    time: '15:30',
    date: 'اليوم',
    forecast: '2.6%',
    previous: '2.8%',
    actual: '2.5%',
    status: 'released',
    descriptionAr: 'يقيس التغير في أسعار السلع والخدمات من وجهة نظر المستهلك. يُعد المحرك الرئيسي لسياسة الفائدة لدى الفيدرالي الأمريكي.',
    marketImpact: 'جاء الرقم أقل من المتوقع (2.5%) مما أضعف الدولار الأمريكي ودفع سعر الذهب (XAUUSD) للارتفاع فوق 2,690$',
  },
  {
    id: 'ev_2',
    title: 'Fed Interest Rate Decision',
    titleAr: 'قرار الفائدة الصادر عن المجلس الفيدرالي الأمريكي (FOMC)',
    currency: 'USD',
    flag: '🇺🇸',
    impact: 'high',
    time: '21:00',
    date: 'اليوم',
    forecast: '5.25%',
    previous: '5.50%',
    status: 'upcoming',
    descriptionAr: 'الحدث الأهم في الأسواق المالية العالمية؛ تحديد معدل الفائدة الرئيسية وما يتبعه من مؤتمر صحفي للرئيس جيروم باول.',
    marketImpact: 'تثبيت الفائدة مع تلميح بخفضها لاحقاً سيعزز مكاسب الذهب والأسهم، بينما التشدد سيعيد رفع العائد على السندات.',
  },
  {
    id: 'ev_3',
    title: 'ECB Monetary Policy Statement',
    titleAr: 'بيان السياسة النقدية للبنك المركزي الأوروبي',
    currency: 'EUR',
    flag: '🇪🇺',
    impact: 'high',
    time: '15:15',
    date: 'غداً',
    forecast: '3.25%',
    previous: '3.50%',
    status: 'upcoming',
    descriptionAr: 'يحدد مستويات الفائدة الأوروبية وتوجيهات التضخم المستقبلية لدول منطقة اليورو.',
    marketImpact: 'تخفيض الفائدة المتوقع قد يضغط على زوج EURUSD باتجاه مستويات الدعم 1.0800.',
  },
  {
    id: 'ev_4',
    title: 'UK Gross Domestic Product (GDP)',
    titleAr: 'الناتج المحلي الإجمالي في المملكة المتحدة (النمو السنوي)',
    currency: 'GBP',
    flag: '🇬🇧',
    impact: 'medium',
    time: '09:00',
    date: 'غداً',
    forecast: '0.3%',
    previous: '0.2%',
    status: 'upcoming',
    descriptionAr: 'المقياس الشامل للنشاط الاقتصادي والقيمة الإجمالية لجميع السلع والخدمات المنتجة في بريطانيا.',
    marketImpact: 'القراءة الأقوى تدعم زوج GBPUSD نحو استهداف مستويات 1.3000.',
  },
  {
    id: 'ev_5',
    title: 'US Non-Farm Payrolls (NFP)',
    titleAr: 'تقرير الوظائف غير الزراعية الأمريكي (NFP)',
    currency: 'USD',
    flag: '🇺🇸',
    impact: 'high',
    time: '15:30',
    date: '28 يوليو',
    forecast: '185K',
    previous: '206K',
    status: 'upcoming',
    descriptionAr: 'تقرير الوظائف الشهرية الأكثر تأثيراً في سوق الفوركس والذهب والأسهم الأمريكية.',
    marketImpact: 'تذبذب عالي متوقع بمقدار +200 نقطة على الذهب فور صدور البيان.',
  },
  {
    id: 'ev_6',
    title: 'BOJ Rate Decision & Press Conference',
    titleAr: 'قرار الفائدة والمؤتمر الصحفي لبنك اليابان المركزي',
    currency: 'JPY',
    flag: '🇯🇵',
    impact: 'high',
    time: '06:00',
    date: '29 يوليو',
    forecast: '0.25%',
    previous: '0.10%',
    status: 'upcoming',
    descriptionAr: 'يحدد توجهات الين الياباني وإنهاء سياسة الفائدة السالبة الممتدة لسنوات.',
    marketImpact: 'رفع الفائدة سيؤدي لتقوية الين وهبوط أزواج USDJPY بشكل حاد.',
  },
];

export function TradingCalendar() {
  const [selectedCurrency, setSelectedCurrency] = useState<string>('ALL');
  const [highImpactOnly, setHighImpactOnly] = useState<boolean>(false);
  const [activeModalEvent, setActiveModalEvent] = useState<CalendarEvent | null>(null);
  const [reminders, setReminders] = useState<string[]>([]);

  const filteredEvents = INITIAL_EVENTS.filter((ev) => {
    if (selectedCurrency !== 'ALL' && ev.currency !== selectedCurrency) return false;
    if (highImpactOnly && ev.impact !== 'high') return false;
    return true;
  });

  const toggleReminder = (evId: string, titleAr: string) => {
    if (reminders.includes(evId)) {
      setReminders(reminders.filter((id) => id !== evId));
      toast(`تم إلغاء تنبيه الحدث (${titleAr})`);
    } else {
      setReminders([...reminders, evId]);
      toast(`تم تفعيل تنبيه محاكي قبل 15 دقيقة من صدور الخبر: ${titleAr}`, 'info');
    }
  };

  return (
    <div className="p-6 rounded-lg bg-[#101624] border border-white/10 space-y-4 shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <span>الأجندة الاقتصادية والرزنامة التجارية (Trading Calendar)</span>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono text-[10px] border border-amber-500/30">
                مباشر
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              متابعة أهم الأخبار المؤثرة على حركة الذهب والعملات الأجنبية في الأسواق المالية
            </p>
          </div>
        </div>

        {/* Currency & Impact Filter Controls */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Currency Tabs */}
          <div className="flex items-center p-1 rounded-lg bg-[#151C2E] border border-white/5">
            {['ALL', 'USD', 'EUR', 'GBP', 'JPY'].map((curr) => (
              <button
                key={curr}
                onClick={() => setSelectedCurrency(curr)}
                className={`px-2.5 py-1 rounded-lg font-mono font-semibold transition-all cursor-pointer ${
                  selectedCurrency === curr
                    ? 'bg-amber-500 text-black shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {curr === 'ALL' ? 'الكل' : curr}
              </button>
            ))}
          </div>

          {/* High Impact Toggle */}
          <button
            onClick={() => setHighImpactOnly(!highImpactOnly)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-all flex items-center gap-1.5 ${
              highImpactOnly
                ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                : 'bg-[#151C2E] border-white/10 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>🔴 عالي التأثير فقط</span>
          </button>
        </div>
      </div>

      {/* Events List */}
      <div className="space-y-2.5">
        {filteredEvents.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 bg-[#151C2E] rounded-lg border border-white/5">
            لا توجد أحداث اقتصادية تطابق الفلاتر المحددة حالياً.
          </div>
        ) : (
          filteredEvents.map((ev) => {
            const hasReminder = reminders.includes(ev.id);
            return (
              <div
                key={ev.id}
                className="p-4 rounded-lg bg-[#151C2E] border border-white/5 hover:border-white/15 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
              >
                {/* Event Title & Currency */}
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <div className="text-xl shrink-0 pt-0.5">{ev.flag}</div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-slate-100">{ev.titleAr}</span>
                      <span className="font-mono text-[10px] text-slate-400 bg-black/30 px-1.5 py-0.5 rounded border border-white/5">
                        {ev.currency}
                      </span>
                      {ev.impact === 'high' ? (
                        <span className="px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 text-[10px] font-semibold border border-rose-500/20 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                          عالي التأثير
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 text-[10px] font-semibold border border-amber-500/20">
                          متوسط التأثير
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono flex items-center gap-4">
                      <span className="flex items-center gap-1 text-slate-300">
                        <Clock className="w-3 h-3 text-amber-400" />
                        {ev.date} - {ev.time} GMT
                      </span>
                      <span>{ev.title}</span>
                    </div>
                  </div>
                </div>

                {/* Event Figures (Forecast, Previous, Actual) */}
                <div className="flex items-center gap-4 bg-[#101624] px-3.5 py-2 rounded-lg border border-white/5 font-mono text-[11px] shrink-0">
                  <div className="text-center">
                    <span className="text-[9px] text-slate-500 block uppercase">المتوقع</span>
                    <span className="font-semibold text-slate-200">{ev.forecast}</span>
                  </div>
                  <div className="w-px h-6 bg-white/10" />
                  <div className="text-center">
                    <span className="text-[9px] text-slate-500 block uppercase">السابق</span>
                    <span className="text-slate-400">{ev.previous}</span>
                  </div>
                  <div className="w-px h-6 bg-white/10" />
                  <div className="text-center">
                    <span className="text-[9px] text-slate-500 block uppercase">الفعلي</span>
                    <span
                      className={`font-semibold ${
                        ev.actual
                          ? 'text-cyan-400'
                          : 'text-slate-600 italic font-sans text-[10px]'
                      }`}
                    >
                      {ev.actual || 'قريباً'}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => toggleReminder(ev.id, ev.titleAr)}
                    className={`p-2 rounded-lg border transition-all cursor-pointer ${
                      hasReminder
                        ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
                    }`}
                    title={hasReminder ? 'إلغاء التنبيه' : 'تفعيل التنبيه'}
                  >
                    <BellRing className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => setActiveModalEvent(ev)}
                    className="px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[11px] font-semibold cursor-pointer flex items-center gap-1"
                  >
                    <span>تحليل التأثير</span>
                    <ChevronRight className="w-3 h-3 rotate-180" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Event Details Modal */}
      {activeModalEvent && (
        <div className="fixed inset-0 z-[10002] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-[#101624] border border-amber-500/40 rounded-lg shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-4">
                <span className="text-2xl">{activeModalEvent.flag}</span>
                <div>
                  <h3 className="font-semibold text-slate-100 text-base">
                    {activeModalEvent.titleAr}
                  </h3>
                  <span className="text-xs text-amber-400 font-mono">
                    {activeModalEvent.title}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setActiveModalEvent(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5 space-y-1">
                <span className="font-semibold text-slate-200 block flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-amber-400" />
                  نبذة عن الخبر والاقتصادات المتأثرة:
                </span>
                <p className="text-slate-400 leading-relaxed">
                  {activeModalEvent.descriptionAr}
                </p>
              </div>

              <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/30 space-y-1 text-amber-200">
                <span className="font-semibold block flex items-center gap-1.5 text-amber-300">
                  <TrendingUp className="w-4 h-4 text-amber-400" />
                  التأثير المتوقع على سوق الذهب (XAUUSD) والعملات:
                </span>
                <p className="leading-relaxed font-medium">
                  {activeModalEvent.marketImpact}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 font-mono text-center pt-2">
                <div className="p-2.5 rounded-lg bg-[#151C2E]">
                  <span className="text-[10px] text-slate-500 block">المتوقع</span>
                  <span className="font-semibold text-slate-200">{activeModalEvent.forecast}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#151C2E]">
                  <span className="text-[10px] text-slate-500 block">السابق</span>
                  <span className="text-slate-400">{activeModalEvent.previous}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#151C2E]">
                  <span className="text-[10px] text-slate-500 block">التأثير المتوقع</span>
                  <span className="text-rose-400 font-semibold">
                    {activeModalEvent.impact === 'high' ? 'عالي جداً ⚡' : 'متوسط'}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setActiveModalEvent(null)}
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs cursor-pointer"
              >
                إغلاق النافذة
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
