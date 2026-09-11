import { TradingWorkspace } from '@/components/trading-workspace';

interface TradePageProps {
  params: Promise<{ symbol: string }>;
}

export default async function TradePage({ params }: TradePageProps) {
  const { symbol } = await params;
  return <TradingWorkspace initialSymbol={decodeURIComponent(symbol).toUpperCase()} />;
}
