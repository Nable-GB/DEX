'use client';

import React, { useState } from 'react';
import { useFundingRate, useMarkets, useTickerStream } from '@orderly.network/hooks';
import { Star, ChevronDown, LayoutGrid, Clock, Zap, TrendingUp, TrendingDown } from 'lucide-react';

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
    symbol: 'PERP_ETH_USDC',
    displaySymbol: 'ETH-PERP',
    base: 'ETH',
    quote: 'USDC',
    price: 1895.86,
    change24h: 0.16,
    high24h: 1920.0,
    low24h: 1884.0,
    volume24h: 24020000,
    maxLeverage: 100,
  },
  {
    symbol: 'PERP_BTC_USDC',
    displaySymbol: 'BTC-PERP',
    base: 'BTC',
    quote: 'USDC',
    price: 64131.0,
    change24h: 1.38,
    high24h: 65400.0,
    low24h: 63250.0,
    volume24h: 89700000,
    maxLeverage: 100,
  },
  {
    symbol: 'PERP_SOL_USDC',
    displaySymbol: 'SOL-PERP',
    base: 'SOL',
    quote: 'USDC',
    price: 75.862,
    change24h: 0.77,
    high24h: 78.5,
    low24h: 74.2,
    volume24h: 1740000,
    maxLeverage: 100,
  },
  {
    symbol: 'PERP_HBAR_USDC',
    displaySymbol: 'HBAR-PERP',
    base: 'HBAR',
    quote: 'USDC',
    price: 0.06555,
    change24h: -0.75,
    high24h: 0.068,
    low24h: 0.064,
    volume24h: 774430,
    maxLeverage: 10,
  },
  {
    symbol: 'PERP_ZEC_USDC',
    displaySymbol: 'ZEC-PERP',
    base: 'ZEC',
    quote: 'USDC',
    price: 506.37,
    change24h: -1.06,
    high24h: 518.0,
    low24h: 498.0,
    volume24h: 756980,
    maxLeverage: 20,
  },
  {
    symbol: 'PERP_LINK_USDC',
    displaySymbol: 'LINK-PERP',
    base: 'LINK',
    quote: 'USDC',
    price: 9.427,
    change24h: -0.86,
    high24h: 9.8,
    low24h: 9.2,
    volume24h: 731700,
    maxLeverage: 20,
  },
  {
    symbol: 'PERP_SUI_USDC',
    displaySymbol: 'SUI-PERP',
    base: 'SUI',
    quote: 'USDC',
    price: 0.647,
    change24h: 2.39,
    high24h: 0.68,
    low24h: 0.61,
    volume24h: 482910,
    maxLeverage: 50,
  },
];

interface MarketHeaderProps {
  selectedMarket: MarketInfo;
  onSelectMarket: (market: MarketInfo) => void;
  markets?: MarketInfo[];
}

export function MarketHeader({ selectedMarket, onSelectMarket, markets = DEFAULT_MARKETS }: MarketHeaderProps) {
  const ticker = useTickerStream(selectedMarket.symbol);
  const funding = useFundingRate(selectedMarket.symbol);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isFavorite, setIsFavorite] = useState(true);

  const livePrice = ticker?.mark_price ?? ticker?.['24h_close'] ?? selectedMarket.price;
  const liveChange = ticker?.change !== undefined ? ticker.change * 100 : selectedMarket.change24h;
  const isPositive = liveChange >= 0;

  const formattedPrice = Number(livePrice).toLocaleString(undefined, {
    minimumFractionDigits: livePrice < 10 ? 4 : 2,
    maximumFractionDigits: livePrice < 10 ? 4 : 2,
  });

  const markPrice = Number((livePrice * 0.9999).toFixed(2));
  const indexPrice = Number((livePrice * 0.9997).toFixed(2));
  const formattedFunding = funding?.est_funding_rate
    ? `${(parseFloat(funding.est_funding_rate) * 100).toFixed(4)}%`
    : '0.0100%';

  return (
    <div className="pro-market-ticker-header">
      {/* Left: Star + Pair Dropdown Selector */}
      <div className="ticker-left-selector">
        <button
          type="button"
          onClick={() => setIsFavorite(!isFavorite)}
          className="star-fav-btn"
          title="Toggle favorite"
        >
          <Star size={14} fill={isFavorite ? '#f0b90b' : 'none'} color={isFavorite ? '#f0b90b' : '#64748b'} />
        </button>

        <div className="pair-dropdown-wrapper">
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="pair-dropdown-trigger"
          >
            <span className="pair-name">{selectedMarket.displaySymbol}</span>
            <ChevronDown size={14} className="chevron-icon" />
          </button>

          {isDropdownOpen && (
            <div className="pair-dropdown-popup">
              {markets.map((m) => (
                <div
                  key={m.symbol}
                  onClick={() => {
                    onSelectMarket(m);
                    setIsDropdownOpen(false);
                  }}
                  className={`pair-dropdown-row ${m.symbol === selectedMarket.symbol ? 'active' : ''}`}
                >
                  <span className="row-symbol">{m.displaySymbol}</span>
                  <span className="row-price">${m.price.toLocaleString()}</span>
                  <span className={`row-chg ${m.change24h >= 0 ? 'text-green' : 'text-red'}`}>
                    {m.change24h >= 0 ? '+' : ''}{m.change24h.toFixed(2)}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Big Live Price */}
        <div className="ticker-big-price-box">
          <span className="ticker-big-price">${formattedPrice}</span>
        </div>
      </div>

      {/* Center/Right: Detailed Institutional Stats */}
      <div className="ticker-stats-stream">
        {/* 24h Change */}
        <div className="pro-stat-item">
          <span className="stat-label">24h change</span>
          <span className={`stat-value font-mono ${isPositive ? 'text-green' : 'text-red'}`}>
            {isPositive ? '+' : ''}{(livePrice * (liveChange / 100)).toFixed(2)} / {isPositive ? '+' : ''}{liveChange.toFixed(2)}%
          </span>
        </div>

        {/* Mark Price */}
        <div className="pro-stat-item">
          <span className="stat-label">Mark</span>
          <span className="stat-value font-mono">{markPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
        </div>

        {/* Index Price */}
        <div className="pro-stat-item">
          <span className="stat-label">Index</span>
          <span className="stat-value font-mono">{indexPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
        </div>

        {/* 24h Volume */}
        <div className="pro-stat-item">
          <span className="stat-label">24h volume</span>
          <span className="stat-value font-mono">{(selectedMarket.volume24h / 1e6).toFixed(2)}M</span>
        </div>

        {/* Predicted Funding Rate */}
        <div className="pro-stat-item">
          <span className="stat-label">Pred. funding rate</span>
          <span className="stat-value font-mono text-yellow">
            {formattedFunding} <small className="text-muted">in {funding?.countDown || '05:54:24'}</small>
          </span>
        </div>

        {/* Open Interest */}
        <div className="pro-stat-item">
          <span className="stat-label">Open interest</span>
          <span className="stat-value font-mono">31.13M USDC</span>
        </div>
      </div>

      {/* Right: Layout Switcher */}
      <div className="ticker-right-tools">
        <button className="layout-tool-btn" title="Customize Terminal Layout">
          <LayoutGrid size={14} />
          <span>Layout</span>
        </button>
      </div>
    </div>
  );
}
