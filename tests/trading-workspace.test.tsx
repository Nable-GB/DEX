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
      screen.getByText(/TESTNET · ARBITRUM SEPOLIA/i)
    ).toBeInTheDocument();
  });

  it('lets a Trader select a supported Perpetual Market', () => {
    renderWorkspace();

    const solBtn = screen.getByRole('tab', { name: /SOL\/USDC/i });
    fireEvent.click(solBtn);

    expect(screen.getByRole('heading', { name: /SOL\/USDC/i })).toBeInTheDocument();
  });

  it('allows toggling between Long and Short in order form', () => {
    renderWorkspace();

    const shortBtn = screen.getByRole('button', { name: /Short \/ Sell/i });
    fireEvent.click(shortBtn);

    expect(shortBtn).toHaveClass('active');
  });

  it('allows switching order types between Market and Limit', () => {
    renderWorkspace();

    const limitBtn = screen.getByRole('button', { name: /Limit Order/i });
    fireEvent.click(limitBtn);

    expect(limitBtn).toHaveClass('active');
    expect(screen.getByText(/Limit Price/i)).toBeInTheDocument();
  });


  it('adjusts leverage slider within market bounds', () => {
    renderWorkspace();

    const sliders = screen.getAllByRole('slider') as HTMLInputElement[];
    fireEvent.change(sliders[0], { target: { value: '25' } });

    expect(screen.getAllByText('25×').length).toBeGreaterThan(0);
  });

  it('allows switching mobile view tabs', () => {
    const { container } = renderWorkspace();

    const mobileTabs = container.querySelector('.mobile-task-tabs');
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
    fireEvent.click(assetsTabs[0]);
    expect(assetsTabs[0]).toHaveClass('active');
  });
});



