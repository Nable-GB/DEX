'use client';

import React, { useState, useMemo } from 'react';
import { useFundingRate, useTickerStream } from '@orderly.network/hooks';
import { ChevronDown, Star, Clock, Zap, ArrowUpRight, ArrowDownRight, Search, Command, Filter, Sparkles } from 'lucide-react';
import { CryptoIcon } from './crypto-icons';
import { sounds } from '@/lib/sound-effects';

export type MarketCategory = 'All' | 'L1' | 'Layer2' | 'Meme' | 'AI' | 'DeFi';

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
  category: MarketCategory;
}

export const DEFAULT_MARKETS: MarketInfo[] = [
  // Major Layer 1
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
    category: 'L1',
  },
  {
    symbol: 'PERP_ETH_USDC',
    displaySymbol: 'ETH / USDC',
    base: 'ETH',
    quote: 'USDC',
    price: 1895.86,
    change24h: 0.16,
    high24h: 1920.0,
    low24h: 1884.0,
    volume24h: 44020000,
    maxLeverage: 100,
    category: 'L1',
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
    volume24h: 21740000,
    maxLeverage: 100,
    category: 'L1',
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
    volume24h: 4829100,
    maxLeverage: 50,
    category: 'L1',
  },
  {
    symbol: 'PERP_AVAX_USDC',
    displaySymbol: 'AVAX / USDC',
    base: 'AVAX',
    quote: 'USDC',
    price: 24.80,
    change24h: 3.12,
    high24h: 25.60,
    low24h: 23.90,
    volume24h: 8940000,
    maxLeverage: 50,
    category: 'L1',
  },
  {
    symbol: 'PERP_NEAR_USDC',
    displaySymbol: 'NEAR / USDC',
    base: 'NEAR',
    quote: 'USDC',
    price: 4.92,
    change24h: 1.85,
    high24h: 5.15,
    low24h: 4.78,
    volume24h: 6730000,
    maxLeverage: 50,
    category: 'L1',
  },
  {
    symbol: 'PERP_BNB_USDC',
    displaySymbol: 'BNB / USDC',
    base: 'BNB',
    quote: 'USDC',
    price: 582.40,
    change24h: -0.42,
    high24h: 590.0,
    low24h: 576.0,
    volume24h: 12500000,
    maxLeverage: 50,
    category: 'L1',
  },
  {
    symbol: 'PERP_APT_USDC',
    displaySymbol: 'APT / USDC',
    base: 'APT',
    quote: 'USDC',
    price: 8.45,
    change24h: 4.10,
    high24h: 8.90,
    low24h: 8.10,
    volume24h: 5410000,
    maxLeverage: 50,
    category: 'L1',
  },
  {
    symbol: 'PERP_SEI_USDC',
    displaySymbol: 'SEI / USDC',
    base: 'SEI',
    quote: 'USDC',
    price: 0.385,
    change24h: 5.60,
    high24h: 0.41,
    low24h: 0.36,
    volume24h: 3890000,
    maxLeverage: 50,
    category: 'L1',
  },
  {
    symbol: 'PERP_TON_USDC',
    displaySymbol: 'TON / USDC',
    base: 'TON',
    quote: 'USDC',
    price: 5.24,
    change24h: -1.20,
    high24h: 5.42,
    low24h: 5.15,
    volume24h: 7650000,
    maxLeverage: 50,
    category: 'L1',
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
    maxLeverage: 20,
    category: 'L1',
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
    category: 'L1',
  },

  // Layer 2
  {
    symbol: 'PERP_ARB_USDC',
    displaySymbol: 'ARB / USDC',
    base: 'ARB',
    quote: 'USDC',
    price: 0.582,
    change24h: 2.15,
    high24h: 0.61,
    low24h: 0.56,
    volume24h: 9450000,
    maxLeverage: 50,
    category: 'Layer2',
  },
  {
    symbol: 'PERP_OP_USDC',
    displaySymbol: 'OP / USDC',
    base: 'OP',
    quote: 'USDC',
    price: 1.42,
    change24h: -0.85,
    high24h: 1.48,
    low24h: 1.39,
    volume24h: 4620000,
    maxLeverage: 50,
    category: 'Layer2',
  },

  // Meme Supercycle
  {
    symbol: 'PERP_DOGE_USDC',
    displaySymbol: 'DOGE / USDC',
    base: 'DOGE',
    quote: 'USDC',
    price: 0.1245,
    change24h: -1.15,
    high24h: 0.13,
    low24h: 0.12,
    volume24h: 18500000,
    maxLeverage: 50,
    category: 'Meme',
  },
  {
    symbol: 'PERP_PEPE_USDC',
    displaySymbol: 'PEPE / USDC',
    base: 'PEPE',
    quote: 'USDC',
    price: 0.0000098,
    change24h: 8.42,
    high24h: 0.0000105,
    low24h: 0.0000089,
    volume24h: 34100000,
    maxLeverage: 50,
    category: 'Meme',
  },
  {
    symbol: 'PERP_SHIB_USDC',
    displaySymbol: 'SHIB / USDC',
    base: 'SHIB',
    quote: 'USDC',
    price: 0.0000175,
    change24h: 1.25,
    high24h: 0.0000182,
    low24h: 0.0000171,
    volume24h: 11200000,
    maxLeverage: 50,
    category: 'Meme',
  },
  {
    symbol: 'PERP_WIF_USDC',
    displaySymbol: 'WIF / USDC',
    base: 'WIF',
    quote: 'USDC',
    price: 2.18,
    change24h: 6.90,
    high24h: 2.35,
    low24h: 2.02,
    volume24h: 27800000,
    maxLeverage: 50,
    category: 'Meme',
  },
  {
    symbol: 'PERP_BONK_USDC',
    displaySymbol: 'BONK / USDC',
    base: 'BONK',
    quote: 'USDC',
    price: 0.0000214,
    change24h: 4.30,
    high24h: 0.0000228,
    low24h: 0.0000201,
    volume24h: 8950000,
    maxLeverage: 50,
    category: 'Meme',
  },

  // AI & DePIN
  {
    symbol: 'PERP_RENDER_USDC',
    displaySymbol: 'RENDER / USDC',
    base: 'RENDER',
    quote: 'USDC',
    price: 5.84,
    change24h: 7.20,
    high24h: 6.15,
    low24h: 5.40,
    volume24h: 16800000,
    maxLeverage: 50,
    category: 'AI',
  },
  {
    symbol: 'PERP_FET_USDC',
    displaySymbol: 'FET / USDC',
    base: 'FET',
    quote: 'USDC',
    price: 1.32,
    change24h: 4.85,
    high24h: 1.41,
    low24h: 1.25,
    volume24h: 12400000,
    maxLeverage: 50,
    category: 'AI',
  },
  {
    symbol: 'PERP_TAO_USDC',
    displaySymbol: 'TAO / USDC',
    base: 'TAO',
    quote: 'USDC',
    price: 312.50,
    change24h: 8.90,
    high24h: 328.0,
    low24h: 285.0,
    volume24h: 19500000,
    maxLeverage: 50,
    category: 'AI',
  },
  {
    symbol: 'PERP_WLD_USDC',
    displaySymbol: 'WLD / USDC',
    base: 'WLD',
    quote: 'USDC',
    price: 1.88,
    change24h: 3.40,
    high24h: 1.98,
    low24h: 1.79,
    volume24h: 6420000,
    maxLeverage: 50,
    category: 'AI',
  },

  // DeFi Bluechips
  {
    symbol: 'PERP_LINK_USDC',
    displaySymbol: 'LINK / USDC',
    base: 'LINK',
    quote: 'USDC',
    price: 9.427,
    change24h: -0.86,
    high24h: 9.8,
    low24h: 9.2,
    volume24h: 7317000,
    maxLeverage: 50,
    category: 'DeFi',
  },
  {
    symbol: 'PERP_UNI_USDC',
    displaySymbol: 'UNI / USDC',
    base: 'UNI',
    quote: 'USDC',
    price: 6.94,
    change24h: 1.15,
    high24h: 7.20,
    low24h: 6.80,
    volume24h: 5120000,
    maxLeverage: 50,
    category: 'DeFi',
  },
  {
    symbol: 'PERP_AAVE_USDC',
    displaySymbol: 'AAVE / USDC',
    base: 'AAVE',
    quote: 'USDC',
    price: 148.20,
    change24h: 3.80,
    high24h: 154.0,
    low24h: 142.0,
    volume24h: 14600000,
    maxLeverage: 50,
    category: 'DeFi',
  },
  {
    symbol: 'PERP_INJ_USDC',
    displaySymbol: 'INJ / USDC',
    base: 'INJ',
    quote: 'USDC',
    price: 19.65,
    change24h: 2.75,
    high24h: 20.40,
    low24h: 18.90,
    volume24h: 8400000,
    maxLeverage: 50,
    category: 'DeFi',
  },
  {
    symbol: 'PERP_TIA_USDC',
    displaySymbol: 'TIA / USDC',
    base: 'TIA',
    quote: 'USDC',
    price: 5.45,
    change24h: 4.60,
    high24h: 5.75,
    low24h: 5.15,
    volume24h: 7200000,
    maxLeverage: 50,
    category: 'L1',
  },
  {
    symbol: 'PERP_ENA_USDC',
    displaySymbol: 'ENA / USDC',
    base: 'ENA',
    quote: 'USDC',
    price: 0.312,
    change24h: -1.80,
    high24h: 0.33,
    low24h: 0.30,
    volume24h: 3950000,
    maxLeverage: 50,
    category: 'DeFi',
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
  const [dropdownSearch, setDropdownSearch] = useState('');
  const [dropdownCategory, setDropdownCategory] = useState<MarketCategory>('All');

  const livePrice = ticker?.mark_price ?? ticker?.['24h_close'] ?? selectedMarket.price;
  const liveChange = ticker?.change !== undefined ? ticker.change * 100 : selectedMarket.change24h;
  const isPositive = liveChange >= 0;

  const formattedPrice = Number(livePrice).toLocaleString(undefined, {
    minimumFractionDigits: livePrice < 1 ? 6 : livePrice < 10 ? 4 : 2,
    maximumFractionDigits: livePrice < 1 ? 6 : livePrice < 10 ? 4 : 2,
  });

  const formattedFunding = funding?.est_funding_rate
    ? `${(parseFloat(funding.est_funding_rate) * 100).toFixed(4)}%`
    : '0.0100%';

  // 24h Range Bar Calculation (% position between Low and High)
  const rangeSpan = selectedMarket.high24h - selectedMarket.low24h;
  const rangePercent = rangeSpan > 0
    ? Math.min(100, Math.max(0, ((livePrice - selectedMarket.low24h) / rangeSpan) * 100))
    : 50;

  // Filter dropdown markets
  const filteredMarkets = useMemo(() => {
    return markets.filter((m) => {
      const matchCat = dropdownCategory === 'All' || m.category === dropdownCategory;
      const matchQuery =
        m.base.toLowerCase().includes(dropdownSearch.toLowerCase()) ||
        m.displaySymbol.toLowerCase().includes(dropdownSearch.toLowerCase());
      return matchCat && matchQuery;
    });
  }, [markets, dropdownCategory, dropdownSearch]);

  const categories: MarketCategory[] = ['All', 'L1', 'Layer2', 'Meme', 'AI', 'DeFi'];

  return (
    <div className="cb-market-header">
      {/* Left: Token Logo + Dropdown Selector */}
      <div className="cb-market-selector-box">
        <div
          className="cb-pair-trigger"
          onClick={() => {
            sounds.playClick();
            setIsDropdownOpen(!isDropdownOpen);
          }}
        >
          <CryptoIcon symbol={selectedMarket.base} size={26} />
          <div className="cb-pair-names">
            <div className="cb-symbol-row">
              <span className="cb-base-name">{selectedMarket.base}</span>
              <span className="cb-quote-name">/{selectedMarket.quote}</span>
              <span className="cb-perp-tag">PERP</span>
            </div>
            <span className="cb-sub-network">{selectedMarket.maxLeverage}× Cross · {selectedMarket.category}</span>
          </div>
          <ChevronDown size={14} className="cb-arrow" />
        </div>

        {/* Dropdown Menu with Search & Category Tabs */}
        {isDropdownOpen && (
          <div className="cb-dropdown-panel">
            {/* Search Input */}
            <div className="cb-dropdown-search-box">
              <Search size={13} className="text-muted" />
              <input
                type="text"
                placeholder="Search 30+ markets..."
                value={dropdownSearch}
                onChange={(e) => setDropdownSearch(e.target.value)}
                className="cb-drop-input"
                autoFocus
              />
            </div>

            {/* Category Filter Chips */}
            <div className="cb-drop-cats-row">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    sounds.playClick();
                    setDropdownCategory(cat);
                  }}
                  className={`cb-drop-cat-chip ${dropdownCategory === cat ? 'active' : ''}`}
                >
                  {cat === 'Layer2' ? 'L2' : cat}
                </button>
              ))}
            </div>

            <div className="cb-dropdown-list">
              {filteredMarkets.length === 0 ? (
                <div className="cb-drop-empty">No markets found</div>
              ) : (
                filteredMarkets.map((m) => (
                  <div
                    key={m.symbol}
                    className={`cb-dropdown-item ${m.symbol === selectedMarket.symbol ? 'selected' : ''}`}
                    onClick={() => {
                      sounds.playTab();
                      onSelectMarket(m);
                      setIsDropdownOpen(false);
                      setDropdownSearch('');
                    }}
                  >
                    <div className="cb-item-left">
                      <CryptoIcon symbol={m.base} size={20} />
                      <div className="cb-item-meta">
                        <span className="cb-item-base">{m.base} <span className="cb-item-cat-badge">{m.category}</span></span>
                        <span className="cb-item-vol">Vol ${(m.volume24h / 1e6).toFixed(1)}M</span>
                      </div>
                    </div>
                    <div className="cb-item-right">
                      <span className="cb-item-price">${m.price < 1 ? m.price.toFixed(6) : m.price.toLocaleString()}</span>
                      <span className={`cb-item-chg ${m.change24h >= 0 ? 'text-green' : 'text-red'}`}>
                        {m.change24h >= 0 ? '+' : ''}{m.change24h.toFixed(2)}%
                      </span>
                    </div>
                  </div>
                ))
              )}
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

        {/* 24h High & Low */}
        <div className="cb-stat-pill">
          <span className="cb-stat-k">24h High / Low</span>
          <span className="cb-stat-v font-mono">
            ${selectedMarket.high24h.toLocaleString()} / ${selectedMarket.low24h.toLocaleString()}
          </span>
        </div>

        <div className="cb-stat-divider" />

        {/* 24h Range Bar Indicator */}
        <div className="cb-range-bar-box" title={`24h Low: $${selectedMarket.low24h} | High: $${selectedMarket.high24h}`}>
          <div className="cb-range-labels">
            <span>24h Range</span>
            <span className="cb-range-values">
              ${selectedMarket.low24h.toLocaleString(undefined, { minimumFractionDigits: selectedMarket.low24h < 1 ? 4 : selectedMarket.low24h < 10 ? 3 : 1 })} - ${selectedMarket.high24h.toLocaleString(undefined, { minimumFractionDigits: selectedMarket.high24h < 1 ? 4 : selectedMarket.high24h < 10 ? 3 : 1 })}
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
          <span className="cb-stat-v font-mono">${(selectedMarket.volume24h / 1e6).toFixed(2)}M</span>
        </div>

        <div className="cb-stat-divider" />

        {/* Open Interest */}
        <div className="cb-stat-pill">
          <span className="cb-stat-k">Open Interest</span>
          <span className="cb-stat-v font-mono">${(selectedMarket.volume24h * 0.42 / 1e6).toFixed(2)}M</span>
        </div>

        <div className="cb-stat-divider" />

        {/* Funding Rate & Countdown */}
        <div className="cb-stat-pill highlight">
          <span className="cb-stat-k">Funding (03:42:15)</span>
          <span className="cb-stat-v text-cyan font-mono">{formattedFunding}</span>
        </div>
      </div>

      {/* Right Quick Tokens Carousel + Search ⌘K */}
      <div className="cb-quick-tokens-bar">
        {markets.slice(0, 8).map((m) => (
          <button
            key={m.symbol}
            onClick={() => {
              sounds.playTab();
              onSelectMarket(m);
            }}
            className={`cb-quick-token-chip ${m.symbol === selectedMarket.symbol ? 'active' : ''}`}
          >
            <CryptoIcon symbol={m.base} size={15} />
            <span className="chip-code">{m.base}</span>
            <span className={`chip-chg ${m.change24h >= 0 ? 'text-green' : 'text-red'}`}>
              {m.change24h >= 0 ? '+' : ''}{m.change24h.toFixed(1)}%
            </span>
          </button>
        ))}

        {/* Command Palette Trigger */}
        <button
          onClick={() => {
            sounds.playClick();
            onOpenCommandPalette?.();
          }}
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
