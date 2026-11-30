'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, Eye, EyeOff, KeyRound, Lock, Mail, User, UserPlus } from 'lucide-react';
import { registerAdmin, useAdminSession, ROLE_LABELS, type AdminRole } from '@/lib/adminAuth';

const inputCls =
  'w-full pl-10 pr-4 py-3 rounded-xl bg-[#0D0F1A] border border-slate-700 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-[#F5A623] focus:ring-2 focus:ring-[#F5A623]/20 transition';
const labelCls = 'block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2';

const COMMITTEES = ['Executive Committee', 'IUPC Operations', 'Finance & Payments', 'Registration Desk', 'E-Sports', 'Media', 'Logistics'];

function passwordStrength(pw: string) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score; // 0–4
}

export default function AdminRegisterPage() {
  const router = useRouter();
  const session = useAdminSession();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirm: '',
    role: 'executive' as AdminRole,
    committee: COMMITTEES[0],
    inviteCode: '',
  });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (session && session !== 'loading') router.replace('/admin');
  }, [session, router]);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));
  const strength = passwordStrength(form.password);
  const strengthColors = ['#E8431A', '#E8431A', '#F5A623', '#38BDF8', '#10B981'];

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (form.password !== form.confirm) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    const res = await registerAdmin({
      name: form.name,
      email: form.email,
      password: form.password,
      role: form.role,
      committee: form.committee,
      inviteCode: form.inviteCode,
    });
    setLoading(false);
    if (res.ok) router.replace('/admin');
    else setError(res.error);
  };

  return (
    <div className="rounded-3xl p-7 sm:p-8 bg-[#111827] border border-slate-800 shadow-[0_25px_60px_rgba(0,0,0,0.55)] relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#38BDF8] via-[#F5A623] to-[#E8431A]" />

      <h1 className="text-2xl sm:text-3xl font-black text-white font-display">Create Admin Account</h1>
      <p className="text-sm text-slate-400 mt-1 mb-6">For LU CSE FEST organising committee members only.</p>

      {error && (
        <div role="alert" className="mb-4 flex items-start gap-2 p-3 rounded-xl border border-[#E8431A]/40 bg-[#E8431A]/10 text-xs text-[#FCA5A5]">
          <AlertCircle size={15} className="shrink-0 mt-0.5" /> {error}
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className={labelCls}>Full Name</label>
          <div className="relative">
            <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input id="name" required value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Md. Rafiqul Islam" className={inputCls} />
          </div>
        </div>

        <div>
          <label htmlFor="email" className={labelCls}>Email</label>
          <div className="relative">
            <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input id="email" type="email" required autoComplete="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@lucsefest.com" className={inputCls} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="role" className={labelCls}>Role</label>
            <select id="role" value={form.role} onChange={(e) => set('role', e.target.value as AdminRole)} className="w-full px-3.5 py-3 rounded-xl bg-[#0D0F1A] border border-slate-700 text-white text-sm focus:outline-none focus:border-[#F5A623]">
              {(Object.keys(ROLE_LABELS) as AdminRole[]).map((r) => (
                <option key={r} value={r}>{ROLE_LABELS[r]}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="committee" className={labelCls}>Committee</label>
            <select id="committee" value={form.committee} onChange={(e) => set('committee', e.target.value)} className="w-full px-3.5 py-3 rounded-xl bg-[#0D0F1A] border border-slate-700 text-white text-sm focus:outline-none focus:border-[#F5A623]">
              {COMMITTEES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="password" className={labelCls}>Password</label>
          <div className="relative">
            <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              id="password"
              type={showPw ? 'text' : 'password'}
              required
              minLength={8}
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => set('password', e.target.value)}
              placeholder="Min. 8 characters"
              className={`${inputCls} pr-11`}
            />
            <button type="button" onClick={() => setShowPw((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#F5A623]" aria-label={showPw ? 'Hide password' : 'Show password'}>
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {form.password && (
            <div className="mt-2 flex gap-1" aria-label={`Password strength ${strength} of 4`}>
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className="h-1 flex-1 rounded-full transition-colors" style={{ background: i < strength ? strengthColors[strength] : '#1E293B' }} />
              ))}
            </div>
          )}
        </div>

        <div>
          <label htmlFor="confirm" className={labelCls}>Confirm Password</label>
          <div className="relative">
            <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input id="confirm" type={showPw ? 'text' : 'password'} required autoComplete="new-password" value={form.confirm} onChange={(e) => set('confirm', e.target.value)} placeholder="Re-enter password" className={inputCls} />
          </div>
        </div>

        <div>
          <label htmlFor="invite" className={labelCls}>Committee Invite Code</label>
          <div className="relative">
            <KeyRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input id="invite" required value={form.inviteCode} onChange={(e) => set('inviteCode', e.target.value)} placeholder="Provided by the Executive Committee" className={`${inputCls} font-mono uppercase`} />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold font-mono text-sm uppercase tracking-wider transition-all shadow-[0_0_25px_rgba(245,166,35,0.35)] hover:shadow-[0_0_40px_rgba(245,166,35,0.6)] hover:scale-[1.01] disabled:opacity-60 disabled:hover:scale-100"
          style={{ background: 'linear-gradient(135deg, #F5A623 0%, #E8431A 100%)', color: '#0D0F1A' }}
        >
          <UserPlus size={16} /> {loading ? 'Creating account…' : 'Create Account'}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-slate-400">
        Already have an account?{' '}
        <Link href="/admin/login" className="text-[#F5A623] font-semibold hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
