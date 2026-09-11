'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MarketsType, useMarkets } from '@orderly.network/hooks';
import { BarChart2, BookOpen, Layers, ListTree, Send } from 'lucide-react';
import { MarketHeader, type MarketInfo } from './market-header';
import { MarketsSidebar } from './markets-sidebar';
import { ChartPanel } from './chart-panel';
import { OrderbookPanel } from './orderbook-panel';
import { OrderEntryPanel } from './order-entry-panel';
import { PortfolioPanel } from './portfolio-panel';
import { CommandPalette } from './command-palette';
import { sounds } from '@/lib/sound-effects';
import { toMarketInfos } from '@/lib/dex/markets';

type MobileViewTab = 'markets' | 'chart' | 'book' | 'trade' | 'portfolio';

export function TradingWorkspace({ initialSymbol }: { initialSymbol: string }) {
  const router = useRouter();
  const [rawMarkets] = useMarkets(MarketsType.ALL);
  const markets = useMemo(() => toMarketInfos(rawMarkets), [rawMarkets]);
  const selectedMarket = markets.find((market) => market.symbol === initialSymbol);
  const [selectedPrice, setSelectedPrice] = useState<number | null>(null);
  const [mobileTab, setMobileTab] = useState<MobileViewTab>('chart');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault();
        setIsCommandPaletteOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const selectMarket = (market: MarketInfo) => {
    sounds.playTab();
    setSelectedPrice(null);
    router.push(`/trade/${encodeURIComponent(market.symbol)}`);
    if (window.innerWidth <= 900) setMobileTab('chart');
  };

  if (markets.length === 0) {
    return <main className="dex-state-page"><div className="dex-state-card"><span className="dex-spinner" /><h1>Loading Orderly markets</h1><p>No local catalog is substituted while live market metadata loads.</p></div></main>;
  }

  if (!selectedMarket) {
    return <main className="dex-state-page"><div className="dex-state-card"><h1>Market not found</h1><p>{initialSymbol} is not present in the live Orderly testnet catalog.</p><button onClick={() => router.push(`/trade/${markets[0].symbol}`)}>Open {markets[0].displaySymbol}</button></div></main>;
  }

  const priceSelect = (price: number) => {
    sounds.playClick();
    setSelectedPrice(price);
    if (window.innerWidth <= 900) setMobileTab('trade');
  };

  const tabs: { id: MobileViewTab; label: string; icon: typeof BarChart2 }[] = [
    { id: 'markets', label: 'Markets', icon: ListTree },
    { id: 'chart', label: 'Chart', icon: BarChart2 },
    { id: 'book', label: 'Book', icon: BookOpen },
    { id: 'trade', label: 'Trade', icon: Send },
    { id: 'portfolio', label: 'Positions', icon: Layers },
  ];

  return <main className="cb-trading-main">
    <MarketHeader selectedMarket={selectedMarket} onSelectMarket={selectMarket} onOpenCommandPalette={() => setIsCommandPaletteOpen(true)} markets={markets} />
    <div className="cb-mobile-tabs">{tabs.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => setMobileTab(id)} className={`cb-mob-tab ${mobileTab === id ? 'active' : ''}`}><Icon size={16} /><span>{label}</span></button>)}</div>
    <div className={`cb-workspace-grid desktop-only ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      <div className="cb-markets-sidebar-wrapper"><MarketsSidebar markets={markets} selectedMarket={selectedMarket} onSelectMarket={selectMarket} isCollapsed={isSidebarCollapsed} onToggleCollapse={() => setIsSidebarCollapsed((value) => !value)} /></div>
      <div className="cb-chart-wrapper"><ChartPanel symbol={selectedMarket.symbol} currentPrice={selectedMarket.price} /></div>
      <div className="cb-orderbook-wrapper"><OrderbookPanel symbol={selectedMarket.symbol} currentPrice={selectedMarket.price} onSelectPrice={priceSelect} /></div>
      <div className="cb-order-entry-wrapper"><OrderEntryPanel market={selectedMarket} selectedPrice={selectedPrice} /></div>
    </div>
    <div className="cb-mobile-content-container">
      {mobileTab === 'markets' && <MarketsSidebar markets={markets} selectedMarket={selectedMarket} onSelectMarket={selectMarket} />}
      {mobileTab === 'chart' && <ChartPanel symbol={selectedMarket.symbol} currentPrice={selectedMarket.price} />}
      {mobileTab === 'book' && <OrderbookPanel symbol={selectedMarket.symbol} currentPrice={selectedMarket.price} onSelectPrice={priceSelect} />}
      {mobileTab === 'trade' && <OrderEntryPanel market={selectedMarket} selectedPrice={selectedPrice} />}
      {mobileTab === 'portfolio' && <PortfolioPanel />}
    </div>
    <div className="cb-bottom-dock desktop-only"><PortfolioPanel /></div>
    <CommandPalette isOpen={isCommandPaletteOpen} onClose={() => setIsCommandPaletteOpen(false)} onSelectMarket={selectMarket} markets={markets} />
  </main>;
}
