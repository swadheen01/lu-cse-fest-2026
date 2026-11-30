'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminSession } from '@/lib/adminAuth';

/** Client-side route guard. Replace with server-side `proxy.ts` check once backend auth exists. */
export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const session = useAdminSession();

  useEffect(() => {
    if (session === null) router.replace('/admin/login');
  }, [session, router]);

  if (!session || session === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0D0F1A]">
        <div className="flex items-center gap-3 text-sm font-mono text-slate-400">
          <span className="w-4 h-4 rounded-full border-2 border-[#F5A623] border-t-transparent animate-spin" />
          Verifying admin session…
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
