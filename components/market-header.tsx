'use client';

import React, { useState } from 'react';
import { useFundingRate, useTickerStream } from '@orderly.network/hooks';
import { ChevronDown, Star, Clock, Zap, ArrowUpRight, ArrowDownRight, Search, Command } from 'lucide-react';
import { CryptoIcon } from './crypto-icons';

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
    displaySymbol: 'ETH / USDC',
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
    displaySymbol: 'BTC / USDC',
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
    displaySymbol: 'SOL / USDC',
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
    symbol: 'PERP_SUI_USDC',
    displaySymbol: 'SUI / USDC',
    base: 'SUI',
    quote: 'USDC',
    price: 0.647,
    change24h: 2.39,
    high24h: 0.68,
    low24h: 0.61,
    volume24h: 482910,
    maxLeverage: 50,
  },
  {
    symbol: 'PERP_LINK_USDC',
    displaySymbol: 'LINK / USDC',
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
    symbol: 'PERP_DOGE_USDC',
    displaySymbol: 'DOGE / USDC',
    base: 'DOGE',
    quote: 'USDC',
    price: 0.1245,
    change24h: -1.15,
    high24h: 0.13,
    low24h: 0.12,
    volume24h: 12500000,
    maxLeverage: 50,
  },
  {
    symbol: 'PERP_HBAR_USDC',
    displaySymbol: 'HBAR / USDC',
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
    displaySymbol: 'ZEC / USDC',
    base: 'ZEC',
    quote: 'USDC',
    price: 506.37,
    change24h: -1.06,
    high24h: 518.0,
    low24h: 498.0,
    volume24h: 756980,
    maxLeverage: 20,
  },
];

interface MarketHeaderProps {
  selectedMarket: MarketInfo;
  onSelectMarket: (market: MarketInfo) => void;
  onOpenCommandPalette?: () => void;
  markets?: MarketInfo[];
}

export function MarketHeader({
  selectedMarket,
  onSelectMarket,
  onOpenCommandPalette,
  markets = DEFAULT_MARKETS,
}: MarketHeaderProps) {
  const ticker = useTickerStream(selectedMarket.symbol);
  const funding = useFundingRate(selectedMarket.symbol);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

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

  // 24h Range Bar Calculation (% position between Low and High)
  const rangeSpan = selectedMarket.high24h - selectedMarket.low24h;
  const rangePercent = rangeSpan > 0
    ? Math.min(100, Math.max(0, ((livePrice - selectedMarket.low24h) / rangeSpan) * 100))
    : 50;

  return (
    <div className="cb-market-header">
      {/* Left: Token Logo + Dropdown Selector */}
      <div className="cb-market-selector-box">
        <div className="cb-pair-trigger" onClick={() => setIsDropdownOpen(!isDropdownOpen)}>
          <CryptoIcon symbol={selectedMarket.base} size={28} />
          <div className="cb-pair-names">
            <div className="cb-symbol-row">
              <span className="cb-base-name">{selectedMarket.base}</span>
              <span className="cb-quote-name">/ USDC</span>
              <span className="cb-perp-tag">PERP</span>
              <ChevronDown size={14} className="cb-arrow" />
            </div>
            <span className="cb-sub-network">Arbitrum Sepolia</span>
          </div>
        </div>

        {/* Dropdown Menu */}
        {isDropdownOpen && (
          <div className="cb-dropdown-panel">
            <div className="cb-dropdown-title">Select Market</div>
            <div className="cb-dropdown-list">
              {markets.map((m) => (
                <div
                  key={m.symbol}
                  onClick={() => {
                    onSelectMarket(m);
                    setIsDropdownOpen(false);
                  }}
                  className={`cb-dropdown-item ${m.symbol === selectedMarket.symbol ? 'active' : ''}`}
                >
                  <div className="cb-item-left">
                    <CryptoIcon symbol={m.base} size={22} />
                    <div className="cb-item-names">
                      <b>{m.base}</b>
                      <span>{m.maxLeverage}x Lev</span>
                    </div>
                  </div>
                  <div className="cb-item-right">
                    <b>${m.price.toLocaleString(undefined, { minimumFractionDigits: m.price < 10 ? 4 : 2 })}</b>
                    <span className={m.change24h >= 0 ? 'text-green' : 'text-red'}>
                      {m.change24h >= 0 ? '+' : ''}{m.change24h.toFixed(2)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Center: Clean Big Price & 24h Stats */}
      <div className="cb-header-stats-group">
        {/* Main Price */}
        <div className="cb-price-cell">
          <span className="cb-price-val">${formattedPrice}</span>
          <span className={`cb-change-badge ${isPositive ? 'positive' : 'negative'}`}>
            {isPositive ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
            {isPositive ? '+' : ''}{liveChange.toFixed(2)}%
          </span>
        </div>

        <div className="cb-stat-divider" />

        {/* 24h Range Bar Indicator */}
        <div className="cb-range-bar-box" title={`24h Low: $${selectedMarket.low24h} | High: $${selectedMarket.high24h}`}>
          <div className="cb-range-labels">
            <span>24h Range</span>
            <span className="cb-range-values">
              ${selectedMarket.low24h.toLocaleString(undefined, { minimumFractionDigits: selectedMarket.low24h < 10 ? 3 : 1 })} - ${selectedMarket.high24h.toLocaleString(undefined, { minimumFractionDigits: selectedMarket.high24h < 10 ? 3 : 1 })}
            </span>
          </div>
          <div className="cb-range-track">
            <div className="cb-range-fill" style={{ width: `${rangePercent}%` }} />
            <div className="cb-range-thumb" style={{ left: `${rangePercent}%` }} />
          </div>
        </div>

        <div className="cb-stat-divider" />

        {/* 24h Volume */}
        <div className="cb-stat-pill">
          <span className="cb-stat-k">24h Volume</span>
          <span className="cb-stat-v">${(selectedMarket.volume24h / 1e6).toFixed(2)}M</span>
        </div>

        {/* Funding Rate */}
        <div className="cb-stat-pill highlight">
          <span className="cb-stat-k">Funding / 8h</span>
          <span className="cb-stat-v text-cyan">{formattedFunding}</span>
        </div>
      </div>

      {/* Right Quick Tokens Carousel + Search ⌘K */}
      <div className="cb-quick-tokens-bar">
        {markets.slice(0, 4).map((m) => (
          <button
            key={m.symbol}
            onClick={() => onSelectMarket(m)}
            className={`cb-quick-token-chip ${m.symbol === selectedMarket.symbol ? 'active' : ''}`}
          >
            <CryptoIcon symbol={m.base} size={16} />
            <span className="chip-code">{m.base}</span>
            <span className={`chip-chg ${m.change24h >= 0 ? 'text-green' : 'text-red'}`}>
              {m.change24h >= 0 ? '+' : ''}{m.change24h.toFixed(1)}%
            </span>
          </button>
        ))}

        {/* Command Palette Trigger */}
        <button
          onClick={onOpenCommandPalette}
          className="cb-search-cmd-btn"
          title="Search markets (⌘K)"
        >
          <Search size={13} />
          <span className="cmd-key-badge">⌘K</span>
        </button>
      </div>
    </div>
  );
}
