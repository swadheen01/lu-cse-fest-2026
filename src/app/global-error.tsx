'use client';

import { ErrorScreen } from '@/components/ErrorRecovery';

// Replaces the root layout when it crashes, so it renders its own <html>.
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: '#0D0F1A', color: '#E2E8F0', fontFamily: 'system-ui, sans-serif' }}>
        <ErrorScreen error={error} />
      </body>
    </html>
  );
}
