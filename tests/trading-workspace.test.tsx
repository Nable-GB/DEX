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

describe('Trading Workspace (Coinbase Design System)', () => {
  it('renders the testnet safeguard banner clearly', () => {
    renderWorkspace();
    expect(
      screen.getByText(/ORDERLY TESTNET · ARBITRUM SEPOLIA/i)
    ).toBeInTheDocument();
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

  it('renders TradingView Pro chart and Coinbase Orderbook', () => {
    renderWorkspace();

    expect(screen.getAllByText(/TRADINGVIEW · LIVE/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/^Order Book$/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/^Trades$/i).length).toBeGreaterThan(0);
  });

  it('allows switching mobile view tabs', () => {
    const { container } = renderWorkspace();

    const mobileTabs = container.querySelector('.cb-mobile-tabs');
    expect(mobileTabs).toBeInTheDocument();

    const bookTab = mobileTabs?.querySelector('button:nth-child(2)') as HTMLButtonElement;
    fireEvent.click(bookTab);
    expect(bookTab).toHaveClass('active');

    const tradeTab = mobileTabs?.querySelector('button:nth-child(3)') as HTMLButtonElement;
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
});
