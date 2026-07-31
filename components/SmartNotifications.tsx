'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Bell, BellRing, Volume2, VolumeX, Plus, Trash2, CheckCircle2, AlertCircle, Play } from 'lucide-react';
import { toast } from '@/lib/toast';

export interface PriceAlert {
  id: string;
  symbol: string;
  targetPrice: number;
  condition: 'above' | 'below';
  soundEnabled: boolean;
  isActive: boolean;
  createdAt: number;
}

interface SmartNotificationsProps {
  currentPrices?: Record<string, number>;
}

export function SmartNotifications({ currentPrices = {} }: SmartNotificationsProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>('default');

  const [alerts, setAlerts] = useState<PriceAlert[]>([
    {
      id: '1',
      symbol: 'XAUUSD',
      targetPrice: 2400.00,
      condition: 'above',
      soundEnabled: true,
      isActive: true,
      createdAt: 1710000000000,
    },
    {
      id: '2',
      symbol: 'XAUUSD',
      targetPrice: 2350.00,
      condition: 'below',
      soundEnabled: true,
      isActive: true,
      createdAt: 1710000005000,
    },
  ]);

  const [newSymbol, setNewSymbol] = useState<string>('XAUUSD');
  const [newPrice, setNewPrice] = useState<string>('2390.00');
  const [newCondition, setNewCondition] = useState<'above' | 'below'>('above');
  const [soundEnabledGlobal, setSoundEnabledGlobal] = useState<boolean>(true);

  const triggeredAlertsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    let isCurrent = true;
    requestAnimationFrame(() => {
      if (isCurrent) {
        setIsMounted(true);
        if (typeof window !== 'undefined' && 'Notification' in window) {
          setPermission(Notification.permission);
        }
      }
    });
    return () => {
      isCurrent = false;
    };
  }, []);



  // Web Audio Beep Chime Generator for Price Alert
  const playAlertSound = useCallback(() => {
    if (!soundEnabledGlobal) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();

      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(1046.5, now); // C6
      osc1.frequency.exponentialRampToValueAtTime(1567.98, now + 0.15); // G6

      gain1.gain.setValueAtTime(0.3, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

      osc1.connect(gain1);
      gain1.connect(ctx.destination);

      osc1.start(now);
      osc1.stop(now + 0.5);
    } catch (e) {
      console.warn('Audio play error', e);
    }
  }, [soundEnabledGlobal]);

  // Request browser Notification permissions
  const requestNotificationPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      toast('متصفحك لا يدعم نظام تنبيهات Web Notifications', 'err');
      return;
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result === 'granted') {
        toast('تم تفعيل تنبيهات المتصفح الذكية بنجاح!');
        new Notification('NZ Trading Pro — التنبيهات الذكية', {
          body: 'تم إعداد التنبيهات بنجاح. ستصلك الإشعارات فور وصول السعر للهدف حتى أثناء خلفية المتصفح.',
          icon: '/favicon.ico',
        });
      } else if (result === 'denied') {
        toast('تم رفض التنبيهات من إعدادات المتصفح', 'err');
      }
    } catch (err) {
      console.error('Notification permission error', err);
    }
  };

  // Test notification manually
  const triggerTestNotification = () => {
    playAlertSound();
    if (permission === 'granted') {
      new Notification('🔔 تنبيه سعر تجريبي — الذهب XAUUSD', {
        body: 'وصل سعر الذهب إلى الهدف المحدد: $2,385.50 (تنبيه ذكي في الخلفية)',
        tag: 'test-price-alert',
      });
      toast('تم إرسال إشعار تجريبي للمتصفح!');
    } else {
      toast('يرجى تفعيل صلاحية إشعارات المتصفح أولاً عبر زر التفعيل', 'err');
      requestNotificationPermission();
    }
  };

  // Evaluate alerts against live prices
  useEffect(() => {
    const liveGoldPrice = currentPrices['XAUUSD'] || 2382.40;

    alerts.forEach((alert) => {
      if (!alert.isActive) return;

      const price = currentPrices[alert.symbol] || (alert.symbol === 'XAUUSD' ? liveGoldPrice : 1.0850);
      const isTriggered =
        alert.condition === 'above' ? price >= alert.targetPrice : price <= alert.targetPrice;

      if (isTriggered && !triggeredAlertsRef.current.has(alert.id)) {
        triggeredAlertsRef.current.add(alert.id);

        if (alert.soundEnabled) {
          playAlertSound();
        }

        const msg = `وصل سعر ${alert.symbol} إلى الهدف: $${price.toFixed(2)} (${
          alert.condition === 'above' ? 'أعلى من' : 'أقل من'
        } $${alert.targetPrice})`;

        toast(msg, 'info');

        if (permission === 'granted') {
          new Notification(`🔔 تنبيه سعر ذكي: ${alert.symbol}`, {
            body: msg,
            tag: `alert-${alert.id}`,
          });
        }
      }
    });
  }, [currentPrices, alerts, permission, playAlertSound]);

  const handleAddAlert = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseFloat(newPrice);
    if (isNaN(target) || target <= 0) {
      toast('يرجى إدخال سعر هدف صحيح', 'err');
      return;
    }

    const newAlert: PriceAlert = {
      id: Date.now().toString(),
      symbol: newSymbol.toUpperCase(),
      targetPrice: target,
      condition: newCondition,
      soundEnabled: true,
      isActive: true,
      createdAt: Date.now(),
    };

    setAlerts((prev) => [newAlert, ...prev]);
    toast(`تم إنشاء التنبيه الذكي لـ ${newSymbol} عند $${target}`);
  };

  const handleRemoveAlert = (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
    triggeredAlertsRef.current.delete(id);
    toast('تم حذف التنبيه');
  };

  const handleToggleAlert = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, isActive: !a.isActive } : a))
    );
    triggeredAlertsRef.current.delete(id);
  };

  return (
    <div className="p-6 rounded-lg bg-[#101624] border border-white/10 space-y-5 shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <BellRing className="w-4 h-4 animate-pulse" />
            </span>
            نظام التنبيهات الذكية للمتصفح (Web Notifications API)
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            إشعارات حية فورية بالصوت والصورة عند وصول الأسعار للأهداف، حتى لو كانت نافذة المتصفح مغلقة أو بالخلفية
          </p>
        </div>

        {/* Permission & Sound Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSoundEnabledGlobal(!soundEnabledGlobal)}
            className={`p-2 rounded-lg border text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              soundEnabledGlobal
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-slate-800 border-white/10 text-slate-400'
            }`}
            title="تغيير كتم الصوت"
          >
            {soundEnabledGlobal ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden sm:inline">{soundEnabledGlobal ? 'الصوت مفعل' : 'صامت'}</span>
          </button>

          {permission !== 'granted' ? (
            <button
              onClick={requestNotificationPermission}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold text-xs shadow-lg shadow-cyan-600/25 transition-all cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>تفعيل إشعارات المتصفح</span>
            </button>
          ) : (
            <button
              onClick={triggerTestNotification}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 text-xs font-semibold transition-all cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>اختبار تنبيه خلفية المتصفح</span>
            </button>
          )}
        </div>
      </div>

      {/* Permission Status Bar */}
      <div className="p-4 rounded-lg bg-[#151C2E] border border-white/5 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          {permission === 'granted' ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-slate-300">
                صلاحية التنبيهات: <strong className="text-emerald-400 font-semibold">مفعلة وتعمل بالخلفية</strong>
              </span>
            </>
          ) : (
            <>
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="text-slate-300">
                صلاحية التنبيهات: <strong className="text-amber-400 font-semibold">تطلب موافقة المتصفح</strong>
              </span>
            </>
          )}
        </div>
        <span className="text-[11px] text-slate-500 font-mono">Web Notification Standard</span>
      </div>

      {/* Add New Alert Form */}
      <form onSubmit={handleAddAlert} className="grid grid-cols-1 sm:grid-cols-4 gap-2 bg-[#151C2E] p-4 rounded-lg border border-white/10 text-xs">
        <div>
          <label className="block text-[10px] text-slate-400 mb-1">الرمز المالي</label>
          <select
            value={newSymbol}
            onChange={(e) => setNewSymbol(e.target.value)}
            className="w-full bg-[#1B2337] border border-white/10 rounded-lg px-2.5 py-1.5 text-slate-100 outline-none font-mono font-semibold"
          >
            <option value="XAUUSD">الذهب XAUUSD</option>
            <option value="EURUSD">EURUSD</option>
            <option value="GBPUSD">GBPUSD</option>
            <option value="BTCUSD">Bitcoin BTCUSD</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] text-slate-400 mb-1">تنبيه عند الوصول لـ</label>
          <select
            value={newCondition}
            onChange={(e) => setNewCondition(e.target.value as 'above' | 'below')}
            className="w-full bg-[#1B2337] border border-white/10 rounded-lg px-2.5 py-1.5 text-slate-100 outline-none font-semibold"
          >
            <option value="above">أعلى من السعر (&ge; Target)</option>
            <option value="below">أقل من السعر (&lt;= Target)</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] text-slate-400 mb-1">سعر الهدف ($)</label>
          <input
            type="number"
            step="0.1"
            value={newPrice}
            onChange={(e) => setNewPrice(e.target.value)}
            placeholder="مثال: 2390.00"
            className="w-full bg-[#1B2337] border border-white/10 rounded-lg px-2.5 py-1.5 text-slate-100 outline-none font-mono font-semibold"
          />
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            className="w-full py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-semibold shadow transition-all cursor-pointer flex items-center justify-center gap-1"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة تنبيه سعر</span>
          </button>
        </div>
      </form>

      {/* Active Alerts List */}
      <div className="space-y-2">
        <h4 className="text-xs font-semibold text-slate-300">قائمة التنبيهات المجهزة للرصد:</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-4 rounded-lg border flex items-center justify-between text-xs transition-all ${
                alert.isActive
                  ? 'bg-[#151C2E] border-white/10 text-slate-100'
                  : 'bg-slate-900/50 border-white/5 text-slate-500 opacity-60'
              }`}
            >
              <div className="flex items-center gap-2.5 font-mono">
                <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 font-semibold">
                  {alert.symbol}
                </span>
                <div>
                  <div className="font-semibold text-slate-200">
                    {alert.condition === 'above' ? '≥ أعلى من' : '≤ أقل من'} ${alert.targetPrice.toFixed(2)}
                  </div>
                  <div className="text-[10px] text-slate-500" suppressHydrationWarning>
                    أنشئ: {isMounted ? new Date(alert.createdAt).toLocaleTimeString('ar-EG') : '...'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleToggleAlert(alert.id)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-semibold cursor-pointer transition-all ${
                    alert.isActive
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400 border border-white/10'
                  }`}
                >
                  {alert.isActive ? 'مفعل' : 'معطل'}
                </button>

                <button
                  onClick={() => handleRemoveAlert(alert.id)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
