import { Suspense } from 'react';
import { PortfolioPage } from '@/components/dex-pages/portfolio-page';

export default function Page() {
  return <Suspense fallback={<div className="dex-route-loading">Loading portfolio…</div>}><PortfolioPage /></Suspense>;
}
