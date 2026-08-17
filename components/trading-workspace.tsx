'use client';

import React, { useState } from 'react';
import { WalletConnectButton } from './wallet-connect-button';
import { MarketHeader, DEFAULT_MARKETS, MarketInfo } from './market-header';
import { ChartPanel } from './chart-panel';
import { OrderbookPanel } from './orderbook-panel';
import { OrderEntryPanel } from './order-entry-panel';
import { PortfolioPanel } from './portfolio-panel';
import { BarChart2, BookOpen, Layers, Send } from 'lucide-react';

import { VerichainLogo } from './verichain-logo';

type MobileViewTab = 'chart' | 'book' | 'trade' | 'portfolio';

export function TradingWorkspace() {
  const [selectedMarket, setSelectedMarket] = useState<MarketInfo>(DEFAULT_MARKETS[0]);
  const [selectedPrice, setSelectedPrice] = useState<number | null>(null);
  const [mobileTab, setMobileTab] = useState<MobileViewTab>('chart');

  const handlePriceSelect = (price: number) => {
    setSelectedPrice(price);
    // On mobile, switch to trade tab when clicking a price
    if (typeof window !== 'undefined' && window.innerWidth <= 850) {
      setMobileTab('trade');
    }
  };

  return (
    <main className="trading-app-layout">
      {/* Top Testnet Safeguard Banner */}
      <div className="testnet-safeguard-banner" role="banner">
        <span className="pulsing-dot" />
        <span>TESTNET · ARBITRUM SEPOLIA (CHAIN ID 421614) · NO REAL FUNDS AT RISK</span>
      </div>

      {/* Main Header */}
      <header className="app-header">
        <div className="brand-logo">
          <VerichainLogo size={32} />
          <span className="badge-demo">DEMO BROKER</span>
        </div>


        <nav className="desktop-nav" aria-label="Main Navigation">
          <a href="#trade" className="nav-item active">Trade</a>
          <a href="#portfolio" className="nav-item">Portfolio</a>
          <a href="#markets" className="nav-item">Markets</a>
        </nav>

        <div className="header-actions">
          <WalletConnectButton />
        </div>
      </header>

      {/* Market Selector & Live Ticker Header */}
      <MarketHeader
        selectedMarket={selectedMarket}
        onSelectMarket={(m) => {
          setSelectedMarket(m);
          setSelectedPrice(null);
        }}
      />

      {/* Mobile Task-Focused Tab Switcher */}
      <div className="mobile-task-tabs">
        <button
          onClick={() => setMobileTab('chart')}
          className={`mobile-tab-btn ${mobileTab === 'chart' ? 'active' : ''}`}
        >
          <BarChart2 size={16} />
          <span>Chart</span>
        </button>
        <button
          onClick={() => setMobileTab('book')}
          className={`mobile-tab-btn ${mobileTab === 'book' ? 'active' : ''}`}
        >
          <BookOpen size={16} />
          <span>Order Book</span>
        </button>
        <button
          onClick={() => setMobileTab('trade')}
          className={`mobile-tab-btn ${mobileTab === 'trade' ? 'active' : ''}`}
        >
          <Send size={16} />
          <span>Trade</span>
        </button>
        <button
          onClick={() => setMobileTab('portfolio')}
          className={`mobile-tab-btn ${mobileTab === 'portfolio' ? 'active' : ''}`}
        >
          <Layers size={16} />
          <span>Positions</span>
        </button>
      </div>

      {/* Trading Workspace Desktop & Mobile Container */}
      <div className="workspace-main-area">
        {/* Desktop Multi-Panel Layout / Mobile View Filter */}
        <div className={`trading-grid desktop-only-grid`}>
          <div className="grid-left-col">
            <ChartPanel
              symbol={selectedMarket.symbol}
              currentPrice={selectedMarket.price}
            />
          </div>

          <div className="grid-mid-col">
            <OrderbookPanel
              symbol={selectedMarket.symbol}
              currentPrice={selectedMarket.price}
              onSelectPrice={handlePriceSelect}
            />
          </div>

          <div className="grid-right-col">
            <OrderEntryPanel
              market={selectedMarket}
              selectedPrice={selectedPrice}
            />
          </div>
        </div>

        {/* Mobile Single-Task View */}
        <div className="mobile-task-view">
          {mobileTab === 'chart' && (
            <ChartPanel
              symbol={selectedMarket.symbol}
              currentPrice={selectedMarket.price}
            />
          )}
          {mobileTab === 'book' && (
            <OrderbookPanel
              symbol={selectedMarket.symbol}
              currentPrice={selectedMarket.price}
              onSelectPrice={handlePriceSelect}
            />
          )}
          {mobileTab === 'trade' && (
            <OrderEntryPanel
              market={selectedMarket}
              selectedPrice={selectedPrice}
            />
          )}
          {mobileTab === 'portfolio' && <PortfolioPanel />}
        </div>

        {/* Desktop Portfolio Panel */}
        <div className="desktop-portfolio-container" id="portfolio">
          <PortfolioPanel />
        </div>
      </div>

      {/* Footer */}
      <footer className="app-footer">
        <div className="footer-left">
          <span>Self-custodial perpetual futures interface built on <b>Orderly Network</b></span>
        </div>
        <div className="footer-right">
          <span>Testnet Environment · Demo Broker · Arbitrum Sepolia</span>
        </div>
      </footer>
    </main>
  );
}
