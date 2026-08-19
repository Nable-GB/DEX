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

describe('Verichain B2B SaaS Storefront', () => {
  it('switches navigation between Trade, Products, and Pricing views', () => {
    renderWorkspace();

    // Click on Products tab
    const productsNavBtn = screen.getByRole('button', { name: /^Products$/i });
    fireEvent.click(productsNavBtn);

    expect(screen.getByText(/White-Label Perpetual DEX/i)).toBeInTheDocument();
    expect(screen.getByText(/Trading Widget & SDK/i)).toBeInTheDocument();
    expect(screen.getByText(/Institutional REST & WebSocket APIs/i)).toBeInTheDocument();

    // Click on Pricing tab
    const pricingNavBtn = screen.getByRole('button', { name: /^Pricing & SaaS$/i });
    fireEvent.click(pricingNavBtn);

    expect(screen.getAllByText(/Starter Tier/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Growth Tier/i)).toBeInTheDocument();
    expect(screen.getByText(/Enterprise Tier/i)).toBeInTheDocument();
    expect(screen.getByText(/Interactive Revenue Share Calculator/i)).toBeInTheDocument();
  });

  it('interacts with the live White-Label DEX simulator in Products view', () => {
    renderWorkspace();

    // Go to Products
    fireEvent.click(screen.getByRole('button', { name: /^Products$/i }));

    const brandInput = screen.getByPlaceholderText(/Brand Name/i);
    fireEvent.change(brandInput, { target: { value: 'HyperDEX' } });

    expect(screen.getByText('HyperDEX')).toBeInTheDocument();
  });

  it('calculates projected revenue share in the Pricing ROI Calculator', () => {
    renderWorkspace();

    // Go to Pricing
    fireEvent.click(screen.getByRole('button', { name: /^Pricing & SaaS$/i }));

    expect(screen.getByText(/ESTIMATED NET MONTHLY PROFIT/i)).toBeInTheDocument();

    // Switch to Starter Tier button in calculator
    const starterCalcBtn = screen.getByRole('button', { name: /Starter \(80% Rebate\)/i });
    fireEvent.click(starterCalcBtn);
    expect(starterCalcBtn).toHaveClass('active');
  });

  it('opens and completes the Smart SaaS Onboarding Modal with Sandbox API key', () => {
    renderWorkspace();

    // Click SaaS Solutions button in header
    const solutionsBtn = screen.getByRole('button', { name: /SaaS Solutions/i });
    fireEvent.click(solutionsBtn);

    expect(screen.getByText(/Get Started with Verichain B2B/i)).toBeInTheDocument();

    // Fill form
    const companyInput = screen.getByPlaceholderText(/e.g. Acme Wallet/i);
    fireEvent.change(companyInput, { target: { value: 'Solana Labs' } });

    const contactInput = screen.getByPlaceholderText(/@yourtelegram/i);
    fireEvent.change(contactInput, { target: { value: '@solanadev' } });

    // Submit form
    const submitBtn = screen.getByRole('button', { name: /Submit & Generate API Key/i });
    fireEvent.click(submitBtn);

    // Verify confirmation and sandbox key issuance
    expect(screen.getByText(/Onboarding Request Received!/i)).toBeInTheDocument();
    expect(screen.getByText(/Testnet Sandbox API Key \(Active\)/i)).toBeInTheDocument();
    expect(screen.getByText(/veri_test_/i)).toBeInTheDocument();
  });
});
