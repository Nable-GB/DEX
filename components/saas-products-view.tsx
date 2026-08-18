'use client';

import React, { useState } from 'react';
import { Building, Globe, Key, CheckCircle, Copy, Check, ArrowRight, Zap, Shield, Sparkles, Terminal, Palette, Code, Cpu } from 'lucide-react';
import { VerichainLogo } from './verichain-logo';

interface SaasProductsViewProps {
  onOpenOnboarding: (productKey?: string) => void;
  onNavigateToPricing: () => void;
}

export function SaasProductsView({ onOpenOnboarding, onNavigateToPricing }: SaasProductsViewProps) {
  // White-Label Theme Customizer State
  const [demoBrandName, setDemoBrandName] = useState<string>('ApexPerp');
  const [demoThemeColor, setDemoThemeColor] = useState<'cyan' | 'emerald' | 'purple' | 'gold'>('cyan');

  // Widget Code Snippet Tab
  const [widgetLang, setWidgetLang] = useState<'react' | 'html'>('react');
  const [copiedSnippet, setCopiedSnippet] = useState<boolean>(false);

  const getThemeHex = () => {
    switch (demoThemeColor) {
      case 'emerald': return '#10b981';
      case 'purple': return '#a855f7';
      case 'gold': return '#f59e0b';
      default: return '#00d2ff';
    }
  };

  const reactSnippet = `import { VerichainWidget } from '@verichain/trading-sdk';

export default function MyDApp() {
  return (
    <VerichainWidget
      brokerId="YOUR_BROKER_ID"
      network="arbitrum-sepolia"
      theme="${demoThemeColor}"
      defaultMarket="PERP_BTC_USDC"
      feeRecipient="0xYourTreasuryWallet..."
    />
  );
}`;

  const htmlSnippet = `<!-- Embed Verichain Trading Widget -->
<div id="verichain-widget"></div>
<script src="https://cdn.verichain.io/sdk/v1/widget.min.js"></script>
<script>
  Verichain.init({
    container: '#verichain-widget',
    brokerId: 'YOUR_BROKER_ID',
    theme: '${demoThemeColor}'
  });
</script>`;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(widgetLang === 'react' ? reactSnippet : htmlSnippet);
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 2000);
  };

  return (
    <div className="saas-storefront-layout">
      {/* Hero Header */}
      <section className="saas-hero-section">
        <div className="hero-badge">
          <Sparkles size={14} className="text-cyan" />
          <span>B2B WEB3 LIQUIDITY & EXCHANGE INFRASTRUCTURE</span>
        </div>
        <h1 className="hero-title">
          Launch Your Own <span className="text-gradient">Perpetual DEX</span> in Days, Not Months
        </h1>
        <p className="hero-desc">
          Verichain provides enterprise-grade turnkey decentralized exchanges, embeddable trading SDKs, and high-frequency institutional APIs backed by Orderly Network shared liquidity.
        </p>
        <div className="hero-cta-group">
          <button onClick={() => onOpenOnboarding('whitelabel-dex')} className="pancake-btn connect-btn hero-primary-btn">
            <Zap size={16} />
            <span>Deploy Your DEX Now</span>
          </button>
          <button onClick={onNavigateToPricing} className="pancake-btn connected-btn hero-secondary-btn">
            <span>View Pricing & Revenue Share</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </section>

      {/* Main 3 Products Showcase */}
      <div className="products-grid-container">
        {/* Product 1: Turnkey White-Label DEX */}
        <section className="product-showcase-card">
          <div className="product-card-left">
            <div className="product-tag-pill">
              <Building size={14} />
              <span>TURNKEY EXCHANGE SOLUTION</span>
            </div>
            <h2>White-Label Perpetual DEX</h2>
            <p className="product-desc">
              Your own full-featured, self-custodial perpetual futures exchange under your custom domain. Connect directly to deep Orderly Network orderbook liquidity with zero bootstrapping needed.
            </p>

            <ul className="product-feature-list">
              <li>
                <CheckCircle size={16} className="text-cyan" />
                <span><b>100% Brand Customization</b>: Custom domain, logos, typography, and color themes.</span>
              </li>
              <li>
                <CheckCircle size={16} className="text-cyan" />
                <span><b>Deep Shared Liquidity</b>: Immediate access to $50M+ deep orderbook depth across major crypto pairs.</span>
              </li>
              <li>
                <CheckCircle size={16} className="text-cyan" />
                <span><b>80%–90% Fee Rebates</b>: Keep up to 90% of all trading fee revenue automatically settled to your treasury.</span>
              </li>
              <li>
                <CheckCircle size={16} className="text-cyan" />
                <span><b>Self-Custodial & Non-Custodial</b>: Traders connect via EVM wallets without custodial risk or compliance overhead.</span>
              </li>
            </ul>

            <button onClick={() => onOpenOnboarding('whitelabel-dex')} className="pancake-cta-btn long product-cta-btn">
              <span>Request White-Label DEX Demo</span>
              <ArrowRight size={16} />
            </button>
          </div>

          {/* Interactive Live Theme & Brand Customizer */}
          <div className="product-interactive-box">
            <div className="interactive-header">
              <div className="interactive-title">
                <Palette size={15} className="text-cyan" />
                <span>Live Whitelabel DEX Simulator</span>
              </div>
              <span className="live-sim-badge">Interactive</span>
            </div>

            {/* Customizer Controls */}
            <div className="customizer-controls-row">
              <div className="control-field">
                <label>Brand Name</label>
                <input
                  type="text"
                  value={demoBrandName}
                  onChange={(e) => setDemoBrandName(e.target.value)}
                  className="sim-text-input"
                  placeholder="Brand Name"
                />
              </div>

              <div className="control-field">
                <label>Theme Accent</label>
                <div className="color-dots-picker">
                  {(['cyan', 'emerald', 'purple', 'gold'] as const).map((color) => (
                    <button
                      key={color}
                      onClick={() => setDemoThemeColor(color)}
                      className={`color-dot-btn ${color} ${demoThemeColor === color ? 'active' : ''}`}
                      title={color}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Simulated Mini DEX Header & Terminal Preview */}
            <div className="simulated-terminal-preview" style={{ borderColor: getThemeHex() }}>
              <div className="sim-header">
                <div className="sim-brand">
                  <div className="sim-logo-dot" style={{ background: getThemeHex(), boxShadow: `0 0 10px ${getThemeHex()}` }} />
                  <span className="sim-brand-title">{demoBrandName || 'YourDEX'}</span>
                </div>
                <div className="sim-wallet-pill" style={{ borderColor: getThemeHex(), color: getThemeHex() }}>
                  Connect Wallet
                </div>
              </div>

              <div className="sim-body-grid">
                <div className="sim-chart-stub">
                  <div className="stub-pair-row">
                    <b>BTC/USDC PERP</b>
                    <span className="text-green">+3.42%</span>
                  </div>
                  <div className="stub-graph-lines">
                    <div className="stub-bar" style={{ height: '40%', background: getThemeHex() }} />
                    <div className="stub-bar" style={{ height: '65%', background: getThemeHex() }} />
                    <div className="stub-bar" style={{ height: '55%', background: getThemeHex() }} />
                    <div className="stub-bar" style={{ height: '80%', background: getThemeHex() }} />
                    <div className="stub-bar" style={{ height: '95%', background: getThemeHex() }} />
                  </div>
                </div>

                <div className="sim-trade-stub">
                  <div className="stub-side-btn" style={{ background: getThemeHex(), color: '#000' }}>
                    Buy / Long 10×
                  </div>
                  <div className="stub-stat-row">
                    <span>Est. Fee Rebate:</span>
                    <b style={{ color: getThemeHex() }}>85%</b>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Product 2: Embeddable Trading Widget & SDK */}
        <section className="product-showcase-card reverse">
          <div className="product-card-left">
            <div className="product-tag-pill">
              <Globe size={14} />
              <span>EMBEDDABLE WEB COMPONENT & SDK</span>
            </div>
            <h2>Trading Widget & SDK</h2>
            <p className="product-desc">
              Embed a high-converting perpetual futures and swap widget directly into your Web3 wallet, gaming portal, DeFi portfolio, or media site in under 5 minutes.
            </p>

            <ul className="product-feature-list">
              <li>
                <CheckCircle size={16} className="text-cyan" />
                <span><b>Zero Setup Overhead</b>: Single-line React component or HTML script tag.</span>
              </li>
              <li>
                <CheckCircle size={16} className="text-cyan" />
                <span><b>Fully Self-Contained</b>: Manages orderbook streams, charts, EVM wallet signatures, and margin calculations.</span>
              </li>
              <li>
                <CheckCircle size={16} className="text-cyan" />
                <span><b>Affiliate & Fee Attribution</b>: Track all volume generated by your widget and receive on-chain fee splits.</span>
              </li>
            </ul>

            <button onClick={() => onOpenOnboarding('trading-widget')} className="pancake-cta-btn long product-cta-btn">
              <span>Get Widget SDK Sandbox Key</span>
              <ArrowRight size={16} />
            </button>
          </div>

          {/* Interactive Code Playground */}
          <div className="product-interactive-box">
            <div className="interactive-header">
              <div className="interactive-title">
                <Code size={15} className="text-cyan" />
                <span>Code Integration Playground</span>
              </div>
              <div className="code-lang-tabs">
                <button
                  onClick={() => setWidgetLang('react')}
                  className={`lang-tab ${widgetLang === 'react' ? 'active' : ''}`}
                >
                  React / Next.js
                </button>
                <button
                  onClick={() => setWidgetLang('html')}
                  className={`lang-tab ${widgetLang === 'html' ? 'active' : ''}`}
                >
                  Vanilla HTML
                </button>
              </div>
            </div>

            <div className="code-snippet-box">
              <pre className="code-snippet">
                <code>{widgetLang === 'react' ? reactSnippet : htmlSnippet}</code>
              </pre>
              <button onClick={handleCopyCode} className="copy-snippet-btn">
                {copiedSnippet ? <Check size={14} className="text-green" /> : <Copy size={14} />}
                <span>{copiedSnippet ? 'Copied to Clipboard' : 'Copy Code'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Product 3: Institutional API Gateway */}
        <section className="product-showcase-card">
          <div className="product-card-left">
            <div className="product-tag-pill">
              <Cpu size={14} />
              <span>HIGH-FREQUENCY TRADING GATEWAY</span>
            </div>
            <h2>Institutional API Gateway</h2>
            <p className="product-desc">
              Low-latency REST and WebSocket streaming APIs designed for algorithmic traders, prop trading desks, quant funds, and automated market makers.
            </p>

            <ul className="product-feature-list">
              <li>
                <CheckCircle size={16} className="text-cyan" />
                <span><b>Ultra-Low Latency</b>: Sub-20ms order execution and real-time Level 2 orderbook streaming.</span>
              </li>
              <li>
                <CheckCircle size={16} className="text-cyan" />
                <span><b>High Throughput Rate Limits</b>: Up to 10,000 requests per minute with dedicated API Gateway quotas.</span>
              </li>
              <li>
                <CheckCircle size={16} className="text-cyan" />
                <span><b>Comprehensive SDKs</b>: Python, TypeScript, and Go client libraries with complete testnet sandboxes.</span>
              </li>
            </ul>

            <button onClick={() => onOpenOnboarding('institutional-api')} className="pancake-cta-btn long product-cta-btn">
              <span>Request API Access & Docs</span>
              <ArrowRight size={16} />
            </button>
          </div>

          {/* Live WebSocket Latency & Endpoint Monitor */}
          <div className="product-interactive-box">
            <div className="interactive-header">
              <div className="interactive-title">
                <Terminal size={15} className="text-cyan" />
                <span>API Endpoint Monitor (Testnet)</span>
              </div>
              <div className="ping-pill">
                <span className="ping-dot" />
                <span>Ping: 12ms</span>
              </div>
            </div>

            <div className="api-endpoints-table">
              <div className="api-endpoint-row">
                <span className="http-badge post">POST</span>
                <code>/v1/order</code>
                <span className="endpoint-desc">Place Market/Limit Order</span>
              </div>
              <div className="api-endpoint-row">
                <span className="http-badge get">GET</span>
                <code>/v1/public/orderbook</code>
                <span className="endpoint-desc">Fetch L2 Depth</span>
              </div>
              <div className="api-endpoint-row">
                <span className="http-badge ws">WS</span>
                <code>wss://ws-testnet.orderly.org/ws</code>
                <span className="endpoint-desc">Live Ticker & Trades</span>
              </div>
              <div className="api-endpoint-row">
                <span className="http-badge get">GET</span>
                <code>/v1/positions</code>
                <span className="endpoint-desc">Real-time PnL & Margin</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
