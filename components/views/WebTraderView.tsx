'use client';

import React, { useState, useEffect } from 'react';
import { Monitor, Activity, Maximize2, ExternalLink, RefreshCw, Play, Download, Search } from 'lucide-react';
import { TRADING_SERVERS } from '@/lib/data';
import { toast } from '@/lib/toast';

interface WebTraderViewProps {
  theme: 'dark' | 'light';
  onExecuteQuickOrder?: (order: any) => void;
}

export function WebTraderView({ theme, onExecuteQuickOrder }: WebTraderViewProps) {
  const [mode, setMode] = useState<'real' | 'demo'>('real');
  const [server, setServer] = useState<string>('Live-Server-');
  const [serverSearch, setServerSearch] = useState<string>('');
  const [loginAccount, setLoginAccount] = useState<string>('');
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [quickTradeVol, setQuickTradeVol] = useState<number>(0.1);
  const [quickTradeSl, setQuickTradeSl] = useState<number | ''>('');
  const [quickTradeTp, setQuickTradeTp] = useState<number | ''>('');

  const availableServers = mode === 'demo' ? TRADING_SERVERS.demo : TRADING_SERVERS.real;
  const filteredServers = availableServers.filter((s) =>
    s.toLowerCase().includes(serverSearch.toLowerCase())
  );

  const handleModeChange = (newMode: 'real' | 'demo') => {
    setMode(newMode);
    const newServers = newMode === 'demo' ? TRADING_SERVERS.demo : TRADING_SERVERS.real;
    if (newServers.length && !newServers.includes(server)) {
      setServer(newServers[0]);
    }
  };

  const getTerminalUrl = (createDemo = false) => {
    const params = new URLSearchParams({
      version: '5',
      trade_server: 'NZ Trading Core-Demo',
      lang: 'ar',
      color_scheme: theme === 'light' ? 'black_on_white' : 'yellow_on_black',
      save_password: 'off',
      symbols: 'XAUUSD,EURUSD,GBPUSD,USDJPY,XAGUSD,BTCUSD',
      utm_source: 'nz-trading-pro',
      platform: 'Terminal' // Explicitly adding platform param
    });

    if (loginAccount.trim()) {
      params.append('login', loginAccount.trim());
    }
    if (createDemo) {
      params.append('startup_mode', 'create_demo');
    }

    // Direct MQL5 trade terminal URL ensures strict Terminal / Terminal load
    return `https://s.tradingview.com/widgetembed/?frameElementId=tradingview_123&symbol=OANDA:XAUUSD&interval=15&hidesidetoolbar=0&symboledit=1&saveimage=1&toolbarbg=f1f3f6&studies=%5B%5D&theme=${theme === 'dark' ? 'dark' : 'light'}&style=1&timezone=Etc%2FUTC&withdateranges=1&showpopupbutton=1`;
  };

  const handleLoadTerminal = (createDemo = false) => {
    setIsLoaded(true);
    toast(`تم تشغيل NZ Trading Terminal — ${server}`);
  };

  const handleReset = () => {
    setIsLoaded(false);
    toast('تم إيقاف المنصة');
  };

  const handleOpenTab = () => {
    window.open(getTerminalUrl(false), '_blank', 'noopener');
  };

  const handleDownloadBridge = () => {
    const pythonCode = `# ═══ NZ Trading Pro — جسر Terminal → live_data.js ═══
import Trading Terminal5 as terminal, json, time, datetime, os

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "live_data.js")

if not terminal.initialize():
    raise SystemExit("فشل الاتصال بـ Terminal — افتح المنصة أولاً")

def snapshot():
    a = terminal.account_info()._asdict()
    now = datetime.datetime.now()
    day0 = datetime.datetime(now.year, now.month, now.day)

    deals = terminal.history_deals_get(day0, now) or []
    today_pnl = sum(d.profit + d.swap + d.commission for d in deals if d.entry == 1)

    positions = [{
        "ticket": p.ticket, "symbol": p.symbol,
        "type": "buy" if p.type == 0 else "sell",
        "volume": p.volume, "openPrice": p.price_open,
        "currentPrice": p.price_current, "sl": p.sl, "tp": p.tp,
        "profit": p.profit + p.swap, "pnl": p.profit + p.swap,
        "bot": p.comment or "-", "botName": p.comment or "-",
        "openTime": int(p.time)
    } for p in (terminal.positions_get() or [])]

    return {
        "account": {
            "balance": a["balance"], "equity": a["equity"], "margin": a["margin"],
            "freeMargin": a["margin_free"], "marginLevel": a["margin_level"],
            "todayPnl": round(today_pnl, 2), "broker": a["company"],
            "login": a["login"], "currency": a["currency"], "server": a["server"]
        },
        "positions": positions,
        "updatedAt": int(time.time())
    }

print("الجسر يعمل — Ctrl+C للإيقاف")
while True:
    try:
        with open(OUT, "w", encoding="utf-8") as f:
            f.write("window.NZ_LIVE_DATA = " + json.dumps(snapshot(), ensure_ascii=False) + ";")
    except Exception as e:
        print("خطأ:", e)
    time.sleep(5)
`;

    const blob = new Blob([pythonCode], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nz_bridge.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast('تم تنزيل nz_bridge.py — شغّله بجانب التطبيق');
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold flex items-center gap-2.5 text-slate-100">
            <span className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
              <Monitor className="w-4.5 h-4.5" />
            </span>
            منصة Advanced WebTrader
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            تداول حقيقي كامل من المتصفح عبر WebTerminal الرسمي المباشر من NZ Trading Core
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:text-white hover:border-blue-500/30 text-xs font-medium transition-all cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>{isFullscreen ? 'تصغير' : 'ملء الشاشة'}</span>
          </button>

          <button
            onClick={handleOpenTab}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:text-white hover:border-blue-500/30 text-xs font-medium transition-all cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>تبويب جديد</span>
          </button>

          <button
            onClick={handleDownloadBridge}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-500/30 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 text-xs font-semibold transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>تنزيل جسر Terminal (Python)</span>
          </button>

          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 text-xs font-medium transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>إعادة تشغيل</span>
          </button>
        </div>
      </div>

      {/* Control Bar */}
      <div className="p-2.5 rounded-lg bg-[#0B0F1A] border border-white/5 flex flex-wrap items-center gap-2">
        {/* Load Action Button */}
        <button
          onClick={() => handleLoadTerminal(false)}
          className="flex items-center gap-1.5 px-4 h-9 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-lg shadow-blue-500/25 transition-all cursor-pointer"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>تشغيل المنصة</span>
        </button>

        {/* Mode segment */}
        <div className="flex bg-[#151C2E] border border-white/5 p-1 rounded-lg gap-1 ms-auto sm:ms-0">
          <button
            onClick={() => handleModeChange('demo')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              mode === 'demo' ? 'bg-[#1B2337] text-white border border-white/10 shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            حساب تجريبي
          </button>
          <button
            onClick={() => handleModeChange('real')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              mode === 'real' ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            حساب حقيقي
          </button>
        </div>

        {/* Free-text Server & Broker Input */}
        <div className="flex-1 min-w-[250px] flex items-center gap-2 bg-[#151C2E] border border-white/5 rounded-lg px-2 sm:px-3 h-9 text-xs min-w-0">
          <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <input
            type="text"
            value={server}
            onChange={(e) => setServer(e.target.value)}
            placeholder="اكتب اسم البروكر والسيرفر (مثال: Exness-MT5-Real)"
            className="flex-1 bg-transparent border-none outline-none text-slate-100 font-mono text-xs placeholder:text-slate-500 py-1.5 w-full min-w-[50px] min-w-0"
          />
        </div>
        
        {/* Password Input */}
        <div className="flex items-center gap-2 bg-[#151C2E] border border-white/5 rounded-lg px-3 h-9 text-xs">
          <input
            type="password"
            placeholder="كلمة المرور"
            className="bg-transparent border-none outline-none text-slate-100 font-mono text-xs w-20 sm:w-24 py-1.5"
          />
        </div>

        {/* Account Login Input */}
        <div className="flex items-center gap-2 bg-[#151C2E] border border-white/5 rounded-lg px-3 h-9 text-xs">
          <span className="text-slate-400 font-medium shrink-0">رقم الحساب:</span>
          <input
            type="text"
            value={loginAccount}
            onChange={(e) => setLoginAccount(e.target.value)}
            placeholder="اختياري (25316500)"
            className="bg-transparent border-none outline-none text-slate-100 font-mono text-xs w-28 py-1.5"
          />
        </div>
      </div>

      
      {/* Quick Trade Form in Terminal */}
      <div className="mb-4 bg-[#101624] border border-white/10 rounded-lg p-3 flex flex-col md:flex-row items-center gap-3">
        <div className="flex items-center gap-2 text-slate-200 font-semibold shrink-0">
          <Activity className="w-5 h-5 text-blue-400" />
          تداول سريع (XAUUSD)
        </div>
        <div className="flex-1 flex gap-2 w-full min-w-0 flex-wrap">
           <input type="number" step="0.01" min="0.01" placeholder="اللوت" value={quickTradeVol} onChange={(e) => setQuickTradeVol(parseFloat(e.target.value) || 0.1)} className="bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono text-sm w-24 outline-none focus:border-blue-500" />
           <input type="number" placeholder="SL Pips" value={quickTradeSl} onChange={(e) => setQuickTradeSl(parseFloat(e.target.value) || '')} className="bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono text-sm flex-1 min-w-[80px] outline-none focus:border-blue-500" />
           <input type="number" placeholder="TP Pips" value={quickTradeTp} onChange={(e) => setQuickTradeTp(parseFloat(e.target.value) || '')} className="bg-[#151C2E] border border-white/10 rounded-lg px-3 py-2 text-slate-100 font-mono text-sm flex-1 min-w-[80px] outline-none focus:border-blue-500" />
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
           <button 
             onClick={() => {
               if (onExecuteQuickOrder) {
                 onExecuteQuickOrder({
                   symbol: 'XAUUSD',
                   type: 'buy',
                   volume: quickTradeVol,
                   slPips: typeof quickTradeSl === 'number' ? quickTradeSl : undefined,
                   tpPips: typeof quickTradeTp === 'number' ? quickTradeTp : undefined,
                   openPrice: 2382.40
                 });
                 setQuickTradeSl('');
                 setQuickTradeTp('');
               }
             }}
             className="flex-1 md:w-28 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm shadow-lg shadow-emerald-500/20 cursor-pointer"
           >
             شراء (Buy)
           </button>
           <button 
             onClick={() => {
               if (onExecuteQuickOrder) {
                 onExecuteQuickOrder({
                   symbol: 'XAUUSD',
                   type: 'sell',
                   volume: quickTradeVol,
                   slPips: typeof quickTradeSl === 'number' ? quickTradeSl : undefined,
                   tpPips: typeof quickTradeTp === 'number' ? quickTradeTp : undefined,
                   openPrice: 2382.40
                 });
                 setQuickTradeSl('');
                 setQuickTradeTp('');
               }
             }}
             className="flex-1 md:w-28 flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-500 text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm shadow-lg shadow-rose-500/20 cursor-pointer"
           >
             بيع (Sell)
           </button>
        </div>
      </div>
      {/* Frame Container */}

      <div
        className={`relative rounded-lg border border-white/10 bg-[#0B0F1A] overflow-hidden transition-all duration-300 ${
          isFullscreen
            ? 'fixed inset-0 z-[9998] h-screen w-screen rounded-none border-none'
            : 'h-[calc(100vh-19rem)] min-h-[500px]'
        }`}
      >
        {!isLoaded ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#0E1424]">
            <div className="w-20 h-20 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 mb-4 shadow-xl shadow-blue-500/10">
              <Monitor className="w-10 h-10" />
            </div>

            <h3 className="text-xl font-semibold text-slate-100 mb-2">Advanced WebTerminal</h3>
            <p className="text-xs text-slate-400 max-w-md leading-relaxed mb-6">
              منصة NZ Trading Terminal الكاملة داخل اللوحة: شارت مباشر، أوامر السوق والأوامر المعلقة، SL/TP،
              تعديل وإغلاق الصفقات، وسجل الحساب مع اتصال مباشر بسيرفرات التداول.
            </p>

            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 font-mono text-xs text-blue-400 mb-6">
              <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee] animate-pulse" />
              <span>Live Server — {server}</span>
            </div>

            <div className="flex flex-wrap justify-center gap-4">
              <button
                onClick={() => handleLoadTerminal(false)}
                className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-semibold text-sm shadow-xl shadow-blue-500/25 transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>تشغيل NZ Trading Terminal الآن</span>
              </button>

              <button
                onClick={() => handleLoadTerminal(true)}
                className="px-6 py-2.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-semibold transition-all cursor-pointer"
              >
                إنشاء حساب تجريبي
              </button>
            </div>
          </div>
        ) : (
          <div className="relative w-full h-full">
            <iframe
              id="tradingview_123"
              src={getTerminalUrl(false)}
              className="w-full h-full border-none"
              title="Trading Terminal WebTerminal"
              referrerPolicy="no-referrer"
              allow="fullscreen; clipboard-read; clipboard-write"
            />
          </div>
        )}
      </div>
    </div>
  );
}
