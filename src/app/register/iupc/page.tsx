'use client';

import dynamic from 'next/dynamic';

// 6-step IUPC pre-registration. Client-only so the saved draft (localStorage)
// loads without a hydration mismatch.
const IupcPreRegForm = dynamic(() => import('@/components/iupc/IupcPreRegForm'), {
  ssr: false,
  loading: () => <div className="min-h-screen pt-40 text-center text-sm font-mono text-slate-500">Loading form…</div>,
});

export default function IupcPreRegistrationPage() {
  return <IupcPreRegForm />;
}
