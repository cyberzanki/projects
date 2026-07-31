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
import { auth, db } from '@/lib/firebase';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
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
  const { user, loading: authLoading } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [currentPage, setCurrentPage] = useState('overview');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [cmdOpen, setCmdOpen] = useState(false);

  const [userData, setUserData] = useState<any>(null);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (user && user.uid) {
      const unsub = onSnapshot(doc(db, 'users', user.uid), (docSnap) => {
        if (docSnap.exists()) {
          setUserData(docSnap.data());
        }
        setDataLoading(false);
      }, (err) => {
        console.error(err);
        setDataLoading(false);
      });
      return () => unsub();
    } else {
      setUserData(null);
      setDataLoading(false);
    }
  }, [user]);

  if (!mounted || authLoading || (user && dataLoading)) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#070A12] text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
          <span className="text-sm font-medium text-slate-400">جاري تحميل لوحة التحكم...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  const account = userData?.account || INITIAL_ACCOUNT;
  const positions = userData?.positions || INITIAL_POSITIONS;
  const pendingOrders = userData?.pendingOrders || INITIAL_PENDING;
  const history = userData?.history || INITIAL_HISTORY;
  const pnlHistory = userData?.pnlHistory || INITIAL_PNL_HISTORY;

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
      case 'keys': return <KeysView licenses={INITIAL_LICENSES} onAddLicense={() => {}} onToggleStatus={() => {}} />;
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
      case 'generate': return <GenerateLicenseView onAddLicense={() => {}} />;
      case 'affiliate': return <AffiliateView />;
      case 'developer': return <DeveloperView partnerId="PARTNER_123" />;
      case 'overview':
      default:
        return <OverviewView licenses={INITIAL_LICENSES} tradeHistory={history} />;
    }
  };

  return (
    <div className={`flex h-screen overflow-hidden ${theme === 'dark' ? 'bg-[#070A12] text-[#EEF2F9]' : 'bg-gray-50 text-gray-900'}`}>
      <Sidebar 
        currentPage={currentPage}
        onSelectPage={setCurrentPage}
        partnerId={user.uid.slice(0, 7).toUpperCase()}
        botCount={4}
        marketCount={12}
        hasRiskAlert={false}
        userName={user.email?.split('@')[0] || 'Trader'}
      />
      <div className="flex flex-col flex-1 min-w-0">
        <Navbar 
          onOpenCmd={() => setCmdOpen(true)}
          onSelectPage={setCurrentPage}
          onLogout={() => signOut(auth)}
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
