'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, ArrowLeft, X, CheckCircle, ShieldCheck, Zap, Bot, BarChart3, Sliders } from 'lucide-react';

interface TourStep {
  title: string;
  subtitle: string;
  description: string;
  badge: string;
  icon: React.ReactNode;
  highlightSelector?: string;
  targetView?: string;
}

interface IntroTourProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateView?: (view: string) => void;
}

const TOUR_STEPS: TourStep[] = [
  {
    title: 'أهلاً بك في منصة NZ Trading Pro',
    subtitle: 'منظومة التداول الخوارزمي الاحترافية المتكاملة',
    description: 'منصة قيادة متقدمة لمربوطات التداول الآلي (EAs) الموجهة لتداول الذهب (XAUUSD) والعملات عبر سيرفرات التداول & NZ Trading Terminal.',
    badge: 'خطوة 1 من 6',
    icon: <Sparkles className="w-6 h-6 text-amber-400" />,
    targetView: 'live',
  },
  {
    title: 'مبدل الحسابات ومؤشر الأسعار (Navbar)',
    subtitle: 'إدارة متكاملة لعدة حسابات في مكان واحد',
    description: 'يمكنك الآن التبديل بسلاسة بين حسابات التداول الحقيقية وحسابات التحديات (Prop Demo)، ومتابعة نبض الأسعار والتنبيهات المباشرة.',
    badge: 'خطوة 2 من 6',
    icon: <Sliders className="w-6 h-6 text-cyan-400" />,
    targetView: 'live',
  },
  {
    title: 'منظومة البوتات الـ10 والتكوين المباشر',
    subtitle: 'تخصيص ملفات الإعدادات (.SET Files)',
    description: 'استكشف بوتات الـ EA العشرة الذكية، وقم بضبط مدخلات اللوت، الاستوب لوز، والـ Trailing Stop وتصدير ملفات .SET لمنصة Terminal.',
    badge: 'خطوة 3 من 6',
    icon: <Bot className="w-6 h-6 text-blue-400" />,
    targetView: 'bots',
  },
  {
    title: 'سوق الاستراتيجيات وأداة الباك تيست',
    subtitle: 'تحليل الأداء التاريخي والمقارنة الزوجية',
    description: 'اختبر كفاءة أي استراتيجية خوارزمية على بيانات الأسعار التاريخية فورياً، وقارن مصفوفات الأداء والربحية جنبًا إلى جنب.',
    badge: 'خطوة 4 من 6',
    icon: <BarChart3 className="w-6 h-6 text-emerald-400" />,
    targetView: 'market',
  },
  {
    title: 'حماية رأس المال ومفتاح الإغلاق الطارئ',
    subtitle: 'Master Kill-Switch & News Guard',
    description: 'تفعيل قاطع التداول أثناء الأخبار الاقتصادية العنيفة، وإمكانية تنفيذ الإغلاق الطارئ لكافة الصفقات بنقرة واحدة في الأزمات.',
    badge: 'خطوة 5 من 6',
    icon: <Zap className="w-6 h-6 text-rose-400" />,
    targetView: 'risk',
  },
  {
    title: 'أداة إعادة توازن المحفظة (Portfolio Rebalancer)',
    subtitle: 'ضبط النسب المئوية للمخاطرة تلقائياً',
    description: 'احسب التعديلات المطلوبة على حجوم الصفقات المفتوحة لإعادة توزيع المخاطر بين الذهب والعملات والعملات الرقمية بأعلى دقة.',
    badge: 'خطوة 6 من 6',
    icon: <ShieldCheck className="w-6 h-6 text-purple-400" />,
    targetView: 'risk',
  },
];

export function IntroTour({ isOpen, onClose, onNavigateView }: IntroTourProps) {
  const [currentStep, setCurrentStep] = useState(0);

  if (!isOpen) return null;

  const step = TOUR_STEPS[currentStep];

  const handleNext = () => {
    if (currentStep < TOUR_STEPS.length - 1) {
      const nextIdx = currentStep + 1;
      setCurrentStep(nextIdx);
      if (onNavigateView && TOUR_STEPS[nextIdx].targetView) {
        onNavigateView(TOUR_STEPS[nextIdx].targetView!);
      }
    } else {
      handleFinish();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      const prevIdx = currentStep - 1;
      setCurrentStep(prevIdx);
      if (onNavigateView && TOUR_STEPS[prevIdx].targetView) {
        onNavigateView(TOUR_STEPS[prevIdx].targetView!);
      }
    }
  };

  const handleFinish = () => {
    try {
      localStorage.setItem('nz_tour_seen', 'true');
    } catch {}
    setCurrentStep(0);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="w-full max-w-xl bg-[#0F172A] border border-cyan-500/40 rounded-lg shadow-[0_0_50px_rgba(34,211,238,0.2)] overflow-hidden relative">
        {/* Top Gradient bar */}
        <div className="h-1.5 bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400" />

        {/* Header */}
        <div className="p-6 pb-2 flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/30">
              {step.icon}
            </div>
            <div>
              <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-cyan-400 bg-cyan-500/10 px-2.5 py-0.5 rounded-full border border-cyan-500/30">
                {step.badge}
              </span>
              <h3 className="text-lg font-semibold text-slate-100 mt-1">{step.title}</h3>
            </div>
          </div>

          <button
            onClick={handleFinish}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            title="تخطي الجولة"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="px-6 py-4 space-y-4">
          <div className="p-4 rounded-lg bg-[#162036] border border-white/10 space-y-2">
            <h4 className="font-semibold text-cyan-300 text-sm">{step.subtitle}</h4>
            <p className="text-xs text-slate-300 leading-relaxed">{step.description}</p>
          </div>

          {/* Progress Indicators */}
          <div className="flex items-center justify-center gap-1.5 pt-2">
            {TOUR_STEPS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setCurrentStep(idx);
                  if (onNavigateView && TOUR_STEPS[idx].targetView) {
                    onNavigateView(TOUR_STEPS[idx].targetView!);
                  }
                }}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === currentStep
                    ? 'w-8 bg-gradient-to-r from-cyan-400 to-blue-500'
                    : 'w-2 bg-white/20 hover:bg-white/40'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 pt-2 bg-[#0B1120] border-t border-white/5 flex items-center justify-between">
          <button
            onClick={handleFinish}
            className="text-xs text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
          >
            تخطي الجولة التوضيحية
          </button>

          <div className="flex items-center gap-2.5">
            {currentStep > 0 && (
              <button
                onClick={handlePrev}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-slate-200 font-semibold text-xs cursor-pointer transition-all"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                <span>السابق</span>
              </button>
            )}

            <button
              onClick={handleNext}
              className="flex items-center gap-1.5 px-6 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold text-xs shadow-lg shadow-cyan-500/25 cursor-pointer transition-all"
            >
              <span>{currentStep === TOUR_STEPS.length - 1 ? 'إنهاء واستكشاف' : 'التالي'}</span>
              {currentStep === TOUR_STEPS.length - 1 ? (
                <CheckCircle className="w-3.5 h-3.5" />
              ) : (
                <ArrowLeft className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
