"use client";
import React, { useState, useEffect } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { Navbar } from '@/components/Navbar';
import { ToastContainer } from '@/components/ToastContainer';
import { LoginScreen } from '@/components/LoginScreen';

import { OverviewView } from '@/components/views/OverviewView';
import { AnalyticsView } from '@/components/views/AnalyticsView';
import { MarketplaceView } from '@/components/views/MarketplaceView';
import { BotsView } from '@/components/views/BotsView';
import { LiveTradingView } from '@/components/views/LiveTradingView';
import { RiskManagementView } from '@/components/views/RiskManagementView';
import { ChartsView } from '@/components/views/ChartsView';
import { AffiliateView } from '@/components/views/AffiliateView';
import { WebTraderView } from '@/components/views/WebTraderView';
import { KeysView } from '@/components/views/KeysView';
import { DeveloperView } from '@/components/views/DeveloperView';
import { GenerateLicenseView } from '@/components/views/GenerateLicenseView';

import { useAuth } from '@/lib/AuthContext';
import { supabase } from '@/lib/supabase';
import { useLicenses } from '@/hooks/useLicenses';
import { 
  INITIAL_LICENSES, 
  INITIAL_HISTORY,
  INITIAL_ACCOUNT,
  INITIAL_POSITIONS,
  INITIAL_PENDING,
  INITIAL_PNL_HISTORY,
  INITIAL_STRATEGIES
} from '@/lib/data';

export default function DashboardApp() {
  const { user, logout, loginAsGuest } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [currentPage, setCurrentPage] = useState('overview');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [cmdOpen, setCmdOpen] = useState(false);

  const [userData, setUserData] = useState<any>(null);

  const authedUserId = user?.uid || user?.id;
  const isRealUser = Boolean(authedUserId) && authedUserId !== 'DEMO-TRADER-VIP';
  const licenseApi = useLicenses(isRealUser);
  const visibleLicenses = isRealUser ? licenseApi.licenses : INITIAL_LICENSES;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let isMounted = true;
    const userId = user?.uid || user?.id;

    async function loadUserData() {
      if (userId && userId !== 'DEMO-TRADER-VIP') {
        try {
          const { data } = await supabase
            .from('user_data')
            .select('data')
            .eq('user_id', userId)
            .eq('collection', 'user_data')
            .maybeSingle();

          if (isMounted && data?.data) {
            setUserData(data.data);
          }
        } catch (err) {
          console.error('Error fetching user data from Supabase:', err);
        }
      }
    }

    loadUserData();

    if (userId && userId !== 'DEMO-TRADER-VIP') {
      const channel = supabase
        .channel(`user_data_${userId}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'user_data',
            filter: `user_id=eq.${userId}`,
          },
          (payload) => {
            if (payload.new && (payload.new as any).data) {
              setUserData((payload.new as any).data);
            }
          }
        )
        .subscribe();

      return () => {
        isMounted = false;
        supabase.removeChannel(channel);
      };
    } else {
      return () => {
        isMounted = false;
      };
    }
  }, [user]);

  if (!mounted) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#070A12] text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen onLoginSuccess={() => loginAsGuest()} />;
  }

  const account = userData?.account || INITIAL_ACCOUNT;
  const positions = userData?.positions || INITIAL_POSITIONS;
  const pendingOrders = userData?.pendingOrders || INITIAL_PENDING;
  const history = userData?.history || INITIAL_HISTORY;
  const pnlHistory = userData?.pnlHistory || INITIAL_PNL_HISTORY;
  const userIdStr = user.uid || user.id || 'TRADER';

  const renderView = () => {
    switch (currentPage) {
      case 'live': 
        return <LiveTradingView 
          account={account}
          positions={positions}
          pendingOrders={pendingOrders}
          pnlHistory={pnlHistory}
          isSimulating={false}
        />;
      case 'terminal': return <WebTraderView theme={theme} />;
      case 'charts': return <ChartsView theme={theme} />;
      case 'bots': 
        return <BotsView onGoGenerate={() => setCurrentPage('generate')} />;
      case 'keys': return <KeysView licenses={visibleLicenses} onIssue={licenseApi.issue} onToggleStatus={licenseApi.toggle} />;
      case 'market': 
        return <MarketplaceView 
          strategies={INITIAL_STRATEGIES}
          onAddStrategy={() => {}}
          onDeleteStrategy={() => {}}
          onRateStrategy={() => {}}
          onDownloadStrategy={() => {}}
          onImportStrategies={() => {}}
        />;
      case 'analytics': return <AnalyticsView history={history} account={account} />;
      case 'risk': 
        return <RiskManagementView 
          account={account} 
          positions={positions} 
          riskSettings={userData?.riskSettings || {
            dailyLossLimit: 500,
            maxDrawdown: 10,
            marginLevelWarn: 100,
            maxPos: 10,
            notify: true,
            sound: true,
          }}
          onSaveRiskSettings={() => {}}
          alerts={[]}
          onClearAlerts={() => {}}
        />;
      case 'generate': return <GenerateLicenseView onIssue={licenseApi.issue} />;
      case 'affiliate': return <AffiliateView />;
      case 'developer': return <DeveloperView partnerId="PARTNER_123" />;
      case 'overview':
      default:
        return <OverviewView licenses={visibleLicenses} tradeHistory={history} />;
    }
  };

  return (
    <div className={`flex h-screen overflow-hidden ${theme === 'dark' ? 'bg-[#070A12] text-[#EEF2F9]' : 'bg-gray-50 text-gray-900'}`}>
      <Sidebar 
        currentPage={currentPage}
        onSelectPage={setCurrentPage}
        partnerId={userIdStr.slice(0, 7).toUpperCase()}
        botCount={4}
        marketCount={12}
        hasRiskAlert={false}
        userName={user.email?.split('@')[0] || 'Trader'}
      />
      <div className="flex flex-col flex-1 min-w-0">
        <Navbar 
          onOpenCmd={() => setCmdOpen(true)}
          onSelectPage={setCurrentPage}
          onLogout={logout}
          theme={theme}
          onToggleTheme={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
          alertCount={0}
          userName={user.email?.split('@')[0] || 'Trader'}
        />
        <main className="flex-1 overflow-y-auto">
          {renderView()}
        </main>
      </div>
      <ToastContainer />
    </div>
  );
}
