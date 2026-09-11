import { Suspense } from 'react';
import { RewardsPage } from '@/components/dex-pages/rewards-page';

export default function Page() {
  return <Suspense fallback={<div className="dex-route-loading">Loading rewards…</div>}><RewardsPage /></Suspense>;
}
