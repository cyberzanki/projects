'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ShieldAlert, Clock, LogOut, RefreshCw, Lock } from 'lucide-react';
import { toast } from '@/lib/toast';

interface SessionTimeoutModalProps {
  onLogout: () => void;
  // Inactivity threshold in seconds (default 15 mins = 900s)
  inactivityThresholdSeconds?: number;
  // Warning countdown duration in seconds (default 60s)
  warningDurationSeconds?: number;
}

export function SessionTimeoutModal({
  onLogout,
  inactivityThresholdSeconds = 900, // 15 minutes
  warningDurationSeconds = 60,
}: SessionTimeoutModalProps) {
  const [isWarningOpen, setIsWarningOpen] = useState(false);
  const [countdown, setCountdown] = useState(warningDurationSeconds);

  const lastActivityRef = useRef<number>(0);
  const countdownTimerRef = useRef<NodeJS.Timeout | null>(null);

  const handleFinalTimeout = useCallback(() => {
    setIsWarningOpen(false);
    toast('تم تسجيل الخروج تلقائياً لدواعي الأمان وتأمين الحساب', 'err');
    onLogout();
  }, [onLogout]);

  const triggerWarning = useCallback(() => {
    setCountdown(warningDurationSeconds);
    setIsWarningOpen(true);
    toast('تنبيه أمني: خمول الجلسة لفترة طويلة', 'err');
  }, [warningDurationSeconds]);

  const handleExtendSession = () => {
    setIsWarningOpen(false);
    lastActivityRef.current = Date.now();
    toast('تم تجديد الجلسة الحية بنجاح');
  };

  // Activity listeners to reset idle timer when user is active (and modal isn't showing)
  useEffect(() => {
    lastActivityRef.current = Date.now();

    const handleUserActivity = () => {
      if (!isWarningOpen) {
        lastActivityRef.current = Date.now();
      }
    };

    const events = ['mousemove', 'keydown', 'mousedown', 'touchstart', 'scroll'];
    events.forEach((evt) => window.addEventListener(evt, handleUserActivity, { passive: true }));

    // Check inactivity every 5 seconds
    const interval = setInterval(() => {
      if (!isWarningOpen) {
        const elapsed = (Date.now() - lastActivityRef.current) / 1000;
        if (elapsed >= inactivityThresholdSeconds) {
          triggerWarning();
        }
      }
    }, 5000);

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, handleUserActivity));
      clearInterval(interval);
    };
  }, [inactivityThresholdSeconds, isWarningOpen, triggerWarning]);

  // Handle countdown when warning modal is triggered
  useEffect(() => {
    if (isWarningOpen) {
      countdownTimerRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
            handleFinalTimeout();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
      }
    }

    return () => {
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
      }
    };
  }, [isWarningOpen, handleFinalTimeout]);

  return (
    <>
      {/* Simulation Button for Testing Session Timeout (Desktop only) */}
      <div className="hidden lg:block fixed bottom-3 left-3 z-[9990] opacity-40 hover:opacity-100 transition-opacity">
        <button
          onClick={() => {
            triggerWarning();
          }}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#101624]/80 border border-amber-500/20 text-amber-300 hover:bg-amber-500/20 text-[10px] font-mono shadow-md backdrop-blur cursor-pointer transition-all"
          title="اختبار محاكاة انتهاء الجلسة بسبب عدم النشاط (15 دقيقة)"
        >
          <Lock className="w-3 h-3 text-amber-400" />
          <span>اختبار مهلة الجلسة</span>
        </button>
      </div>

      {/* Security Warning Modal */}
      {isWarningOpen && (
        <div className="fixed inset-0 z-[10005] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-[#101624] border-2 border-rose-500/50 rounded-lg shadow-2xl p-6 space-y-5 animate-in zoom-in-95 text-center relative overflow-hidden">
            {/* Top Security Glow Bar */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 via-amber-500 to-rose-500 animate-pulse" />

            {/* Icon */}
            <div className="w-16 h-16 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto shadow-lg shadow-rose-500/20">
              <ShieldAlert className="w-8 h-8 animate-bounce" />
            </div>

            {/* Titles */}
            <div className="space-y-1.5">
              <h3 className="text-lg font-semibold text-slate-100">
                تنبيه حماية الجلسة (Security Session Timeout)
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                لم يتم رصد أي نشاط على المنصة لمدة{' '}
                <strong className="text-amber-400 font-semibold">15 دقيقة متواصلة</strong>. لحماية بيانات حسابك والتراخيص سيتم إغلاق الجلسة تلقائياً.
              </p>
            </div>

            {/* Countdown Sphere / Pill */}
            <div className="py-3 px-4 rounded-lg bg-rose-500/10 border border-rose-500/30 flex items-center justify-center gap-2">
              <Clock className="w-5 h-5 text-rose-400 animate-spin-slow" />
              <span className="text-sm font-semibold text-slate-200">
                سيتم إغلاق الجلسة خلال:{' '}
                <strong className="text-xl font-mono font-semibold text-rose-400 mx-1">
                  {countdown}
                </strong>{' '}
                ثانية
              </span>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-4 pt-2">
              <button
                onClick={handleFinalTimeout}
                className="py-2.5 px-4 rounded-lg border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <LogOut className="w-4 h-4" />
                <span>تسجيل الخروج الآن</span>
              </button>

              <button
                onClick={handleExtendSession}
                className="py-2.5 px-4 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold text-xs shadow-lg shadow-cyan-600/30 transition-all cursor-pointer flex items-center justify-center gap-1.5 border border-cyan-400/30"
              >
                <RefreshCw className="w-4 h-4" />
                <span>أنا متواجد (تمديد الجلسة)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
