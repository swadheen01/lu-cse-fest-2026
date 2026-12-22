import type { Metadata } from 'next';
import Link from '@/components/AppLink';
import Image from 'next/image';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Admin Access | LU CSE FEST 2027',
  robots: { index: false, follow: false },
};

export default function AdminAuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 py-12 overflow-hidden hero-gradient grid-pattern">
      <div
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full opacity-25 blur-[150px]"
        style={{ background: 'radial-gradient(circle, #F5A623 0%, #1E4BAE 60%, transparent 100%)' }}
      />

      <Link
        href="/"
        className="absolute top-5 left-5 inline-flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-[#F5A623] transition-colors"
      >
        <ArrowLeft size={14} /> Back to website
      </Link>

      <div className="relative z-10 w-full max-w-md">
        <div className="flex flex-col items-center mb-6">
          <div className="relative w-28 h-[72px] mb-3">
            <Image src="/logo-dark.png" alt="LU CSE FEST" fill className="logo-dark-theme object-contain" priority sizes="112px" />
            <Image src="/logo-light.png" alt="LU CSE FEST" fill className="logo-light-theme object-contain" priority sizes="112px" />
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#F5A623]/35 bg-[#161D2E]/80 text-[#F5A623] text-[11px] font-mono font-bold uppercase tracking-wider">
            <ShieldCheck size={12} /> Executive Admin Console
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}
