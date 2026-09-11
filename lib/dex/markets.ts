import type { MarketsItem } from '@orderly.network/hooks';
import type { MarketInfo } from '@/components/market-header';

function assetFromSymbol(symbol: string) {
  return symbol.replace(/^PERP_/, '').split('_')[0] || symbol;
}

export function toMarketInfo(market: MarketsItem): MarketInfo | null {
  const price = Number(market.mark_price || market['24h_close']);
  if (!market.symbol || !Number.isFinite(price) || price <= 0) return null;
  const base = assetFromSymbol(market.symbol);
  return {
    symbol: market.symbol,
    displaySymbol: market.display_symbol_name || `${base} / USDC`,
    base,
    quote: 'USDC',
    price,
    change24h: Number.isFinite(Number(market.change)) ? Number(market.change) * 100 : 0,
    high24h: Number(market['24h_high']) || price,
    low24h: Number(market['24h_low']) || price,
    volume24h: Number(market['24h_amount'] || market['24h_volume']) || 0,
    openInterest: Number(market.open_interest || market.openInterest) || 0,
    maxLeverage: Number(market.leverage) || 1,
    category: market.isRwa ? 'RWA' : market.isPreTge ? 'New' : 'Crypto',
  };
}

export function toMarketInfos(markets: MarketsItem[]) {
  return markets.map(toMarketInfo).filter((market): market is MarketInfo => market !== null);
}
