'use client';

import React, { useState, useEffect } from 'react';
import { WalletConnectButton } from './wallet-connect-button';
import { MarketHeader, DEFAULT_MARKETS, MarketInfo } from './market-header';
import { MarketsSidebar } from './markets-sidebar';
import { ChartPanel } from './chart-panel';
import { OrderbookPanel } from './orderbook-panel';
import { OrderEntryPanel } from './order-entry-panel';
import { PortfolioPanel } from './portfolio-panel';
import { SaasProductsView } from './saas-products-view';
import { SaasPricingView } from './saas-pricing-view';
import { SaasOnboardingModal } from './saas-onboarding-modal';
import { CommandPalette } from './command-palette';
import { BarChart2, BookOpen, Layers, Send, Sparkles, ShieldCheck, Wifi, Search, Command, Volume2, VolumeX, ListTree } from 'lucide-react';
import { VerichainLogo } from './verichain-logo';
import { sounds } from '@/lib/sound-effects';

export type MainNavView = 'trade' | 'portfolio' | 'products' | 'pricing';
type MobileViewTab = 'markets' | 'chart' | 'book' | 'trade' | 'portfolio';

export function TradingWorkspace() {
  const [activeView, setActiveView] = useState<MainNavView>('trade');
  const [selectedMarket, setSelectedMarket] = useState<MarketInfo>(DEFAULT_MARKETS[0]);
  const [selectedPrice, setSelectedPrice] = useState<number | null>(null);
  const [mobileTab, setMobileTab] = useState<MobileViewTab>('chart');
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);

  // Command Palette State
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);

  // SaaS Onboarding Modal State
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);
  const [onboardingProductKey, setOnboardingProductKey] = useState<string>('whitelabel-dex');

  useEffect(() => {
    setIsMuted(sounds.getMuted());
  }, []);

  const handleToggleSound = () => {
    const nextMuted = sounds.toggleMute();
    setIsMuted(nextMuted);
  };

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

  // Global Keyboard Shortcut ⌘K / Ctrl+K
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  const handlePriceSelect = (price: number) => {
    sounds.playClick();
    setSelectedPrice(price);
    if (typeof window !== 'undefined' && window.innerWidth <= 900) {
      setMobileTab('trade');
    }
  };

  const handleOpenOnboarding = (productKey = 'whitelabel-dex') => {
    sounds.playClick();
    setOnboardingProductKey(productKey);
    setIsOnboardingOpen(true);
  };

  const handleSelectMarket = (m: MarketInfo) => {
    sounds.playTab();
    setSelectedMarket(m);
    setSelectedPrice(null);
    if (typeof window !== 'undefined' && window.innerWidth <= 900) {
      setMobileTab('chart');
    }
  };

  const handleNavigateView = (view: 'trade' | 'products' | 'pricing') => {
    sounds.playTab();
    setActiveView(view);
    if (typeof window !== 'undefined') {
      window.location.hash = view;
    }
  };

  return (
    <div className="cb-app-shell">
      {/* Top Testnet Safeguard Banner */}
      <div className="cb-safeguard-banner" role="banner">
        <span className="cb-live-pulse-dot" />
        <span>ORDERLY TESTNET · ARBITRUM SEPOLIA · ZERO REAL FUNDS AT RISK</span>
      </div>

      {/* Main Top Navigation Header */}
      <header className="cb-navbar">
        <div className="cb-nav-left">
          <div className="cb-brand-logo" onClick={() => handleNavigateView('trade')} style={{ cursor: 'pointer' }}>
            <VerichainLogo size={28} />
          </div>

          <nav className="cb-nav-links" aria-label="Main Navigation">
            <button
              onClick={() => handleNavigateView('trade')}
              className={`cb-nav-btn ${activeView === 'trade' ? 'active' : ''}`}
            >
              Trade
            </button>
            <button
              onClick={() => handleNavigateView('products')}
              className={`cb-nav-btn ${activeView === 'products' ? 'active' : ''}`}
            >
              Products
            </button>
            <button
              onClick={() => handleNavigateView('pricing')}
              className={`cb-nav-btn ${activeView === 'pricing' ? 'active' : ''}`}
            >
              Pricing & SaaS
            </button>
          </nav>
        </div>

        <div className="cb-nav-right">
          {/* Sound FX Toggle Button */}
          <button
            onClick={handleToggleSound}
            className="cb-sound-toggle-btn"
            title={isMuted ? 'Sound FX: Muted' : 'Sound FX: Active'}
          >
            {isMuted ? <VolumeX size={14} className="text-muted" /> : <Volume2 size={14} className="text-green" />}
            <span className="cb-sound-text">{isMuted ? 'Muted' : 'Sound'}</span>
          </button>

          <button
            onClick={() => {
              sounds.playClick();
              handleOpenOnboarding('whitelabel-dex');
            }}
            className="cb-demo-btn"
            title="Book a B2B SaaS Demo"
          >
            <Sparkles size={14} className="text-cyan" />
            <span>SaaS Solutions</span>
          </button>

          <WalletConnectButton />
        </div>
      </header>

      {/* VIEW: TRADING WORKSPACE */}
      {activeView === 'trade' && (
        <main className="cb-trading-main">
          {/* Top Ticker & Market Header Bar */}
          <MarketHeader
            selectedMarket={selectedMarket}
            onSelectMarket={handleSelectMarket}
            onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
            markets={DEFAULT_MARKETS}
          />

          {/* Mobile Task Switcher */}
          <div className="cb-mobile-tabs">
            <button
              onClick={() => setMobileTab('markets')}
              className={`cb-mob-tab ${mobileTab === 'markets' ? 'active' : ''}`}
            >
              <ListTree size={16} />
              <span>Markets</span>
            </button>
            <button
              onClick={() => setMobileTab('chart')}
              className={`cb-mob-tab ${mobileTab === 'chart' ? 'active' : ''}`}
            >
              <BarChart2 size={16} />
              <span>Chart</span>
            </button>
            <button
              onClick={() => setMobileTab('book')}
              className={`cb-mob-tab ${mobileTab === 'book' ? 'active' : ''}`}
            >
              <BookOpen size={16} />
              <span>Order Book</span>
            </button>
            <button
              onClick={() => setMobileTab('trade')}
              className={`cb-mob-tab ${mobileTab === 'trade' ? 'active' : ''}`}
            >
              <Send size={16} />
              <span>Trade</span>
            </button>
            <button
              onClick={() => setMobileTab('portfolio')}
              className={`cb-mob-tab ${mobileTab === 'portfolio' ? 'active' : ''}`}
            >
              <Layers size={16} />
              <span>Positions</span>
            </button>
          </div>

          {/* Desktop Pro Terminal Layout: Markets Sidebar | Chart | Order Book | Order Entry */}
          <div className={`cb-workspace-grid desktop-only ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
            {/* Column 1: Markets Sidebar Navigation Dock */}
            <div className="cb-markets-sidebar-wrapper">
              <MarketsSidebar
                markets={DEFAULT_MARKETS}
                selectedMarket={selectedMarket}
                onSelectMarket={handleSelectMarket}
                isCollapsed={isSidebarCollapsed}
                onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              />
            </div>

            {/* Column 2: TradingView Chart */}
            <div className="cb-chart-wrapper">
              <ChartPanel
                symbol={selectedMarket.symbol}
                currentPrice={selectedMarket.price}
              />
            </div>

            {/* Column 3: Level 2 Order Book & Trades */}
            <div className="cb-orderbook-wrapper">
              <OrderbookPanel
                symbol={selectedMarket.symbol}
                currentPrice={selectedMarket.price}
                onSelectPrice={handlePriceSelect}
              />
            </div>

            {/* Column 4: Order Entry Form */}
            <div className="cb-order-entry-wrapper">
              <OrderEntryPanel
                market={selectedMarket}
                selectedPrice={selectedPrice}
              />
            </div>
          </div>

          {/* Mobile View Content */}
          <div className="cb-mobile-content-container">
            {mobileTab === 'markets' && (
              <MarketsSidebar
                markets={DEFAULT_MARKETS}
                selectedMarket={selectedMarket}
                onSelectMarket={handleSelectMarket}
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

          {/* Bottom Dock: Positions & Orders Table (Desktop) */}
          <div className="cb-bottom-dock desktop-only">
            <PortfolioPanel />
          </div>
        </main>
      )}

      {/* VIEW: B2B SAAS PRODUCTS STOREFRONT */}
      {activeView === 'products' && (
        <main className="cb-saas-main">
          <SaasProductsView
            onOpenOnboarding={handleOpenOnboarding}
            onNavigateToPricing={() => handleNavigateView('pricing')}
          />
        </main>
      )}

      {/* VIEW: B2B SAAS PRICING & REVENUE SHARE */}
      {activeView === 'pricing' && (
        <main className="cb-saas-main">
          <SaasPricingView
            onOpenOnboarding={handleOpenOnboarding}
          />
        </main>
      )}

      {/* SaaS Onboarding & API Key Modal */}
      <SaasOnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        initialProduct={onboardingProductKey}
      />

      {/* Global Command Palette (⌘K) */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onSelectMarket={handleSelectMarket}
        onNavigate={handleNavigateView}
        onOpenOnboarding={() => handleOpenOnboarding('whitelabel-dex')}
      />

      {/* Coinbase Style Clean Footer */}
      <footer className="cb-footer">
        <div className="cb-footer-left">
          <span className="cb-status-pill">
            <span className="cb-dot-green" />
            <span>All Systems Operational</span>
          </span>
          <span className="cb-foot-divider">•</span>
          <span>Charts powered by <b>TradingView</b></span>
        </div>

        <div className="cb-footer-right">
          <span className="cb-latency font-mono">
            <Wifi size={12} className="text-green" />
            <span>16ms</span>
          </span>
          <span className="cb-foot-divider">•</span>
          <span>Powered by <b>Orderly Network</b></span>
        </div>
      </footer>
    </div>
  );
}
