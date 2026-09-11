import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { OrderEntryPanel } from '@/components/order-entry-panel';
import { AccountStatusEnum } from '@orderly.network/types';
import { MarketInfo } from '@/components/market-header';
import React from 'react';

// Mock sound effects
vi.mock('@/lib/sound-effects', () => ({
  sounds: {
    playClick: vi.fn(),
    playTab: vi.fn(),
    playSuccess: vi.fn(),
    playOrderSubmit: vi.fn(),
  },
}));

const mockMarket: MarketInfo = {
  symbol: 'PERP_BTC_USDC',
  displaySymbol: 'BTC-PERP',
  base: 'BTC',
  quote: 'USDC',
  price: 65000,
  change24h: 2.5,
  high24h: 66000,
  low24h: 63500,
  volume24h: 150000000,
  openInterest: 48500000,
  maxLeverage: 100,
  category: 'Crypto',
};

let mockAccountState: any = { status: AccountStatusEnum.NotConnected, address: undefined };
const mockAccount = {
  setAddress: vi.fn().mockResolvedValue({}),
  createAccount: vi.fn().mockResolvedValue({}),
  createOrderlyKey: vi.fn().mockResolvedValue({}),
};
const mockConnect = vi.fn().mockResolvedValue([{ accounts: [{ address: '0x123' }], chains: [{ id: 421614 }] }]);
const mockDeposit = {
  balance: '0',
  allowance: '0',
  approve: vi.fn().mockResolvedValue({}),
  deposit: vi.fn().mockResolvedValue({}),
  setQuantity: vi.fn(),
};
const mockOrderEntry = {
  setValues: vi.fn(),
  submit: vi.fn().mockResolvedValue({ data: { order_id: 998877 } }),
  isMutating: false,
};
const mockLeverage = {
  curLeverage: 10,
  update: vi.fn().mockResolvedValue({}),
  isLoading: false,
};
let mockCollateral = { freeCollateral: 0 };

vi.mock('@orderly.network/hooks', async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>();
  return {
    ...actual,
    useAccount: () => ({ state: mockAccountState, account: mockAccount }),
    useWalletConnector: () => ({ connect: mockConnect, connecting: false }),
    useCollateral: () => mockCollateral,
    useDeposit: () => mockDeposit,
    useOrderEntry: () => mockOrderEntry,
    useLeverage: () => mockLeverage,
  };
});

describe('Order Entry Panel — End-to-End Live Trading Lifecycle', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    mockAccountState = { status: AccountStatusEnum.NotConnected, address: undefined };
    mockCollateral = { freeCollateral: 0 };
    mockDeposit.balance = '0';
  });

  it('Stage 1: Displays "Connect Wallet to Trade" when disconnected and calls wallet connect on click', async () => {
    render(<OrderEntryPanel market={mockMarket} />);

    const ctaBtn = screen.getByRole('button', { name: /Connect Wallet to Trade/i });
    expect(ctaBtn).toBeInTheDocument();

    fireEvent.click(ctaBtn);
    expect(mockConnect).toHaveBeenCalledTimes(1);
  });

  it('Stage 2: Contextual CTA changes to "⚡ Enable Trading (1-Click Sign)" when connected but not signed in', async () => {
    mockAccountState = { status: AccountStatusEnum.Connected, address: '0x1234567890abcdef' };
    render(<OrderEntryPanel market={mockMarket} />);

    const ctaBtn = screen.getByRole('button', { name: /Enable Trading \(1-Click Sign\)/i });
    expect(ctaBtn).toBeInTheDocument();

    fireEvent.click(ctaBtn);
    await waitFor(() => {
      expect(mockAccount.createOrderlyKey).toHaveBeenCalledWith(30);
    });
  });

  it('Stage 3: Displays Inline Faucet Box when Free Collateral is $0', () => {
    mockAccountState = { status: AccountStatusEnum.SignedIn, address: '0x1234567890abcdef' };
    mockCollateral = { freeCollateral: 0 };
    mockDeposit.balance = '0';

    render(<OrderEntryPanel market={mockMarket} />);

    expect(screen.getByText('Testnet Collateral Needed')).toBeInTheDocument();
    expect(screen.getByText('$0.00 Free Margin')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Claim 1,000 Test USDC/i })).toBeInTheDocument();
  });

  it('Stage 4: Transforms Faucet button into "Deposit to Vault" when wallet has test USDC balance', () => {
    mockAccountState = { status: AccountStatusEnum.SignedIn, address: '0x1234567890abcdef' };
    mockCollateral = { freeCollateral: 0 };
    mockDeposit.balance = '1000';

    render(<OrderEntryPanel market={mockMarket} />);

    expect(screen.getByRole('button', { name: /Deposit 1,000 USDC to Vault/i })).toBeInTheDocument();
  });

  it('Stage 5: Validates Minimum Notional ($10 USDC) and provides "Fix to Min" action', () => {
    mockAccountState = { status: AccountStatusEnum.SignedIn, address: '0x1234567890abcdef' };
    mockCollateral = { freeCollateral: 5000 };

    render(<OrderEntryPanel market={mockMarket} />);

    // Enter a very small size (0.00001 BTC * $65,000 = $0.65, which is < $10)
    const amountInput = screen.getByPlaceholderText('0.00');
    fireEvent.change(amountInput, { target: { value: '0.00005' } });

    expect(screen.getByText(/Min order is \$10 USDC/i)).toBeInTheDocument();

    const fixBtn = screen.getByRole('button', { name: /Fix to Min/i });
    fireEvent.click(fixBtn);

    // After fix, size input should be recalculated so notional >= $10
    expect(Number(amountInput.getAttribute('value')) * mockMarket.price).toBeGreaterThanOrEqual(10);
  });

  it('Stage 6: Toggles leverage presets and updates risk assessment level', () => {
    mockAccountState = { status: AccountStatusEnum.SignedIn, address: '0x1234567890abcdef' };
    mockCollateral = { freeCollateral: 5000 };

    render(<OrderEntryPanel market={mockMarket} />);

    // Default 10x is Low Risk
    expect(screen.getByText('Low Risk')).toBeInTheDocument();

    // Click 20x preset
    const btn20x = screen.getByRole('button', { name: '20x' });
    fireEvent.click(btn20x);
    expect(screen.getByText('Moderate')).toBeInTheDocument();

    // Click 50x preset
    const btn50x = screen.getByRole('button', { name: '50x' });
    fireEvent.click(btn50x);
    expect(screen.getByText('High Volatility')).toBeInTheDocument();
  });

  it('Stage 7: Opens TestnetSafeguardModal when Fast Execution is not enabled', () => {
    mockAccountState = { status: AccountStatusEnum.SignedIn, address: '0x1234567890abcdef' };
    mockCollateral = { freeCollateral: 5000 };

    render(<OrderEntryPanel market={mockMarket} />);

    const submitBtn = screen.getByRole('button', { name: /Buy BTC/i });
    fireEvent.click(submitBtn);

    expect(screen.getByText('Testnet Order Safeguard')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Confirm Long/i })).toBeInTheDocument();
  });

  it('Stage 8: Submits directly to Orderly CLOB when 1-Click Fast Execution is active in localStorage', async () => {
    localStorage.setItem('verichain_fast_execution', 'true');
    mockAccountState = { status: AccountStatusEnum.SignedIn, address: '0x1234567890abcdef' };
    mockCollateral = { freeCollateral: 5000 };

    render(<OrderEntryPanel market={mockMarket} />);

    const submitBtn = screen.getByRole('button', { name: /Buy BTC/i });
    fireEvent.click(submitBtn);

    // Should NOT show modal, should directly call submit
    expect(screen.queryByText('Testnet Order Safeguard')).not.toBeInTheDocument();
    await waitFor(() => {
      expect(mockOrderEntry.submit).toHaveBeenCalled();
    });
  });
});
