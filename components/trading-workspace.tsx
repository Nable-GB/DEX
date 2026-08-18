'use client';

import React, { useState, useEffect } from 'react';
import { WalletConnectButton } from './wallet-connect-button';
import { MarketHeader, DEFAULT_MARKETS, MarketInfo } from './market-header';
import { ChartPanel } from './chart-panel';
import { OrderbookPanel } from './orderbook-panel';
import { OrderEntryPanel } from './order-entry-panel';
import { PortfolioPanel } from './portfolio-panel';
import { SaasProductsView } from './saas-products-view';
import { SaasPricingView } from './saas-pricing-view';
import { SaasOnboardingModal } from './saas-onboarding-modal';
import { BarChart2, BookOpen, Layers, Send, Sparkles, Building, DollarSign } from 'lucide-react';
import { VerichainLogo } from './verichain-logo';

export type MainNavView = 'trade' | 'products' | 'pricing';
type MobileViewTab = 'chart' | 'book' | 'trade' | 'portfolio';

export function TradingWorkspace() {
  const [activeView, setActiveView] = useState<MainNavView>('trade');
  const [selectedMarket, setSelectedMarket] = useState<MarketInfo>(DEFAULT_MARKETS[0]);
  const [selectedPrice, setSelectedPrice] = useState<number | null>(null);
  const [mobileTab, setMobileTab] = useState<MobileViewTab>('chart');

  // SaaS Onboarding Modal State
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);
  const [onboardingProductKey, setOnboardingProductKey] = useState<string>('whitelabel-dex');

  // Sync hash if present in URL
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const handleHashChange = () => {
        const hash = window.location.hash.replace('#', '');
        if (hash === 'products') setActiveView('products');
        else if (hash === 'pricing') setActiveView('pricing');
        else if (hash === 'trade') setActiveView('trade');
      };
      handleHashChange();
      window.addEventListener('hashchange', handleHashChange);
      return () => window.removeEventListener('hashchange', handleHashChange);
    }
  }, []);

  const handlePriceSelect = (price: number) => {
    setSelectedPrice(price);
    if (typeof window !== 'undefined' && window.innerWidth <= 850) {
      setMobileTab('trade');
    }
  };

  const handleOpenOnboarding = (productKey = 'whitelabel-dex') => {
    setOnboardingProductKey(productKey);
    setIsOnboardingOpen(true);
  };

  return (
    <main className="trading-app-layout">
      {/* Top Testnet Safeguard Banner */}
      <div className="testnet-safeguard-banner" role="banner">
        <span className="pulsing-dot" />
        <span>TESTNET · ARBITRUM SEPOLIA (CHAIN ID 421614) · NO REAL FUNDS AT RISK</span>
      </div>

      {/* Main Header with Unified SaaS & Trade Navigation */}
      <header className="app-header">
        <div className="brand-logo" onClick={() => setActiveView('trade')} style={{ cursor: 'pointer' }}>
          <VerichainLogo size={32} />
          <span className="badge-demo">DEMO BROKER</span>
        </div>

        <nav className="desktop-nav" aria-label="Main Navigation">
          <button
            onClick={() => {
              setActiveView('trade');
              window.location.hash = 'trade';
            }}
            className={`nav-item ${activeView === 'trade' ? 'active' : ''}`}
          >
            Trade
          </button>
          <button
            onClick={() => {
              setActiveView('products');
              window.location.hash = 'products';
            }}
            className={`nav-item ${activeView === 'products' ? 'active' : ''}`}
          >
            Products
          </button>
          <button
            onClick={() => {
              setActiveView('pricing');
              window.location.hash = 'pricing';
            }}
            className={`nav-item ${activeView === 'pricing' ? 'active' : ''}`}
          >
            Pricing & Rev-Share
          </button>
        </nav>

        <div className="header-actions">
          <button
            onClick={() => handleOpenOnboarding('whitelabel-dex')}
            className="book-demo-btn"
            title="Book a B2B SaaS Demo"
          >
            <Sparkles size={14} className="text-cyan" />
            <span>Book Demo</span>
          </button>
          <WalletConnectButton />
        </div>
      </header>

      {/* VIEW: TRADE TERMINAL */}
      {activeView === 'trade' && (
        <>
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

          {/* Main Trading Area */}
          <div className="workspace-main-area">
            {/* Desktop 3-Column Grid */}
            <div className="trading-grid desktop-only-grid">
              <ChartPanel
                symbol={selectedMarket.symbol}
                currentPrice={selectedMarket.price}
              />
              <OrderbookPanel
                symbol={selectedMarket.symbol}
                currentPrice={selectedMarket.price}
                onSelectPrice={handlePriceSelect}
              />
              <OrderEntryPanel
                market={selectedMarket}
                selectedPrice={selectedPrice}
              />
            </div>

            {/* Mobile Task Views */}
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

            {/* Bottom Portfolio Dock */}
            <div className="desktop-only-grid">
              <PortfolioPanel />
            </div>
          </div>
        </>
      )}

      {/* VIEW: PRODUCTS CATALOG */}
      {activeView === 'products' && (
        <SaasProductsView
          onOpenOnboarding={handleOpenOnboarding}
          onNavigateToPricing={() => {
            setActiveView('pricing');
            window.location.hash = 'pricing';
          }}
        />
      )}

      {/* VIEW: PRICING & REVENUE SHARE CALCULATOR */}
      {activeView === 'pricing' && (
        <SaasPricingView
          onOpenOnboarding={handleOpenOnboarding}
        />
      )}

      {/* Global SaaS Onboarding Modal */}
      <SaasOnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        initialProduct={onboardingProductKey}
      />

      {/* App Footer */}
      <footer className="app-footer">
        <div className="footer-left">
          <span>Verichain Protocol · Powered by <b>Orderly Network</b></span>
        </div>
        <div className="footer-right">
          <button onClick={() => handleOpenOnboarding('whitelabel-dex')} className="footer-link-btn">
            SaaS Solutions
          </button>
          <span>·</span>
          <button onClick={() => { setActiveView('pricing'); window.location.hash = 'pricing'; }} className="footer-link-btn">
            Pricing
          </button>
          <span>·</span>
          <span>Self-Custodial & Non-Custodial</span>
        </div>
      </footer>
    </main>
  );
}
