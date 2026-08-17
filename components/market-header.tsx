'use client';

import React from 'react';
import { useFundingRate, useMarkets, useTickerStream } from '@orderly.network/hooks';
import { Clock, TrendingUp, TrendingDown, Zap, Activity } from 'lucide-react';

export interface MarketInfo {
  symbol: string;
  displaySymbol: string;
  base: string;
  quote: string;
  price: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  maxLeverage: number;
}

export const DEFAULT_MARKETS: MarketInfo[] = [
  {
    symbol: 'PERP_BTC_USDC',
    displaySymbol: 'BTC/USDC',
    base: 'BTC',
    quote: 'USDC',
    price: 104218.5,
    change24h: 2.84,
    high24h: 105400.0,
    low24h: 101250.0,
    volume24h: 48291040,
    maxLeverage: 50,
  },
  {
    symbol: 'PERP_ETH_USDC',
    displaySymbol: 'ETH/USDC',
    base: 'ETH',
    quote: 'USDC',
    price: 3271.4,
    change24h: 1.76,
    high24h: 3315.0,
    low24h: 3200.0,
    volume24h: 29104800,
    maxLeverage: 50,
  },
  {
    symbol: 'PERP_SOL_USDC',
    displaySymbol: 'SOL/USDC',
    base: 'SOL',
    quote: 'USDC',
    price: 189.62,
    change24h: 3.21,
    high24h: 194.5,
    low24h: 182.3,
    volume24h: 15403200,
    maxLeverage: 20,
  },
];

interface MarketHeaderProps {
  selectedMarket: MarketInfo;
  onSelectMarket: (market: MarketInfo) => void;
}

function TokenIcon({ symbol }: { symbol: string }) {
  if (symbol.includes('BTC')) {
    return (
      <div className="token-icon btc">
        <span>₿</span>
      </div>
    );
  }
  if (symbol.includes('ETH')) {
    return (
      <div className="token-icon eth">
        <span>Ξ</span>
      </div>
    );
  }
  if (symbol.includes('SOL')) {
    return (
      <div className="token-icon sol">
        <span>◎</span>
      </div>
    );
  }
  return (
    <div className="token-icon default">
      <span>●</span>
    </div>
  );
}

export function MarketHeader({ selectedMarket, onSelectMarket }: MarketHeaderProps) {
  const marketsTuple = useMarkets();
  const marketsData = Array.isArray(marketsTuple) ? marketsTuple[0] : marketsTuple;
  const ticker = useTickerStream(selectedMarket.symbol);
  const funding = useFundingRate(selectedMarket.symbol);

  // Map API markets if available, otherwise use defaults
  const activeMarkets: MarketInfo[] = React.useMemo(() => {
    if (marketsData && marketsData.length > 0) {
      return marketsData.slice(0, 8).map((m: any) => {
        const symbol = m.symbol || 'PERP_BTC_USDC';
        const parts = symbol.replace('PERP_', '').split('_');
        const base = parts[0] || 'BTC';
        const quote = parts[1] || 'USDC';
        return {
          symbol,
          displaySymbol: `${base}/${quote}`,
          base,
          quote,
          price: m.mark_price || m['24h_close'] || 0,
          change24h: m.change ? m.change * 100 : 0,
          high24h: m['24h_high'] || 0,
          low24h: m['24h_low'] || 0,
          volume24h: m['24h_amount'] || m['24h_volume'] || 0,
          maxLeverage: m.leverage || 20,
        };
      });
    }
    return DEFAULT_MARKETS;
  }, [marketsData]);

  // Use live stream ticker if available for current selected market
  const livePrice = ticker?.mark_price ?? ticker?.['24h_close'] ?? selectedMarket.price;
  const liveChange = ticker?.change !== undefined ? ticker.change * 100 : selectedMarket.change24h;
  const isPositive = liveChange >= 0;

  const formattedPrice = Number(livePrice).toLocaleString(undefined, {
    minimumFractionDigits: livePrice < 10 ? 4 : 2,
    maximumFractionDigits: livePrice < 10 ? 4 : 2,
  });

  const formattedFunding = funding?.est_funding_rate
    ? `${(parseFloat(funding.est_funding_rate) * 100).toFixed(4)}%`
    : '0.0100%';

  return (
    <div className="market-header-container">
      {/* PancakeSwap Style Market Chips Carousel */}
      <div className="market-ticker-bar" role="tablist">
        {activeMarkets.map((m) => {
          const isSelected = m.displaySymbol === selectedMarket.displaySymbol;
          const isMktPositive = m.change24h >= 0;
          return (
            <button
              key={m.symbol}
              role="tab"
              aria-selected={isSelected}
              aria-label={m.displaySymbol}
              onClick={() => onSelectMarket(m)}
              className={`pancake-market-chip ${isSelected ? 'active' : ''}`}
            >
              <TokenIcon symbol={m.base} />
              <div className="chip-info">
                <div className="chip-top">
                  <span className="chip-symbol">{m.displaySymbol}</span>
                  <span className={`chip-badge ${isMktPositive ? 'positive' : 'negative'}`}>
                    {isMktPositive ? '+' : ''}{m.change24h.toFixed(2)}%
                  </span>
                </div>
                <div className="chip-price">
                  ${m.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Market Detail Banner */}
      <div className="market-detail-bar">
        <div className="detail-primary">
          <TokenIcon symbol={selectedMarket.base} />
          <div className="symbol-meta">
            <div className="symbol-title-row">
              <h1>{selectedMarket.displaySymbol}</h1>
              <span className="pancake-pill-tag">PERP</span>
            </div>
            <div className="price-tag-wrapper">
              <span className="current-mark">${formattedPrice}</span>
              <span className={`pancake-change-pill ${isPositive ? 'positive' : 'negative'}`}>
                {isPositive ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                {isPositive ? '+' : ''}
                {liveChange.toFixed(2)}%
              </span>
            </div>
          </div>
        </div>

        <div className="detail-metrics">
          <div className="pancake-stat-card">
            <span className="metric-lbl">24h High</span>
            <span className="metric-val">
              ${selectedMarket.high24h.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="pancake-stat-card">
            <span className="metric-lbl">24h Low</span>
            <span className="metric-val">
              ${selectedMarket.low24h.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="pancake-stat-card">
            <span className="metric-lbl">24h Volume</span>
            <span className="metric-val">
              ${(selectedMarket.volume24h / 1e6).toFixed(2)}M
            </span>
          </div>
          <div className="pancake-stat-card highlight">
            <span className="metric-lbl">
              <Clock size={12} /> Funding / Next
            </span>
            <span className="metric-val">
              {formattedFunding} <small>{funding?.countDown || '04:12:00'}</small>
            </span>
          </div>
          <div className="pancake-stat-card leverage-card">
            <span className="metric-lbl">
              <Zap size={12} /> Max Exposure
            </span>
            <span className="metric-val leverage-max">{selectedMarket.maxLeverage}×</span>
          </div>
        </div>
      </div>
    </div>
  );
}
