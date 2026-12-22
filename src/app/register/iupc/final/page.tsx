'use client';

import dynamic from 'next/dynamic';

// IUPC final registration (Phase 2). Client-only so the saved draft (localStorage)
// loads without a hydration mismatch.
const IupcFinalRegForm = dynamic(() => import('@/components/iupc/IupcFinalRegForm'), {
  ssr: false,
  loading: () => <div className="min-h-screen pt-40 text-center text-sm font-mono text-slate-500">Loading form…</div>,
});

export default function IupcFinalRegistrationPage() {
  return <IupcFinalRegForm />;
}
