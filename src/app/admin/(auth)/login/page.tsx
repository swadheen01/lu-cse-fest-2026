'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Lock, LogIn, Mail, AlertCircle, Info } from 'lucide-react';
import { DEMO_ADMIN, loginAdmin, useAdminSession } from '@/lib/adminAuth';

const inputCls =
  'w-full pl-10 pr-4 py-3 rounded-xl bg-[#0D0F1A] border border-slate-700 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-[#F5A623] focus:ring-2 focus:ring-[#F5A623]/20 transition';

export default function AdminLoginPage() {
  const router = useRouter();
  const session = useAdminSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (session && session !== 'loading') router.replace('/admin');
  }, [session, router]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await loginAdmin(email, password);
    setLoading(false);
    if (res.ok) router.replace('/admin');
    else setError(res.error);
  };

  return (
    <div className="rounded-3xl p-7 sm:p-8 bg-[#111827] border border-slate-800 shadow-[0_25px_60px_rgba(0,0,0,0.55)] relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#F5A623] via-[#E8431A] to-[#38BDF8]" />

      <h1 className="text-2xl sm:text-3xl font-black text-white font-display">Admin Sign In</h1>
      <p className="text-sm text-slate-400 mt-1 mb-6">Manage registrations, payments and check-ins.</p>

      {error && (
        <div role="alert" className="mb-4 flex items-start gap-2 p-3 rounded-xl border border-[#E8431A]/40 bg-[#E8431A]/10 text-xs text-[#FCA5A5]">
          <AlertCircle size={15} className="shrink-0 mt-0.5" /> {error}
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
            Email
          </label>
          <div className="relative">
            <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@lucsefest.com" className={inputCls} />
          </div>
        </div>

        <div>
          <label htmlFor="password" className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
            Password
          </label>
          <div className="relative">
            <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              id="password"
              type={showPw ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className={`${inputCls} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowPw((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#F5A623]"
              aria-label={showPw ? 'Hide password' : 'Show password'}
            >
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold font-mono text-sm uppercase tracking-wider transition-all shadow-[0_0_25px_rgba(245,166,35,0.35)] hover:shadow-[0_0_40px_rgba(245,166,35,0.6)] hover:scale-[1.01] disabled:opacity-60 disabled:hover:scale-100"
          style={{ background: 'linear-gradient(135deg, #F5A623 0%, #E8431A 100%)', color: '#0D0F1A' }}
        >
          <LogIn size={16} /> {loading ? 'Signing in…' : 'Sign In'}
        </button>
      </form>

      <div className="mt-5 p-3 rounded-xl border border-[#38BDF8]/25 bg-[#38BDF8]/5 text-[11px] text-slate-400 font-mono leading-relaxed">
        <span className="flex items-center gap-1.5 text-[#38BDF8] font-bold mb-1">
          <Info size={12} /> Demo mode (backend pending)
        </span>
        {DEMO_ADMIN.email} · {DEMO_ADMIN.password}
        <button
          type="button"
          onClick={() => { setEmail(DEMO_ADMIN.email); setPassword(DEMO_ADMIN.password); }}
          className="ml-2 text-[#F5A623] hover:underline"
        >
          Fill
        </button>
      </div>

      <p className="mt-6 text-center text-xs text-slate-400">
        New committee member?{' '}
        <Link href="/admin/register" className="text-[#F5A623] font-semibold hover:underline">
          Create an admin account
        </Link>
      </p>
    </div>
  );
}
