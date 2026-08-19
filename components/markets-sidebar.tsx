'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Search, Star, ArrowUpDown, ChevronRight, ChevronLeft, Sparkles, Filter, X, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { CryptoIcon } from './crypto-icons';
import { MarketInfo, MarketCategory } from './market-header';
import { sounds } from '@/lib/sound-effects';

interface MarketsSidebarProps {
  markets: MarketInfo[];
  selectedMarket: MarketInfo;
  onSelectMarket: (market: MarketInfo) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

type SortField = 'base' | 'volume24h' | 'price' | 'change24h';
type SortOrder = 'asc' | 'desc';

export function MarketsSidebar({
  markets,
  selectedMarket,
  onSelectMarket,
  isCollapsed = false,
  onToggleCollapse,
}: MarketsSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<MarketCategory | 'Favorites'>('All');
  const [favorites, setFavorites] = useState<string[]>(['PERP_BTC_USDC', 'PERP_ETH_USDC', 'PERP_SOL_USDC']);
  const [sortField, setSortField] = useState<SortField>('volume24h');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  // Load favorites from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('verichain_market_favorites');
        if (saved) {
          setFavorites(JSON.parse(saved));
        }
      } catch {
        // Fallback
      }
    }
  }, []);

  const toggleFavorite = (e: React.MouseEvent, symbol: string) => {
    e.stopPropagation();
    sounds.playClick();
    setFavorites((prev) => {
      const next = prev.includes(symbol) ? prev.filter((s) => s !== symbol) : [...prev, symbol];
      if (typeof window !== 'undefined') {
        localStorage.setItem('verichain_market_favorites', JSON.stringify(next));
      }
      return next;
    });
  };

  const handleSort = (field: SortField) => {
    sounds.playClick();
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  // Filter and sort markets
  const processedMarkets = useMemo(() => {
    return markets
      .filter((m) => {
        const matchesCategory =
          activeCategory === 'All'
            ? true
            : activeCategory === 'Favorites'
            ? favorites.includes(m.symbol)
            : m.category === activeCategory;

        const matchesQuery =
          m.base.toLowerCase().includes(searchQuery.toLowerCase()) ||
          m.displaySymbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
          m.category.toLowerCase().includes(searchQuery.toLowerCase());

        return matchesCategory && matchesQuery;
      })
      .sort((a, b) => {
        let valA = a[sortField];
        let valB = b[sortField];

        if (typeof valA === 'string') {
          return sortOrder === 'asc'
            ? (valA as string).localeCompare(valB as string)
            : (valB as string).localeCompare(valA as string);
        }

        return sortOrder === 'asc'
          ? (valA as number) - (valB as number)
          : (valB as number) - (valA as number);
      });
  }, [markets, activeCategory, favorites, searchQuery, sortField, sortOrder]);

  const categories: (MarketCategory | 'Favorites')[] = ['Favorites', 'All', 'L1', 'Layer2', 'Meme', 'AI', 'DeFi'];

  if (isCollapsed) {
    return (
      <aside className="cb-markets-sidebar collapsed" aria-label="Markets Sidebar">
        <button
          onClick={() => {
            sounds.playClick();
            onToggleCollapse?.();
          }}
          className="cb-sidebar-toggle-btn expand"
          title="Expand Markets Panel"
        >
          <PanelLeftOpen size={16} />
          <span className="vertical-text">MARKETS</span>
        </button>
      </aside>
    );
  }

  return (
    <aside className="cb-markets-sidebar" aria-label="Markets Sidebar">
      {/* Header Bar */}
      <div className="cb-side-header">
        <div className="cb-side-title-group">
          <h2 className="cb-side-title">Markets</h2>
          <span className="cb-side-count font-mono">{processedMarkets.length}</span>
        </div>
        {onToggleCollapse && (
          <button
            onClick={() => {
              sounds.playClick();
              onToggleCollapse();
            }}
            className="cb-side-collapse-btn"
            title="Collapse Sidebar"
          >
            <PanelLeftClose size={15} />
          </button>
        )}
      </div>

      {/* Search Bar */}
      <div className="cb-side-search-box">
        <Search size={14} className="cb-search-icon" />
        <input
          type="text"
          placeholder="Search market"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="cb-side-search-input"
        />
        {searchQuery && (
          <button
            onClick={() => {
              sounds.playClick();
              setSearchQuery('');
            }}
            className="cb-search-clear-btn"
          >
            <X size={12} />
          </button>
        )}
      </div>

      {/* Category Tabs */}
      <div className="cb-side-cats-row">
        {categories.map((cat) => {
          const isFav = cat === 'Favorites';
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => {
                sounds.playClick();
                setActiveCategory(cat);
              }}
              className={`cb-side-cat-pill ${isActive ? 'active' : ''} ${isFav ? 'fav-pill' : ''}`}
            >
              {isFav ? <Star size={11} className={isActive ? 'text-yellow fill-yellow' : ''} /> : cat === 'Layer2' ? 'L2' : cat === 'AI' ? 'AI' : cat}
            </button>
          );
        })}
      </div>

      {/* Table Column Headers */}
      <div className="cb-side-table-head">
        <div
          className="cb-head-col left cursor-pointer"
          onClick={() => handleSort('base')}
          title="Sort by Market"
        >
          <span>Market / Vol</span>
          <ArrowUpDown size={10} className="sort-icon" />
        </div>
        <div
          className="cb-head-col right cursor-pointer"
          onClick={() => handleSort('price')}
          title="Sort by Price"
        >
          <span>Price / Change</span>
          <ArrowUpDown size={10} className="sort-icon" />
        </div>
      </div>

      {/* Markets List */}
      <div className="cb-side-markets-list">
        {processedMarkets.length === 0 ? (
          <div className="cb-side-empty">
            <p>No markets found</p>
            {activeCategory === 'Favorites' && (
              <span className="empty-sub">Click the star icon to add favorites</span>
            )}
          </div>
        ) : (
          processedMarkets.map((m) => {
            const isSelected = m.symbol === selectedMarket.symbol;
            const isFav = favorites.includes(m.symbol);
            const isPositive = m.change24h >= 0;

            return (
              <div
                key={m.symbol}
                onClick={() => {
                  sounds.playTab();
                  onSelectMarket(m);
                }}
                className={`cb-side-market-row ${isSelected ? 'active' : ''}`}
              >
                {/* Left Side: Favorite Star + Logo + Symbol + Leverage Badge + Volume */}
                <div className="cb-row-left">
                  <button
                    onClick={(e) => toggleFavorite(e, m.symbol)}
                    className="cb-fav-btn"
                    title={isFav ? 'Remove from favorites' : 'Add to favorites'}
                  >
                    <Star
                      size={12}
                      className={isFav ? 'star-icon active' : 'star-icon'}
                    />
                  </button>

                  <CryptoIcon symbol={m.base} size={20} />

                  <div className="cb-row-meta">
                    <div className="cb-meta-top">
                      <span className="cb-meta-symbol">{m.base}</span>
                      <span className="cb-meta-lev-pill">{m.maxLeverage}x</span>
                    </div>
                    <span className="cb-meta-vol font-mono">
                      {m.volume24h >= 1e6
                        ? `${(m.volume24h / 1e6).toFixed(2)}M`
                        : `${(m.volume24h / 1e3).toFixed(1)}K`}
                    </span>
                  </div>
                </div>

                {/* Right Side: Price + 24h Change % */}
                <div className="cb-row-right">
                  <span className="cb-row-price font-mono">
                    {m.price < 0.001
                      ? m.price.toFixed(7)
                      : m.price < 1
                      ? m.price.toFixed(5)
                      : m.price.toLocaleString(undefined, {
                          minimumFractionDigits: m.price < 10 ? 4 : 2,
                          maximumFractionDigits: m.price < 10 ? 4 : 2,
                        })}
                  </span>
                  <span className={`cb-row-chg font-mono ${isPositive ? 'positive' : 'negative'}`}>
                    {isPositive ? '+' : ''}
                    {m.change24h.toFixed(2)}%
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
