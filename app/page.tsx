'use client';

import dynamic from 'next/dynamic';

const TradingWorkspace = dynamic(
  () => import('@/components/trading-workspace').then((mod) => mod.TradingWorkspace),
  { ssr: false }
);

export default function Page() {
  return <TradingWorkspace />;
}

