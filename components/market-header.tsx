'use client';

import { useMemo, useState } from 'react';
import { useFundingRate, useTickerStream } from '@orderly.network/hooks';
import { ArrowDownRight, ArrowUpRight, ChevronDown, Search } from 'lucide-react';
import { CryptoIcon } from './crypto-icons';
import { sounds } from '@/lib/sound-effects';

export type MarketCategory = 'All' | 'Crypto' | 'RWA' | 'New';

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
  openInterest: number;
  maxLeverage: number;
  category: Exclude<MarketCategory, 'All'>;
}

interface MarketHeaderProps {
  selectedMarket: MarketInfo;
  onSelectMarket: (market: MarketInfo) => void;
  onOpenCommandPalette?: () => void;
  markets: MarketInfo[];
}

export function MarketHeader({ selectedMarket, onSelectMarket, onOpenCommandPalette, markets }: MarketHeaderProps) {
  const ticker = useTickerStream(selectedMarket.symbol);
  const funding = useFundingRate(selectedMarket.symbol);
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const livePrice = Number(ticker?.mark_price ?? ticker?.['24h_close'] ?? selectedMarket.price);
  const liveChange = Number(ticker?.change ?? selectedMarket.change24h / 100) * 100;
  const filtered = useMemo(() => markets.filter((market) =>
    `${market.base} ${market.displaySymbol}`.toLowerCase().includes(query.toLowerCase())), [markets, query]);
  const fundingRate = Number(funding?.est_funding_rate ?? 0) * 100;

  return (
    <div className="cb-market-header">
      <div className="cb-market-selector-box">
        <button className="cb-pair-trigger" onClick={() => setIsOpen((value) => !value)}>
          <CryptoIcon symbol={selectedMarket.base} size={26} />
          <div className="cb-pair-names">
            <div className="cb-symbol-row"><span className="cb-base-name">{selectedMarket.base}</span><span className="cb-quote-name">/{selectedMarket.quote}</span><span className="cb-perp-tag">PERP</span></div>
            <span className="cb-sub-network">{selectedMarket.maxLeverage}× max · {selectedMarket.category}</span>
          </div>
          <ChevronDown size={14} />
        </button>
        {isOpen && <div className="cb-dropdown-panel">
          <div className="cb-dropdown-search-box"><Search size={13} /><input className="cb-drop-input" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search live markets" autoFocus /></div>
          <div className="cb-dropdown-list">{filtered.map((market) => <button key={market.symbol} className="cb-dropdown-item" onClick={() => { sounds.playTab(); onSelectMarket(market); setIsOpen(false); }}>
            <div className="cb-item-left"><CryptoIcon symbol={market.base} size={20} /><b>{market.displaySymbol}</b></div>
            <div className="cb-item-right"><span>${market.price.toLocaleString()}</span><span className={market.change24h >= 0 ? 'text-green' : 'text-red'}>{market.change24h.toFixed(2)}%</span></div>
          </button>)}</div>
        </div>}
      </div>
      <div className="cb-header-stats-group">
        <div className="cb-price-cell"><span className="cb-price-val">${livePrice.toLocaleString()}</span><span className={`cb-change-badge ${liveChange >= 0 ? 'positive' : 'negative'}`}>{liveChange >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{liveChange.toFixed(2)}%</span></div>
        <div className="cb-stat-pill"><span className="cb-stat-k">24h High / Low</span><span className="cb-stat-v font-mono">${selectedMarket.high24h.toLocaleString()} / ${selectedMarket.low24h.toLocaleString()}</span></div>
        <div className="cb-stat-pill"><span className="cb-stat-k">24h Volume</span><span className="cb-stat-v font-mono">${selectedMarket.volume24h.toLocaleString()}</span></div>
        <div className="cb-stat-pill"><span className="cb-stat-k">Open Interest</span><span className="cb-stat-v font-mono">${selectedMarket.openInterest.toLocaleString()}</span></div>
        <div className="cb-stat-pill highlight"><span className="cb-stat-k">Est. Funding</span><span className="cb-stat-v text-cyan font-mono">{fundingRate.toFixed(4)}%</span></div>
      </div>
      <button className="cb-search-cmd-btn" onClick={onOpenCommandPalette} title="Search markets (⌘K)" aria-label="Search markets"><Search size={13} /><span className="cmd-key-badge">⌘K</span></button>
    </div>
  );
}
