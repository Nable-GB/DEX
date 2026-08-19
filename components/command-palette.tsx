'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Search, Command, ArrowRight, Zap, TrendingUp, Layers, CreditCard, Sparkles, X } from 'lucide-react';
import { CryptoIcon } from './crypto-icons';
import { DEFAULT_MARKETS, MarketInfo } from './market-header';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectMarket: (market: MarketInfo) => void;
  onNavigate: (view: 'trade' | 'products' | 'pricing') => void;
  onOpenOnboarding: () => void;
}

export function CommandPalette({
  isOpen,
  onClose,
  onSelectMarket,
  onNavigate,
  onOpenOnboarding,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Handle Global ⌘K / Ctrl+K keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          // Open triggered by parent if wired, or handled here
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Filter items
  const filteredMarkets = DEFAULT_MARKETS.filter(
    (m) =>
      m.base.toLowerCase().includes(query.toLowerCase()) ||
      m.displaySymbol.toLowerCase().includes(query.toLowerCase())
  );

  const navigationActions = [
    { id: 'nav-trade', title: 'Open Trade Workspace', icon: TrendingUp, action: () => onNavigate('trade'), category: 'Navigation' },
    { id: 'nav-products', title: 'View B2B SaaS Products', icon: Sparkles, action: () => onNavigate('products'), category: 'Navigation' },
    { id: 'nav-pricing', title: 'Pricing & Revenue Calculator', icon: CreditCard, action: () => onNavigate('pricing'), category: 'Navigation' },
    { id: 'nav-demo', title: 'Request White-Label Demo & API Key', icon: Zap, action: onOpenOnboarding, category: 'Actions' },
  ].filter((item) => item.title.toLowerCase().includes(query.toLowerCase()));

  const totalItems = filteredMarkets.length + navigationActions.length;

  const handleSelect = (index: number) => {
    if (index < filteredMarkets.length) {
      onSelectMarket(filteredMarkets[index]);
      onClose();
    } else {
      const actionIndex = index - filteredMarkets.length;
      if (navigationActions[actionIndex]) {
        navigationActions[actionIndex].action();
        onClose();
      }
    }
  };

  const handleKeyNavigation = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, totalItems));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + totalItems) % Math.max(1, totalItems));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handleSelect(selectedIndex);
    }
  };

  return (
    <div className="cb-command-backdrop" onClick={onClose}>
      <div
        className="cb-command-dialog"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyNavigation}
      >
        {/* Search Header */}
        <div className="cb-command-input-row">
          <Search size={18} className="cb-command-search-icon" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search markets, pairs, or actions (e.g. BTC, ETH, SaaS, Pricing)..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            className="cb-command-text-input"
          />
          <div className="cb-command-esc-chip" onClick={onClose}>
            ESC
          </div>
        </div>

        {/* Results List */}
        <div className="cb-command-results-list">
          {/* Markets Section */}
          {filteredMarkets.length > 0 && (
            <div className="cb-command-group">
              <div className="cb-command-group-title">Perpetual Markets</div>
              {filteredMarkets.map((m, idx) => {
                const isSelected = selectedIndex === idx;
                return (
                  <div
                    key={m.symbol}
                    onClick={() => {
                      onSelectMarket(m);
                      onClose();
                    }}
                    className={`cb-command-item ${isSelected ? 'active' : ''}`}
                    onMouseEnter={() => setSelectedIndex(idx)}
                  >
                    <div className="cb-cmd-item-left">
                      <CryptoIcon symbol={m.base} size={22} />
                      <div className="cb-cmd-names">
                        <b>{m.base} / USDC</b>
                        <span className="cb-cmd-sub">Perpetual · {m.maxLeverage}x Max</span>
                      </div>
                    </div>
                    <div className="cb-cmd-item-right">
                      <b>${m.price.toLocaleString(undefined, { minimumFractionDigits: m.price < 10 ? 4 : 2 })}</b>
                      <span className={m.change24h >= 0 ? 'text-green' : 'text-red'}>
                        {m.change24h >= 0 ? '+' : ''}{m.change24h.toFixed(2)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Navigation & Actions Section */}
          {navigationActions.length > 0 && (
            <div className="cb-command-group">
              <div className="cb-command-group-title">Actions & Views</div>
              {navigationActions.map((item, idx) => {
                const globalIndex = filteredMarkets.length + idx;
                const isSelected = selectedIndex === globalIndex;
                const Icon = item.icon;
                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      item.action();
                      onClose();
                    }}
                    className={`cb-command-item ${isSelected ? 'active' : ''}`}
                    onMouseEnter={() => setSelectedIndex(globalIndex)}
                  >
                    <div className="cb-cmd-item-left">
                      <div className="cb-cmd-icon-box">
                        <Icon size={16} className="text-cyan" />
                      </div>
                      <span className="cb-cmd-action-title">{item.title}</span>
                    </div>
                    <ArrowRight size={14} className="text-muted" />
                  </div>
                );
              })}
            </div>
          )}

          {totalItems === 0 && (
            <div className="cb-command-empty">
              <span>No results found for &ldquo;{query}&rdquo;</span>
            </div>
          )}
        </div>

        {/* Footer Shortcut Hints */}
        <div className="cb-command-footer">
          <div className="cb-shortcut-hint">
            <kbd>↑</kbd> <kbd>↓</kbd> <span>Navigate</span>
          </div>
          <div className="cb-shortcut-hint">
            <kbd>↵</kbd> <span>Select</span>
          </div>
          <div className="cb-shortcut-hint">
            <kbd>ESC</kbd> <span>Close</span>
          </div>
        </div>
      </div>
    </div>
  );
}
