import { Suspense } from 'react';
import { DexShell } from '@/components/dex-shell';

export default function DexLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="dex-route-loading">Loading Verichain…</div>}>
      <DexShell>{children}</DexShell>
    </Suspense>
  );
}
