'use client';

import React, { useState } from 'react';
import { TrendingUp, Lock, User, ShieldCheck } from 'lucide-react';
import { auth, db } from '@/lib/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { INITIAL_ACCOUNT, INITIAL_POSITIONS, INITIAL_PENDING, INITIAL_HISTORY, INITIAL_PNL_HISTORY } from '@/lib/data';

interface LoginScreenProps {
  onLoginSuccess?: (username: string) => void;
}

export function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      if (isSignUp) {
        const userCred = await createUserWithEmailAndPassword(auth, email, password);
        // Initialize user data in Firestore
        await setDoc(doc(db, 'users', userCred.user.uid), {
          account: INITIAL_ACCOUNT,
          positions: INITIAL_POSITIONS,
          pendingOrders: INITIAL_PENDING,
          history: INITIAL_HISTORY,
          pnlHistory: INITIAL_PNL_HISTORY,
          createdAt: new Date(),
        });
        if (onLoginSuccess) onLoginSuccess(userCred.user.email || '');
      } else {
        const userCred = await signInWithEmailAndPassword(auth, email, password);
        if (onLoginSuccess) onLoginSuccess(userCred.user.email || '');
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/email-already-in-use') {
        setErrorMsg('البريد الإلكتروني مستخدم بالفعل');
      } else if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setErrorMsg('بيانات الدخول غير صحيحة');
      } else if (err.code === 'auth/weak-password') {
        setErrorMsg('كلمة المرور ضعيفة جداً');
      } else if (err.code === 'auth/operation-not-allowed') {
        setErrorMsg('يرجى تفعيل تسجيل الدخول بالبريد الإلكتروني في إعدادات Firebase');
      } else {
        setErrorMsg('حدث خطأ أثناء الاتصال بالخادم');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-[#070A12] flex items-center justify-center p-4 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(59,130,246,0.15),transparent_70%)]">
      <div className="w-full max-w-md p-8 rounded-lg bg-[#0B0F1A] border border-blue-500/30 shadow-2xl space-y-6 relative overflow-hidden">
        {/* Decorative background glow */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Logo */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-blue-400 to-blue-700 flex items-center justify-center mx-auto shadow-xl shadow-blue-500/30">
            <TrendingUp className="w-8 h-8 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-slate-100 tracking-tight">NZ Trading Pro</h2>
            <p className="text-xs text-blue-400 font-mono tracking-widest uppercase mt-0.5">
              ADVANCED TRADING PLATFORM
            </p>
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-400 font-medium mb-1.5">البريد الإلكتروني</label>
            <div className="relative flex items-center">
              <User className="w-4 h-4 text-slate-400 absolute right-3 pointer-events-none" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="trader@example.com"
                className="w-full bg-black/40 border border-white/10 rounded-lg py-3 pr-10 pl-4 text-slate-100 font-medium outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-400 font-medium mb-1.5">كلمة المرور</label>
            <div className="relative flex items-center">
              <Lock className="w-4 h-4 text-slate-400 absolute right-3 pointer-events-none" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-black/40 border border-white/10 rounded-lg py-3 pr-10 pl-4 text-slate-100 font-medium outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all"
                required
              />
            </div>
          </div>

          {errorMsg && (
            <div className="text-center text-xs font-semibold text-rose-400 py-1">{errorMsg}</div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-lg bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-semibold text-sm shadow-xl shadow-blue-500/30 transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? 'جاري التحميل...' : isSignUp ? 'إنشاء حساب جديد' : 'دخول لوحة التحكم'}
          </button>
          
          <div className="text-center mt-4">
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setErrorMsg('');
              }}
              className="text-blue-400 hover:text-blue-300 font-medium cursor-pointer"
            >
              {isSignUp ? 'لدي حساب بالفعل، تسجيل الدخول' : 'ليس لديك حساب؟ إنشاء حساب جديد'}
            </button>
          </div>
        </form>

        {/* Partner Badge Footer */}
        <div className="p-4 rounded-lg bg-blue-500/5 border border-blue-500/20 text-center text-[11px] text-slate-400 space-y-1">
          <div className="font-semibold text-slate-200 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <span>Secure Trading Infrastructure</span>
          </div>
          <div>
            ربط مباشر مع منصات التداول | اتصال آمن
          </div>
        </div>
      </div>
    </div>
  );
}
