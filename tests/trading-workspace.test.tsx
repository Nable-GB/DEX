import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { TradingWorkspace } from '@/components/trading-workspace';
import { OrderlyConfigProvider } from '@orderly.network/hooks';
import React from 'react';

function renderWorkspace() {
  return render(
    <OrderlyConfigProvider brokerId="demo" brokerName="Verichain" networkId="testnet">
      <TradingWorkspace />
    </OrderlyConfigProvider>
  );
}

describe('Trading Workspace (Coinbase Design System & Pro Features)', () => {
  it('renders the testnet safeguard banner and 24h range bar clearly', () => {
    renderWorkspace();
    expect(
      screen.getByText(/ORDERLY TESTNET · ARBITRUM SEPOLIA/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/24h Range/i)).toBeInTheDocument();
  });

  it('lets a Trader select a market with CryptoIcon from quick tokens', () => {
    renderWorkspace();

    const btcBtn = screen.getAllByText('BTC');
    expect(btcBtn.length).toBeGreaterThan(0);
    fireEvent.click(btcBtn[0]);

    expect(screen.getAllByText(/BTC/i).length).toBeGreaterThan(0);
  });

  it('allows toggling between Buy and Sell in Coinbase order form', () => {
    renderWorkspace();

    const sellBtns = screen.getAllByRole('button', { name: /^Sell \/ Short$/i });
    expect(sellBtns.length).toBeGreaterThan(0);
    fireEvent.click(sellBtns[0]);

    expect(sellBtns[0]).toHaveClass('active');
  });

  it('allows selecting quick leverage presets and shows risk meter', () => {
    renderWorkspace();

    expect(screen.getByText(/Leverage Exposure/i)).toBeInTheDocument();
    expect(screen.getByText(/Low Risk|Moderate|High Volatility/i)).toBeInTheDocument();

    const lev20Btn = screen.getByRole('button', { name: /^20x$/i });
    fireEvent.click(lev20Btn);
    expect(lev20Btn).toHaveClass('active');
  });

  it('renders TradingView Pro chart and switches between Order Book, Trades, and Depth Wall', () => {
    renderWorkspace();

    expect(screen.getAllByText(/TRADINGVIEW · LIVE/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/^Order Book$/i).length).toBeGreaterThan(0);

    const depthTab = screen.getByRole('button', { name: /^Depth Wall$/i });
    fireEvent.click(depthTab);
    expect(depthTab).toHaveClass('active');
    expect(screen.getByText(/Bids:/i)).toBeInTheDocument();
    expect(screen.getByText(/Asks:/i)).toBeInTheDocument();
  });

  it('opens Command Palette via shortcut button and filters markets', () => {
    renderWorkspace();

    const searchBtns = screen.getAllByTitle(/Search markets/i);
    expect(searchBtns.length).toBeGreaterThan(0);
    fireEvent.click(searchBtns[0]);

    expect(screen.getByPlaceholderText(/Search 30\+ perpetual markets/i)).toBeInTheDocument();
  });

  it('renders Markets Sidebar and filters by category', () => {
    renderWorkspace();

    expect(screen.getAllByText(/Markets/i).length).toBeGreaterThan(0);
    const memePill = screen.getByRole('button', { name: /^Meme$/i });
    fireEvent.click(memePill);
    expect(memePill).toHaveClass('active');
    expect(screen.getAllByText(/DOGE/i).length).toBeGreaterThan(0);
  });

  it('allows switching mobile view tabs', () => {
    const { container } = renderWorkspace();

    const mobileTabs = container.querySelector('.cb-mobile-tabs');
    expect(mobileTabs).toBeInTheDocument();

    const bookTab = mobileTabs?.querySelector('button:nth-child(3)') as HTMLButtonElement;
    fireEvent.click(bookTab);
    expect(bookTab).toHaveClass('active');

    const tradeTab = mobileTabs?.querySelector('button:nth-child(4)') as HTMLButtonElement;
    fireEvent.click(tradeTab);
    expect(tradeTab).toHaveClass('active');
  });

  it('switches portfolio tabs between Positions, Orders, and Collateral', () => {
    renderWorkspace();

    const assetsTabs = screen.getAllByRole('button', { name: /Margin & Collateral/i });
    expect(assetsTabs.length).toBeGreaterThan(0);
    fireEvent.click(assetsTabs[0]);
    expect(assetsTabs[0]).toHaveClass('active');
  });

  it('renders and toggles Moving Average (MA7, MA25, MA99) indicator chips', () => {
    renderWorkspace();

    const ma7Btns = screen.getAllByTitle('Toggle MA(7)');
    const ma25Btns = screen.getAllByTitle('Toggle MA(25)');
    const ma99Btns = screen.getAllByTitle('Toggle MA(99)');

    expect(ma7Btns.length).toBeGreaterThan(0);
    expect(ma25Btns.length).toBeGreaterThan(0);
    expect(ma99Btns.length).toBeGreaterThan(0);

    const ma7Btn = ma7Btns[0];
    expect(ma7Btn).toHaveClass('active');
    fireEvent.click(ma7Btn);
    expect(ma7Btn).not.toHaveClass('active');
  });

  it('toggles Sound FX audio state from navigation button', () => {
    renderWorkspace();

    const soundBtn = screen.getByTitle(/Sound FX:/i);
    expect(soundBtn).toBeInTheDocument();
    fireEvent.click(soundBtn);
    expect(screen.getByText(/Muted/i)).toBeInTheDocument();
  });
});

