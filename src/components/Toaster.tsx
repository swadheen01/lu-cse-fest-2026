'use client';

import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { TOAST_EVENT } from '@/lib/registration';

interface Toast {
  id: number;
  message: string;
  kind: 'error' | 'success';
}

/** Global toast stack — any code can call toast() from src/lib/registration.ts. */
export default function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    const onToast = (e: Event) => {
      const { message, kind } = (e as CustomEvent<{ message: string; kind: Toast['kind'] }>).detail;
      const id = Date.now() + Math.random();
      setToasts((t) => [...t.slice(-2), { id, message, kind }]);
      setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 7000);
    };
    window.addEventListener(TOAST_EVENT, onToast);
    return () => window.removeEventListener(TOAST_EVENT, onToast);
  }, []);

  return (
    <div className="fixed z-[200] left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md space-y-2" style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 1rem)' }} aria-live="assertive">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="alert"
          className={`flex items-start gap-3 p-4 rounded-2xl border backdrop-blur-xl shadow-2xl text-sm ${
            t.kind === 'error' ? 'bg-[#2A0F0A]/95 border-[#E8431A]/50 text-[#FECACA]' : 'bg-[#062A1E]/95 border-[#10B981]/50 text-[#A7F3D0]'
          }`}
        >
          {t.kind === 'error' ? <AlertCircle size={18} className="shrink-0 mt-0.5" /> : <CheckCircle2 size={18} className="shrink-0 mt-0.5" />}
          <span className="flex-1">{t.message}</span>
          <button onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))} aria-label="Dismiss" className="opacity-70 hover:opacity-100">
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
