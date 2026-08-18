'use client';

import React, { useState, useMemo } from 'react';
import { Search, Star, Sparkles, TrendingUp, TrendingDown } from 'lucide-react';
import { MarketInfo } from './market-header';

interface MarketSidebarProps {
  markets: MarketInfo[];
  selectedMarket: MarketInfo;
  onSelectMarket: (market: MarketInfo) => void;
}

const CATEGORIES = ['All', 'RWA', 'New', 'Layer 1', 'DeFi'] as const;

export function MarketSidebar({ markets, selectedMarket, onSelectMarket }: MarketSidebarProps) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [favoriteSymbols, setFavoriteSymbols] = useState<Set<string>>(new Set(['PERP_BTC_USDC', 'PERP_ETH_USDC', 'PERP_SOL_USDC']));

  const toggleFavorite = (e: React.MouseEvent, symbol: string) => {
    e.stopPropagation();
    setFavoriteSymbols((prev) => {
      const next = new Set(prev);
      if (next.has(symbol)) next.delete(symbol);
      else next.add(symbol);
      return next;
    });
  };

  const filteredMarkets = useMemo(() => {
    return markets.filter((m) => {
      const matchesSearch =
        m.displaySymbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.base.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      if (selectedCategory === 'All') return true;
      if (selectedCategory === 'RWA') return m.base === 'EURUSD' || m.base === 'XAU';
      if (selectedCategory === 'New') return m.base === 'SUI' || m.base === 'DOGE';
      if (selectedCategory === 'Layer 1') return ['BTC', 'ETH', 'SOL', 'ADA', 'SUI'].includes(m.base);
      if (selectedCategory === 'DeFi') return ['UNI', 'AAVE', 'LINK'].includes(m.base);

      return true;
    });
  }, [markets, searchQuery, selectedCategory]);

  return (
    <aside className="pro-market-sidebar">
      <div className="sidebar-header">
        <div className="sidebar-title-row">
          <span className="sidebar-title">Markets</span>
        </div>

        {/* Search Input */}
        <div className="sidebar-search-box">
          <Search size={13} className="search-icon" />
          <input
            type="text"
            placeholder="Search market"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="sidebar-search-input"
          />
        </div>

        {/* Category Pills */}
        <div className="sidebar-category-pills">
          <button
            onClick={() => setSelectedCategory('All')}
            className={`cat-pill ${selectedCategory === 'All' ? 'active' : ''}`}
          >
            <Star size={11} className={favoriteSymbols.size > 0 ? 'text-yellow' : ''} />
            <span>All</span>
          </button>
          {CATEGORIES.slice(1).map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`cat-pill ${selectedCategory === cat ? 'active' : ''}`}
            >
              <span>{cat}</span>
              {cat === 'New' && <span className="cat-new-badge">New</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Table Head */}
      <div className="sidebar-table-head">
        <span className="th-market">Market / Volume</span>
        <span className="th-price">Price / Change</span>
      </div>

      {/* Market Items List */}
      <div className="sidebar-market-list">
        {filteredMarkets.map((m) => {
          const isSelected = m.symbol === selectedMarket.symbol;
          const isFav = favoriteSymbols.has(m.symbol);
          const isPositive = m.change24h >= 0;

          return (
            <div
              key={m.symbol}
              onClick={() => onSelectMarket(m)}
              className={`sidebar-market-row ${isSelected ? 'active' : ''}`}
            >
              {/* Left: Star + Token Info */}
              <div className="row-market-left">
                <button
                  type="button"
                  onClick={(e) => toggleFavorite(e, m.symbol)}
                  className={`fav-star-btn ${isFav ? 'active' : ''}`}
                  title={isFav ? 'Remove favorite' : 'Add favorite'}
                >
                  <Star size={12} fill={isFav ? '#f0b90b' : 'none'} color={isFav ? '#f0b90b' : '#64748b'} />
                </button>

                <div className="token-symbol-group">
                  <div className="token-name-row">
                    <span className="token-base">{m.base}</span>
                    <span className="leverage-chip">{m.maxLeverage}x</span>
                  </div>
                  <span className="volume-subtext">
                    ${(m.volume24h / 1e6).toFixed(2)}M
                  </span>
                </div>
              </div>

              {/* Right: Price & Change */}
              <div className="row-market-right">
                <span className="market-row-price">
                  {m.price.toLocaleString(undefined, {
                    minimumFractionDigits: m.price < 10 ? 4 : 2,
                    maximumFractionDigits: m.price < 10 ? 4 : 2,
                  })}
                </span>
                <span className={`market-row-change ${isPositive ? 'text-green' : 'text-red'}`}>
                  {isPositive ? '+' : ''}{m.change24h.toFixed(2)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
