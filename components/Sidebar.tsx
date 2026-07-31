'use client';

import React from 'react';
import {
  Activity,
  Monitor,
  BarChart3,
  Bot as BotIcon,
  Key,
  ShoppingBag,
  LayoutDashboard,
  LineChart,
  ShieldAlert,
  PlusCircle,
  Database,
  Handshake,
  Code2,
  X,
} from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  badge?: string;
  alertBadge?: boolean;
}

interface SidebarProps {
  currentPage: string;
  onSelectPage: (pg: string) => void;
  partnerId: string;
  botCount: number;
  marketCount: number;
  hasRiskAlert: boolean;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
  userName?: string;
}

export function Sidebar({
  currentPage,
  onSelectPage,
  partnerId,
  botCount,
  marketCount,
  hasRiskAlert,
  isMobileOpen = false,
  onCloseMobile,
  userName = 'Naif Alzanki',
}: SidebarProps) {
  const sections: { title: string; items: NavItem[] }[] = [
    {
      title: 'التداول',
      items: [
        { id: 'live', label: 'التداول المباشر', icon: Activity },
        { id: 'terminal', label: 'منصة Terminal WebTrader', icon: Monitor, badge: 'LIVE' },
        { id: 'charts', label: 'الشارت والتحليل', icon: BarChart3, badge: 'LIVE' },
      ],
    },
    {
      title: 'الروبوتات',
      items: [
        { id: 'bots', label: 'منظومة البوتات', icon: BotIcon, badge: `${botCount}` },
        { id: 'keys', label: 'مفاتيح التشغيل', icon: Key },
        { id: 'market', label: 'سوق الاستراتيجيات', icon: ShoppingBag, badge: `${marketCount}` },
      ],
    },
    {
      title: 'الإدارة',
      items: [
        { id: 'overview', label: 'نظرة عامة', icon: LayoutDashboard },
        { id: 'analytics', label: 'تحليلات الأداء', icon: LineChart },
        { id: 'risk', label: 'إدارة المخاطر', icon: ShieldAlert, alertBadge: hasRiskAlert },
        { id: 'generate', label: 'إصدار ترخيص', icon: PlusCircle },
      ],
    },
    {
      title: 'إدارة الحسابات',
      items: [
        { id: 'affiliate', label: 'حسابات التداول والربط', icon: Handshake },
        { id: 'developer', label: 'المطور', icon: Code2 },
      ],
    },
  ];

  const handleItemClick = (id: string) => {
    onSelectPage(id);
    if (onCloseMobile) onCloseMobile();
  };

  const navContent = (
    <div className="flex flex-col h-full">
      {/* User Header Badge */}
      <div className="p-4 border-b border-[#141B2D] flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 truncate">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-blue-800 flex items-center justify-center font-semibold text-xs text-white shadow-md shrink-0">
            {userName.substring(0, 2).toUpperCase()}
          </div>
          <div className="truncate">
            <strong className="text-xs font-semibold block text-slate-100 truncate">
              {userName}
            </strong>
            <span className="text-[10px] text-blue-400 font-mono tracking-wider block">
              PRO TRADER
            </span>
          </div>
        </div>

        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="p-1 rounded-lg text-slate-400 hover:text-white lg:hidden cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <div className="flex-1 py-2 px-2 space-y-4 overflow-y-auto">
        {sections.map((sec, idx) => (
          <div key={idx}>
            <div className="px-3 py-1 text-[10px] font-semibold text-slate-500 uppercase tracking-widest">
              {sec.title}
            </div>
            <div className="space-y-0.5 mt-1">
              {sec.items.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleItemClick(item.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-all relative cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-500/20 to-blue-500/5 text-blue-400 border border-blue-500/30 font-semibold'
                        : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-400' : 'opacity-70'}`} />
                    <span className="truncate">{item.label}</span>

                    {item.badge && (
                      <span className="ms-auto text-[9px] font-mono px-1.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {item.badge}
                      </span>
                    )}

                    {item.alertBadge && (
                      <span className="ms-auto w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_8px_#f43f5e] animate-ping" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Trader ID Badge */}
      <div className="p-4 border-t border-[#141B2D]">
        <div className="p-4 rounded-lg bg-gradient-to-br from-blue-500/10 to-blue-500/5 border border-blue-500/20">
          <div className="text-[9px] font-mono text-slate-400 uppercase tracking-wider mb-0.5">
            TRADER ID
          </div>
          <div className="text-base font-semibold text-blue-400 font-mono">
            {partnerId || '1234567'}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            Verified Trading Account
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Permanent Sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 bg-[#0B0F1A] border-l border-[#141B2D] flex-col h-[calc(100vh-3.75rem)] overflow-y-auto select-none">
        {navContent}
      </aside>

      {/* Mobile Backdrop & Drawer */}
      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-[10000] flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm animate-in fade-in"
            onClick={onCloseMobile}
          />

          {/* Drawer Content */}
          <aside className="relative me-auto w-72 max-w-[80vw] bg-[#0B0F1A] border-l border-[#141B2D] h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-200">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
