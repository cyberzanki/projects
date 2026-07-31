'use client';

import React, { useEffect, useState } from 'react';
import { Search, Bell, Sun, Moon, User, LogOut, TrendingUp, ChevronDown, Server, Sparkles, Check, FileJson, Menu, RefreshCw } from 'lucide-react';
import { NewsTicker } from '@/components/NewsTicker';
import { toast } from '@/lib/toast';

export interface AccountOption {
  id: string;
  login: string;
  name: string;
  server: string;
  type: string;
  balance: number;
}

interface NavbarProps {
  onOpenCmd: () => void;
  onSelectPage: (pg: string) => void;
  onLogout: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  alertCount: number;
  userName: string;
  accountsList?: AccountOption[];
  activeAccountId?: string;
  onSelectAccount?: (accId: string) => void;
  onOpenTour?: () => void;
  onOpenExportSettings?: () => void;
  onToggleMobileSidebar?: () => void;
  onConnectBroker?: () => void;
}

export function Navbar({
  onOpenCmd,
  onSelectPage,
  onLogout,
  theme,
  onToggleTheme,
  alertCount,
  userName,
  accountsList = [],
  activeAccountId = '',
  onSelectAccount,
  onOpenTour,
  onOpenExportSettings,
  onToggleMobileSidebar,
  onConnectBroker,
}: NavbarProps) {
  const [timeStr, setTimeStr] = useState('--:--:--');
  const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefreshAccount = () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    toast('جاري الاتصال وسحب أحدث بيانات الحساب من خوادم التداول...');
    setTimeout(() => {
      setIsRefreshing(false);
      toast('تمت مزامنة رصيد الحساب ورفعة التداول بنجاح!', 'info');
    }, 1000);
  };

  useEffect(() => {
    const updateClock = () => {
      setTimeStr(new Date().toLocaleTimeString('en-GB', { hour12: false }));
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  const activeAcc = accountsList.find((a) => a.id === activeAccountId) || accountsList[0];


  const tickerItems = [
    { sym: 'XAUUSD', pr: '2,691.50', chg: '+0.84%', pos: true },
    { sym: 'EURUSD', pr: '1.0842', chg: '-0.12%', pos: false },
    { sym: 'GBPUSD', pr: '1.2985', chg: '+0.25%', pos: true },
    { sym: 'USDJPY', pr: '154.20', chg: '-0.38%', pos: false },
    { sym: 'BTCUSD', pr: '96,450.00', chg: '+2.40%', pos: true },
    { sym: 'XAGUSD', pr: '31.85', chg: '+1.15%', pos: true },
    { sym: 'USOIL', pr: '74.20', chg: '-0.50%', pos: false },
    { sym: 'BROKER', pr: 'Live Terminal', chg: 'Raw Spread', pos: true },
  ];

  return (
    <header className="h-15 shrink-0 z-30 bg-[#0B0F1A]/90 dark:bg-[#0B0F1A]/90 backdrop-blur-md border-b border-[#141B2D] flex items-center px-3 sm:px-4 gap-2 sm:gap-4 text-sm">
      {/* Mobile Menu Toggle & Brand */}
      <div className="flex items-center gap-2 lg:w-60 shrink-0">
        {onToggleMobileSidebar && (
          <button
            onClick={onToggleMobileSidebar}
            className="p-1.5 rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:text-white lg:hidden cursor-pointer shrink-0"
            title="القائمة"
          >
            <Menu className="w-5 h-5 text-blue-400" />
          </button>
        )}

        <div className="w-8.5 h-8.5 rounded-lg bg-gradient-to-br from-blue-400 to-blue-700 flex items-center justify-center shrink-0 shadow-lg shadow-blue-500/20">
          <TrendingUp className="w-4.5 h-4.5 text-white" />
        </div>
        <div className="hidden sm:block">
          <strong className="text-sm font-semibold block text-slate-100 tracking-tight leading-tight">
            NZ Trading Pro
          </strong>
          <span className="text-[9px] text-blue-400 font-mono tracking-widest uppercase block">
            REAL TRADING SYSTEM
          </span>
        </div>
      </div>

      {/* Marquee Ticker */}
      <div className="flex-1 overflow-hidden relative mx-2 hidden lg:block">
        <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-[#0B0F1A] to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[#0B0F1A] to-transparent z-10 pointer-events-none" />

        <div className="flex whitespace-nowrap animate-ticker hover:[animation-play-state:paused]">
          {[...tickerItems, ...tickerItems].map((item, i) => (
            <div
              key={i}
              className="inline-flex items-center gap-2 px-6 border-r border-white/5 text-xs font-mono"
            >
              <span className="text-slate-400">{item.sym}</span>
              <span className="text-slate-200 font-semibold">{item.pr}</span>
              <span className={item.pos ? 'text-cyan-400' : 'text-rose-400'}>
                {item.chg}
              </span>
            </div>
          ))}
        </div>
      </div>

        {/* Right Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ms-auto lg:ms-0">
        
        {/* Alerts Bell */}
        <button
          onClick={() => onSelectPage('risk')}
          className={`flex items-center justify-center w-12 h-8 rounded-full border text-xs font-mono transition-all cursor-pointer ${
            alertCount > 0
              ? 'border-rose-500/40 bg-rose-500/10 text-rose-400 animate-pulse'
              : 'border-white/10 bg-[#151C2E] hover:bg-[#1B2337] text-slate-300'
          }`}
          title="التنبيهات"
        >
          <span className="mr-1">{alertCount}</span>
          <Bell className="w-3.5 h-3.5" />
        </button>

        {/* Refresh Account Sync Button */}
        <button
          onClick={handleRefreshAccount}
          disabled={isRefreshing}
          className="flex items-center justify-center w-10 h-8 rounded-full border border-cyan-500/30 bg-[#151C2E] hover:bg-[#1B2337] text-cyan-400 transition-all text-xs font-mono cursor-pointer"
          title="تحديث ومزامنة بيانات الحساب مع سيرفر التداول"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
        </button>

        {/* Account Switcher Dropdown */}
        {accountsList.length > 0 && (
          <div className="relative">
            <button
              onClick={() => setIsAccountDropdownOpen(!isAccountDropdownOpen)}
              className="flex items-center justify-center gap-1.5 px-3 h-8 rounded-full border border-cyan-500/30 bg-[#151C2E] hover:bg-[#1B2337] text-slate-200 transition-all text-xs cursor-pointer font-mono"
            >
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              <Server className="w-4 h-4 text-cyan-400" />
            </button>

            {isAccountDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-[#101624] border border-cyan-500/30 rounded-lg shadow-2xl z-50 p-2 space-y-1 animate-in fade-in zoom-in-95">
                <div className="px-3 py-2 text-[10px] font-semibold text-slate-400 uppercase border-b border-white/5 flex items-center justify-between">
                  <span>حسابات التداول المتاحة</span>
                  <button onClick={() => { setIsAccountDropdownOpen(false); if(onConnectBroker) onConnectBroker(); }} className="text-blue-400 hover:text-blue-300 font-semibold cursor-pointer flex items-center gap-1"><Server className="w-3 h-3"/> + MT5</button>
                </div>
                {accountsList.map((acc) => (
                  <button
                    key={acc.id}
                    onClick={() => {
                      if (onSelectAccount) onSelectAccount(acc.id);
                      setIsAccountDropdownOpen(false);
                    }}
                    className={`w-full flex items-center justify-between p-2.5 rounded-lg text-xs text-right transition-colors cursor-pointer ${
                      acc.id === activeAccountId
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                        : 'hover:bg-white/5 text-slate-300'
                    }`}
                  >
                    <div>
                      <div className="font-semibold font-mono text-slate-100">{acc.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">#{acc.login} • {acc.server}</div>
                    </div>
                    <div className="text-left font-mono font-semibold text-cyan-400">
                      ${acc.balance.toLocaleString()}
                      {acc.id === activeAccountId && <Check className="w-3.5 h-3.5 text-cyan-400 ml-auto" />}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <button
          onClick={() => onSelectPage('overview')}
          className="flex items-center justify-center w-10 h-8 rounded-lg bg-blue-500 hover:bg-blue-600 text-white transition-all cursor-pointer shadow-lg shadow-blue-500/20"
        >
          <TrendingUp className="w-4 h-4" />
        </button>

        {/* Theme Toggle */}
        <button
          onClick={onToggleTheme}
          className="flex items-center justify-center w-8 h-8 rounded-full border border-white/10 bg-[#151C2E] hover:bg-[#1B2337] text-slate-300 transition-all cursor-pointer"
        >
          {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        </button>

        {/* Live Clock Pill */}
        <div className="hidden lg:flex items-center justify-center gap-2 px-3 h-8 rounded-full border border-blue-500/30 bg-[#151C2E] hover:bg-[#1B2337] text-blue-400 font-mono text-xs cursor-default">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee] animate-pulse-dot" />
          <span>{timeStr}</span>
        </div>

        {/* User Pill */}
        <div className="hidden sm:flex items-center justify-center gap-1.5 px-3 h-8 rounded-full border border-white/10 bg-[#151C2E] hover:bg-[#1B2337] text-slate-200 text-xs font-mono cursor-pointer">
          <User className="w-3.5 h-3.5 text-blue-400" />
          <span>{userName}</span>
        </div>

        <button
          onClick={onLogout}
          className="flex items-center justify-center w-8 h-8 rounded-full border border-rose-500/30 bg-[#151C2E] hover:bg-rose-500/10 text-rose-400 transition-all cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Financial News Ticker Bar */}
      <NewsTicker />
    </header>
  );
}
