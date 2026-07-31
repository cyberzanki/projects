'use client';

import React, { useEffect, useState } from 'react';
import { toastStore, ToastMessage } from '@/lib/toast';
import { CheckCircle2, AlertTriangle, Info } from 'lucide-react';

export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    return toastStore.subscribe((list) => {
      setToasts(list);
    });
  }, []);

  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-5 left-5 z-[9999] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-lg border text-sm shadow-2xl backdrop-blur-md transition-all duration-200 animate-in fade-in slide-in-from-left-4 ${
            t.type === 'err'
              ? 'bg-[#180E14] border-rose-500/40 text-rose-300'
              : t.type === 'info'
              ? 'bg-[#0E1626] border-blue-500/40 text-blue-300'
              : 'bg-[#0A181C] border-cyan-500/40 text-cyan-300'
          }`}
        >
          {t.type === 'err' ? (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          ) : t.type === 'info' ? (
            <Info className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span className="font-medium">{t.msg}</span>
        </div>
      ))}
    </div>
  );
}
