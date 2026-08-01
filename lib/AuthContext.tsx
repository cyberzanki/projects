"use client";

import { createContext, useContext, useEffect, useState } from 'react';
import { User as SupabaseUser } from '@supabase/supabase-js';
import { supabase } from './supabase';

export type UserWithUid = SupabaseUser & { uid: string };

const DEFAULT_DEMO_USER: UserWithUid = {
  id: 'DEMO-TRADER-VIP',
  uid: 'DEMO-TRADER-VIP',
  email: 'trader@nztradingpro.com',
  app_metadata: { provider: 'email' },
  user_metadata: { name: 'متداول تجريبي VIP' },
  aud: 'authenticated',
  created_at: new Date().toISOString(),
  role: 'authenticated',
  updated_at: new Date().toISOString(),
  phone: '',
  confirmed_at: new Date().toISOString(),
  email_confirmed_at: new Date().toISOString(),
  last_sign_in_at: new Date().toISOString(),
  factors: [],
};

interface AuthContextType {
  user: UserWithUid | null;
  loading: boolean;
  logout: () => void;
  loginAsGuest: () => void;
}

const AuthContext = createContext<AuthContextType>({ 
  user: DEFAULT_DEMO_USER, 
  loading: false,
  logout: () => {},
  loginAsGuest: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserWithUid | null>(DEFAULT_DEMO_USER);
  const [loading, setLoading] = useState(false);

  const logout = () => {
    supabase.auth.signOut().catch(() => {});
    setUser(null);
  };

  const loginAsGuest = () => {
    setUser(DEFAULT_DEMO_USER);
  };

  useEffect(() => {
    // Check for existing real Supabase session asynchronously without blocking UI
    supabase.auth.getSession()
      .then(({ data: { session } }) => {
        if (session?.user) {
          const u = session.user as UserWithUid;
          u.uid = session.user.id;
          setUser(u);
        }
      })
      .catch((err) => {
        console.error('Supabase auth getSession notice:', err);
      });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const u = session.user as UserWithUid;
        u.uid = session.user.id;
        setUser(u);
      } else if (_event === 'SIGNED_OUT') {
        setUser(null);
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, logout, loginAsGuest }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

