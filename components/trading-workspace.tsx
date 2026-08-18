'use client';

import React, { useState, useEffect } from 'react';
import { WalletConnectButton } from './wallet-connect-button';
import { MarketHeader, DEFAULT_MARKETS, MarketInfo } from './market-header';
import { MarketSidebar } from './market-sidebar';
import { ChartPanel } from './chart-panel';
import { OrderbookPanel } from './orderbook-panel';
import { OrderEntryPanel } from './order-entry-panel';
import { PortfolioPanel } from './portfolio-panel';
import { SaasProductsView } from './saas-products-view';
import { SaasPricingView } from './saas-pricing-view';
import { SaasOnboardingModal } from './saas-onboarding-modal';
import { BarChart2, BookOpen, Layers, Send, Sparkles, Activity, ShieldCheck, Globe, Wifi } from 'lucide-react';
import { VerichainLogo } from './verichain-logo';

export type MainNavView = 'trade' | 'portfolio' | 'markets' | 'products' | 'pricing';
type MobileViewTab = 'chart' | 'book' | 'trade' | 'portfolio' | 'markets';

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
        else if (hash === 'portfolio') setActiveView('trade');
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
    <div className="pro-terminal-root">
      {/* Top Testnet Safeguard Banner */}
      <div className="pro-safeguard-banner" role="banner">
        <span className="pro-live-dot" />
        <span>ORDERLY TESTNET · ARBITRUM SEPOLIA (CHAIN ID 421614) · ZERO REAL FUNDS AT RISK</span>
      </div>

      {/* Main Top Header */}
      <header className="pro-top-navbar">
        <div className="navbar-left">
          <div className="brand-logo-wrap" onClick={() => setActiveView('trade')} style={{ cursor: 'pointer' }}>
            <VerichainLogo size={26} />
          </div>

          <nav className="pro-nav-links" aria-label="Main Navigation">
            <button
              onClick={() => { setActiveView('trade'); window.location.hash = 'trade'; }}
              className={`pro-nav-link ${activeView === 'trade' ? 'active' : ''}`}
            >
              Trade
            </button>
            <button
              onClick={() => { setActiveView('trade'); window.location.hash = 'trade'; }}
              className="pro-nav-link"
            >
              Portfolio
            </button>
            <button
              onClick={() => { setActiveView('products'); window.location.hash = 'products'; }}
              className={`pro-nav-link ${activeView === 'products' ? 'active' : ''}`}
            >
              Products
            </button>
            <button
              onClick={() => { setActiveView('pricing'); window.location.hash = 'pricing'; }}
              className={`pro-nav-link ${activeView === 'pricing' ? 'active' : ''}`}
            >
              Pricing & SaaS
            </button>
          </nav>
        </div>

        <div className="navbar-right">
          <div className="account-equity-badge">
            <span className="equity-label">Total value</span>
            <span className="equity-value font-mono">-- USDC</span>
          </div>

          <button
            onClick={() => handleOpenOnboarding('whitelabel-dex')}
            className="pro-book-demo-btn"
            title="Book a B2B SaaS Demo"
          >
            <Sparkles size={13} className="text-cyan" />
            <span>SaaS Solutions</span>
          </button>

          <WalletConnectButton />
        </div>
      </header>

      {/* VIEW: PRO TRADING TERMINAL */}
      {activeView === 'trade' && (
        <main className="pro-terminal-main">
          {/* Institutional Stats Subheader Bar */}
          <MarketHeader
            selectedMarket={selectedMarket}
            onSelectMarket={(m) => {
              setSelectedMarket(m);
              setSelectedPrice(null);
            }}
            markets={DEFAULT_MARKETS}
          />

          {/* Mobile Task Switcher */}
          <div className="mobile-pro-tabs">
            <button
              onClick={() => setMobileTab('markets')}
              className={`mob-tab ${mobileTab === 'markets' ? 'active' : ''}`}
            >
              <Activity size={14} />
              <span>Markets</span>
            </button>
            <button
              onClick={() => setMobileTab('chart')}
              className={`mob-tab ${mobileTab === 'chart' ? 'active' : ''}`}
            >
              <BarChart2 size={14} />
              <span>Chart</span>
            </button>
            <button
              onClick={() => setMobileTab('book')}
              className={`mob-tab ${mobileTab === 'book' ? 'active' : ''}`}
            >
              <BookOpen size={14} />
              <span>Book</span>
            </button>
            <button
              onClick={() => setMobileTab('trade')}
              className={`mob-tab ${mobileTab === 'trade' ? 'active' : ''}`}
            >
              <Send size={14} />
              <span>Trade</span>
            </button>
            <button
              onClick={() => setMobileTab('portfolio')}
              className={`mob-tab ${mobileTab === 'portfolio' ? 'active' : ''}`}
            >
              <Layers size={14} />
              <span>Positions</span>
            </button>
          </div>

          {/* 4-Column Professional Grid (Desktop) */}
          <div className="pro-trading-grid-4col desktop-grid">
            {/* Col 1: Left Market List Sidebar */}
            <MarketSidebar
              markets={DEFAULT_MARKETS}
              selectedMarket={selectedMarket}
              onSelectMarket={(m) => {
                setSelectedMarket(m);
                setSelectedPrice(null);
              }}
            />

            {/* Col 2: TradingView Chart */}
            <div className="pro-grid-chart-cell">
              <ChartPanel
                symbol={selectedMarket.symbol}
                currentPrice={selectedMarket.price}
              />
            </div>

            {/* Col 3: Level 2 Orderbook & Trades */}
            <div className="pro-grid-book-cell">
              <OrderbookPanel
                symbol={selectedMarket.symbol}
                currentPrice={selectedMarket.price}
                onSelectPrice={handlePriceSelect}
              />
            </div>

            {/* Col 4: Order Entry Panel */}
            <div className="pro-grid-order-cell">
              <OrderEntryPanel
                market={selectedMarket}
                selectedPrice={selectedPrice}
              />
            </div>
          </div>

          {/* Mobile Single-Column Task View */}
          <div className="mobile-task-wrapper">
            {mobileTab === 'markets' && (
              <MarketSidebar
                markets={DEFAULT_MARKETS}
                selectedMarket={selectedMarket}
                onSelectMarket={(m) => {
                  setSelectedMarket(m);
                  setMobileTab('chart');
                }}
              />
            )}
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

          {/* Bottom Positions & Orders Dock (Desktop) */}
          <div className="pro-bottom-dock-container desktop-grid">
            <PortfolioPanel />
          </div>
        </main>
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

      {/* GlobalHive Style Professional Status Footer */}
      <footer className="pro-status-footer">
        <div className="footer-status-left">
          <span className="operational-pill">
            <span className="pulse-green-dot" />
            <span>Operational</span>
          </span>
          <span className="footer-separator">|</span>
          <span className="footer-link-text">Join our community</span>
          <span className="footer-separator">|</span>
          <span className="footer-link-text">Charts powered by <b>TradingView</b></span>
        </div>

        <div className="footer-status-right">
          <span className="latency-indicator">
            <Wifi size={12} className="text-green" />
            <span>18ms</span>
          </span>
          <span className="footer-separator">|</span>
          <span>Powered by <b>Orderly</b></span>
        </div>
      </footer>
    </div>
  );
}
