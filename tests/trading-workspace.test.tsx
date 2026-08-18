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

describe('Trading Workspace', () => {
  it('renders the testnet safeguard banner clearly', () => {
    renderWorkspace();
    expect(
      screen.getByText(/ORDERLY TESTNET · ARBITRUM SEPOLIA/i)
    ).toBeInTheDocument();
  });

  it('lets a Trader select a supported market from the sidebar', () => {
    renderWorkspace();

    const btcRows = screen.getAllByText('BTC');
    expect(btcRows.length).toBeGreaterThan(0);
    fireEvent.click(btcRows[0]);

    expect(screen.getAllByText(/BTC-PERP/i).length).toBeGreaterThan(0);
  });

  it('allows toggling between Buy and Sell in order form', () => {
    renderWorkspace();

    const sellBtns = screen.getAllByRole('button', { name: /^Sell$/i });
    expect(sellBtns.length).toBeGreaterThan(0);
    fireEvent.click(sellBtns[0]);

    expect(sellBtns[0]).toHaveClass('active');
  });

  it('renders TradingView Pro chart and orderbook headers', () => {
    renderWorkspace();

    expect(screen.getAllByText(/TRADINGVIEW · LIVE/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/^Order book$/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/^Last trades$/i).length).toBeGreaterThan(0);
  });

  it('allows switching mobile view tabs', () => {
    const { container } = renderWorkspace();

    const mobileTabs = container.querySelector('.mobile-pro-tabs');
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
});
