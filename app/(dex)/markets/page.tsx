import { Suspense } from 'react';
import { MarketsPage } from '@/components/dex-pages/markets-page';

export default function Page() {
  return <Suspense fallback={<div className="dex-route-loading">Loading markets…</div>}><MarketsPage /></Suspense>;
}
