'use client';

import React, { useState } from 'react';
import { X, Server, Shield, CheckCircle2, Loader2, AlertCircle, Search } from 'lucide-react';

const SUGGESTED_BROKERS = [
  { name: 'Exness', servers: ['Exness-MT5-Real', 'Exness-MT5-Real2', 'Exness-MT5-Real3', 'Exness-MT5-Demo'] },
  { name: 'IC Markets', servers: ['ICMarkets-MT5-Live', 'ICMarkets-MT5-Live2', 'ICMarkets-MT5-Demo'] },
  { name: 'Pepperstone', servers: ['Pepperstone-MT5-Live', 'Pepperstone-MT5-Demo'] },
  { name: 'XM Global', servers: ['XMGlobal-MT5-Real', 'XMGlobal-MT5-Real2', 'XMGlobal-MT5-Demo'] },
  { name: 'FBS', servers: ['FBS-MT5-Real', 'FBS-MT5-Demo'] },
  { name: 'Tickmill', servers: ['Tickmill-MT5-Live', 'Tickmill-MT5-Demo'] },
  { name: 'FP Markets', servers: ['FPMarkets-MT5-Live', 'FPMarkets-MT5-Demo'] },
];

interface BrokerConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnect: (account: any) => void;
}

export function BrokerConnectModal({ isOpen, onClose, onConnect }: BrokerConnectModalProps) {
  const [brokerQuery, setBrokerQuery] = useState('');
  const [selectedBroker, setSelectedBroker] = useState<string>('');
  const [server, setServer] = useState('');
  
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<'idle' | 'connecting' | 'success' | 'error'>('idle');

  if (!isOpen) return null;

  const filteredBrokers = brokerQuery.trim() === '' 
    ? SUGGESTED_BROKERS 
    : SUGGESTED_BROKERS.filter(b => b.name.toLowerCase().includes(brokerQuery.toLowerCase()));

  const handleSelectBroker = (bName: string) => {
    setSelectedBroker(bName);
    setBrokerQuery(bName);
    const brokerObj = SUGGESTED_BROKERS.find(b => b.name === bName);
    if (brokerObj && brokerObj.servers.length > 0) {
      setServer(brokerObj.servers[0]);
    } else {
      setServer(bName.replace(/\s+/g, '') + '-MT5-Live');
    }
  };

  const handleConnect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBroker && !brokerQuery) return;
    
    const finalBrokerName = selectedBroker || brokerQuery;
    setStatus('connecting');
    
    // Simulate real connection API call
    setTimeout(() => {
      setStatus('success');
      
      setTimeout(() => {
        onConnect({
          id: `acc_new_${Date.now()}`,
          login: login,
          name: `${finalBrokerName} Account`,
          server: server || `${finalBrokerName}-Live`,
          type: server.toLowerCase().includes('demo') ? 'Demo Standard' : 'Real Pro',
          balance: server.toLowerCase().includes('demo') ? 10000 : 0,
        });
        setStatus('idle');
        setLogin('');
        setPassword('');
        setBrokerQuery('');
        setSelectedBroker('');
        setServer('');
        onClose();
      }, 1500);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-[99999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#0B0F1A] border border-white/10 rounded-xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col">
        
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-[#101624]">
          <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
            <Server className="w-5 h-5 text-blue-400" />
            Connect Any MT5 Broker
          </h3>
          <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-lg transition-colors text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {status === 'connecting' ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
              <p className="text-slate-300 font-medium">Connecting to MT5 Server...</p>
              <p className="text-xs text-slate-500 text-center max-w-xs">Establishing secure connection via proprietary protocol. Please wait.</p>
            </div>
          ) : status === 'success' ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-500" />
              </div>
              <p className="text-emerald-400 font-semibold text-lg">Connection Successful</p>
              <p className="text-xs text-slate-400">Account verified and linked.</p>
            </div>
          ) : (
            <form onSubmit={handleConnect} className="space-y-4">
              
              <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3 flex items-start gap-3 mb-6">
                <Shield className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                <p className="text-xs text-slate-300 leading-relaxed">
                  Your credentials are encrypted end-to-end. Search for your broker or type the name manually to connect via MT5.
                </p>
              </div>

              <div className="relative">
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Search Broker Name</label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <input 
                    type="text" 
                    placeholder="e.g. Exness, IC Markets..."
                    value={brokerQuery}
                    onChange={(e) => {
                      setBrokerQuery(e.target.value);
                      setSelectedBroker('');
                    }}
                    className="w-full bg-[#151C2E] border border-white/10 rounded-lg pl-9 pr-4 py-2.5 text-sm text-slate-200 outline-none focus:border-blue-500 transition-colors"
                  />
                </div>

                {/* Suggestions Dropdown */}
                {!selectedBroker && brokerQuery && filteredBrokers.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-[#151C2E] border border-white/10 rounded-lg shadow-xl max-h-40 overflow-y-auto">
                    {filteredBrokers.map(b => (
                      <button
                        key={b.name}
                        type="button"
                        onClick={() => handleSelectBroker(b.name)}
                        className="w-full text-left px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
                      >
                        {b.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Trading Server</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Exness-MT5-Real"
                  value={server}
                  onChange={(e) => setServer(e.target.value)}
                  className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-slate-200 outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">MT5 Login (Account Number)</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. 2938475"
                  value={login}
                  onChange={(e) => setLogin(e.target.value)}
                  className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-slate-200 outline-none focus:border-blue-500 transition-colors font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">MT5 Password</label>
                <input 
                  type="password" 
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#151C2E] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-slate-200 outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <div className="pt-4">
                <button 
                  type="submit"
                  disabled={(!selectedBroker && !brokerQuery) || !server || !login || !password}
                  className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 text-white font-semibold py-3 rounded-lg shadow-lg shadow-blue-500/20 transition-all text-sm cursor-pointer disabled:cursor-not-allowed"
                >
                  Connect Account
                </button>
              </div>

            </form>
          )}
        </div>
      </div>
    </div>
  );
}
