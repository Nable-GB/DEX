'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Wifi, X } from 'lucide-react';
import { useState } from 'react';
import { VerichainLogo } from './verichain-logo';
import { WalletConnectButton } from './wallet-connect-button';
import { ReferralBanner } from './referral-banner';
import { dexConfig } from '@/lib/dex/config';

const NAVIGATION = [
  { href: '/trade/PERP_BTC_USDC', label: 'Trade', match: '/trade' },
  { href: '/markets', label: 'Markets', match: '/markets' },
  { href: '/leaderboard', label: 'Leaderboard', match: '/leaderboard' },
  { href: '/referrals', label: 'Referrals', match: '/referrals' },
  { href: '/portfolio', label: 'Portfolio', match: '/portfolio' },
  { href: '/rewards', label: 'Rewards', match: '/rewards' },
  { href: '/swap', label: 'Swap', match: '/swap' },
] as const;

export function DexShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="cb-app-shell dex-app-shell">
      <div className="cb-safeguard-banner" role="banner">
        <span className="cb-live-pulse-dot" />
        <span>ORDERLY TESTNET · ARBITRUM SEPOLIA · ZERO REAL FUNDS AT RISK</span>
      </div>
      <ReferralBanner />
      {!dexConfig.isConfigured && (
        <div className="dex-config-warning" role="status">
          Preview configuration: set a registered broker ID and Reown project ID before production.
        </div>
      )}
      <header className="cb-navbar dex-navbar">
        <div className="cb-nav-left">
          <Link href="/trade/PERP_BTC_USDC" className="cb-brand-logo" aria-label="Verichain trade">
            <VerichainLogo size={30} />
          </Link>
          <nav className="cb-nav-links dex-desktop-nav" aria-label="Main navigation">
            {NAVIGATION.map((item) => (
              <Link
                key={item.match}
                href={item.href}
                className={`cb-nav-btn ${pathname.startsWith(item.match) ? 'active' : ''}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="cb-nav-right">
          <WalletConnectButton />
          <button
            className="dex-menu-button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label="Toggle navigation"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>
      {mobileOpen && (
        <nav className="dex-mobile-nav" aria-label="Mobile navigation">
          {NAVIGATION.map((item) => (
            <Link
              key={item.match}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={pathname.startsWith(item.match) ? 'active' : ''}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
      <div className="dex-route-content">{children}</div>
      <footer className="cb-footer">
        <div className="cb-footer-left">
          <span className="cb-status-pill"><span className="cb-dot-green" />All Systems Operational</span>
          <span className="cb-foot-divider">•</span>
          <span>Charts powered by <b>TradingView</b></span>
        </div>
        <div className="cb-footer-right">
          <span className="cb-latency font-mono"><Wifi size={12} className="text-green" />Testnet</span>
          <span className="cb-foot-divider">•</span>
          <span>Powered by <b>Orderly Network</b></span>
        </div>
      </footer>
    </div>
  );
}
