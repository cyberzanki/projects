'use client';

import React, { useState, useEffect, useRef } from 'react';
import { BarChart3, Layers, SlidersHorizontal } from 'lucide-react';
import { toast } from '@/lib/toast';

interface ChartsViewProps {
  theme: 'dark' | 'light';
}

export function ChartsView({ theme }: ChartsViewProps) {
  const [symbol, setSymbol] = useState<string>('OANDA:XAUUSD');
  const [symbolLabel, setSymbolLabel] = useState<string>('الذهب');
  const [activeStudies, setActiveStudies] = useState<string[]>(['STD;EMA', 'STD;RSI']);

  const mainChartRef = useRef<HTMLDivElement>(null);
  const taWidgetRef = useRef<HTMLDivElement>(null);
  const infoWidgetRef = useRef<HTMLDivElement>(null);
  const newsWidgetRef = useRef<HTMLDivElement>(null);
  const calendarWidgetRef = useRef<HTMLDivElement>(null);

  const symbolsList = [
    { s: 'OANDA:XAUUSD', l: 'الذهب (XAUUSD)' },
    { s: 'OANDA:EURUSD', l: 'EUR/USD' },
    { s: 'OANDA:GBPUSD', l: 'GBP/USD' },
    { s: 'OANDA:USDJPY', l: 'USD/JPY' },
    { s: 'BITSTAMP:BTCUSD', l: 'Bitcoin' },
    { s: 'OANDA:XAGUSD', l: 'الفضة' },
    { s: 'TVC:USOIL', l: 'النفط (WTI)' },
  ];

  const studiesList = [
    { name: 'EMA', code: 'STD;EMA' },
    { name: 'SMA', code: 'STD;SMA' },
    { name: 'Bollinger Bands', code: 'STD;Bollinger_Bands' },
    { name: 'Ichimoku Cloud', code: 'STD;Ichimoku%1Cloud' },
    { name: 'SuperTrend', code: 'STD;Supertrend' },
    { name: 'VWAP', code: 'STD;VWAP' },
    { name: 'RSI', code: 'STD;RSI' },
    { name: 'MACD', code: 'STD;MACD' },
    { name: 'Stochastic', code: 'STD;Stochastic' },
    { name: 'ATR', code: 'STD;Average%1True%1Range' },
    { name: 'ADX', code: 'STD;Average%1Directional%1Index' },
    { name: 'Volume', code: 'STD;Visible%20Average%20Price' },
  ];

  const toggleStudy = (code: string) => {
    if (activeStudies.includes(code)) {
      setActiveStudies(activeStudies.filter((s) => s !== code));
    } else {
      if (activeStudies.length >= 6) {
        toast('الحد الأقصى 6 مؤشرات على الشارت في وقت واحد', 'err');
        return;
      }
      setActiveStudies([...activeStudies, code]);
    }
  };

  // Mount TradingView Widget helper
  const mountWidget = (
    container: HTMLDivElement | null,
    scriptType: string,
    config: Record<string, any>
  ) => {
    if (!container) return;
    container.innerHTML = '';

    const widgetContainer = document.createElement('div');
    widgetContainer.className = 'tradingview-widget-container';
    widgetContainer.style.width = '100%';
    widgetContainer.style.height = '100%';

    const widgetInner = document.createElement('div');
    widgetInner.className = 'tradingview-widget-container__widget';
    widgetInner.style.width = '100%';
    widgetInner.style.height = '100%';

    widgetContainer.appendChild(widgetInner);

    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = `https://s3.tradingview.com/external-embedding/embed-widget-${scriptType}.js`;
    script.async = true;
    script.innerHTML = JSON.stringify(config);

    widgetContainer.appendChild(script);
    container.appendChild(widgetContainer);
  };

  // Main Chart Mount
  useEffect(() => {
    mountWidget(mainChartRef.current, 'advanced-chart', {
      symbol: symbol,
      interval: '15',
      timezone: 'Asia/Riyadh',
      theme: theme,
      style: '1',
      locale: 'ar_AE',
      allow_symbol_change: true,
      hide_side_toolbar: false,
      withdateranges: true,
      details: true,
      hotlist: true,
      calendar: true,
      studies: activeStudies,
      support_host: 'https://www.tradingview.com',
      autosize: true,
    });
  }, [symbol, activeStudies, theme]);

  // Secondary Widgets Mount
  useEffect(() => {
    // Technical Analysis Widget
    mountWidget(taWidgetRef.current, 'technical-analysis', {
      interval: '15m',
      symbol: symbol,
      showIntervalTabs: true,
      displayMode: 'multiple',
      locale: 'ar_AE',
      colorTheme: theme,
      isTransparent: true,
      width: '100%',
      height: '100%',
    });

    // Symbol Info Widget
    mountWidget(infoWidgetRef.current, 'symbol-info', {
      symbol: symbol,
      colorTheme: theme,
      isTransparent: true,
      locale: 'ar_AE',
      width: '100%',
    });

    // News Timeline
    mountWidget(newsWidgetRef.current, 'timeline', {
      feedMode: 'symbol',
      symbol: symbol,
      colorTheme: theme,
      isTransparent: true,
      displayMode: 'regular',
      locale: 'ar_AE',
      width: '100%',
      height: '100%',
    });

    // Calendar
    mountWidget(calendarWidgetRef.current, 'events', {
      colorTheme: theme,
      isTransparent: true,
      locale: 'ar_AE',
      countryFilter: 'us,eu,gb,jp,cn,de,ca,au,ch,sa,ae',
      importanceFilter: '0,1',
      width: '100%',
      height: '100%',
    });
  }, [symbol, theme]);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold flex items-center gap-2.5 text-slate-100">
            <span className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
              <BarChart3 className="w-4.5 h-4.5" />
            </span>
            الشارت والتحليل الفني
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            شارت احترافي متقدم بأدوات تحليل كاملة ومؤشرات فنية لحظية لأسواق الذهب والعملات
          </p>
        </div>

        {/* Symbol Selector Pills */}
        <div className="flex flex-wrap gap-1.5 bg-[#101624] p-1.5 rounded-lg border border-white/10">
          {symbolsList.map((item) => (
            <button
              key={item.s}
              onClick={() => {
                setSymbol(item.s);
                setSymbolLabel(item.l);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                symbol === item.s
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {item.l}
            </button>
          ))}
        </div>
      </div>

      {/* Indicator Chips Bar */}
      <div className="p-4 rounded-lg bg-[#101624] border border-white/10 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold me-2">
          <SlidersHorizontal className="w-3.5 h-3.5 text-blue-400" />
          <span>المؤشرات السريعة:</span>
        </div>

        {studiesList.map((st) => {
          const isSelected = activeStudies.includes(st.code);
          return (
            <button
              key={st.code}
              onClick={() => toggleStudy(st.code)}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                isSelected
                  ? 'bg-blue-500/20 text-blue-400 border border-blue-500/40 font-semibold'
                  : 'bg-white/5 border border-white/10 text-slate-400 hover:text-slate-200'
              }`}
            >
              {st.name}
            </button>
          );
        })}

        {activeStudies.length > 0 && (
          <button
            onClick={() => setActiveStudies([])}
            className="ms-auto text-[11px] text-rose-400 hover:underline px-2 py-1"
          >
            تفريغ الكل
          </button>
        )}
      </div>

      {/* Main Chart Container */}
      <div className="p-2 rounded-lg bg-[#101624] border border-white/10 shadow-xl">
        <div ref={mainChartRef} className="w-full h-[580px] rounded-lg overflow-hidden" />
      </div>

      {/* 3-Column Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Technical Analysis */}
        <div className="p-4 rounded-lg bg-[#101624] border border-white/10 shadow-lg">
          <div className="text-xs font-semibold text-slate-300 mb-3 flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-400" />
            <span>التحليل الفني اللحظي ({symbolLabel})</span>
          </div>
          <div ref={taWidgetRef} className="w-full h-[400px]" />
        </div>

        {/* Symbol Info */}
        <div className="p-4 rounded-lg bg-[#101624] border border-white/10 shadow-lg">
          <div className="text-xs font-semibold text-slate-300 mb-3 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-cyan-400" />
            <span>بيانات الرمز السعرية</span>
          </div>
          <div ref={infoWidgetRef} className="w-full h-[400px]" />
        </div>

        {/* Market News */}
        <div className="p-4 rounded-lg bg-[#101624] border border-white/10 shadow-lg">
          <div className="text-xs font-semibold text-slate-300 mb-3 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-indigo-400" />
            <span>أخبار وتحديثات السوق</span>
          </div>
          <div ref={newsWidgetRef} className="w-full h-[400px]" />
        </div>
      </div>

      {/* Economic Calendar */}
      <div className="p-4 rounded-lg bg-[#101624] border border-white/10 shadow-lg">
        <div className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-amber-400" />
          <span>التقويم الاقتصادي العالمي (Economic Calendar)</span>
        </div>
        <div ref={calendarWidgetRef} className="w-full h-[480px]" />
      </div>
    </div>
  );
}
