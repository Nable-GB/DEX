import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { TradingWorkspace } from '@/components/trading-workspace';

const push = vi.fn();
let liveMarkets: any[] = [];

vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/hooks/use-orderly-klines', () => ({ useOrderlyKlines: () => ({ data: [], error: null, isLoading: false }) }));
vi.mock('@orderly.network/hooks', async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>();
  return {
    ...actual,
    MarketsType: { ALL: 2 },
    useMarkets: () => [liveMarkets, {}],
    useTickerStream: () => undefined,
    useFundingRate: () => undefined,
    useQuery: () => ({ data: { rows: [] }, error: undefined, isLoading: false }),
    useOrderbookStream: () => [{ asks: [], bids: [] }],
    useMarketTradeStream: () => ({ data: [], isLoading: false }),
    useAccount: () => ({ state: { status: 0 }, account: {} }),
    useCollateral: () => ({ freeCollateral: 0 }),
    useWalletConnector: () => ({ connect: vi.fn(), connecting: false }),
    useLeverage: () => ({ curLeverage: 10, update: vi.fn(), isLoading: false }),
    useOrderEntry: () => ({ setValues: vi.fn(), submit: vi.fn(), isMutating: false }),
    usePositionStream: () => [{ rows: [] }, {}, { isLoading: false }],
    useOrderStream: () => [[], { isLoading: false, cancelOrder: vi.fn() }],
    usePortfolio: () => ({ totalValue: null, freeCollateral: { toString: () => '0' }, totalCollateral: { toString: () => '0' }, unsettledPnL: 0, holding: [] }),
    usePositionClose: () => ({ submit: vi.fn(), isMutating: false }),
    useDeposit: () => ({ balance: '0', allowance: '0', approve: vi.fn(), deposit: vi.fn(), setQuantity: vi.fn() }),
    useWithdraw: () => ({ availableBalance: '0', withdraw: vi.fn() }),
  };
});

const market = {
  symbol: 'PERP_BTC_USDC', mark_price: 65000, index_price: 65000,
  '24h_open': 64000, '24h_close': 65000, '24h_high': 66000, '24h_low': 63000,
  '24h_volume': 100, '24h_amount': 6500000, '24h_volumn': 100,
  change: 0.015, open_interest: 1000000, openInterest: 1000000,
  leverage: 50, isRwa: false, isPreTge: false, isFavorite: false,
};

describe('live trading workspace states', () => {
  beforeEach(() => { push.mockReset(); liveMarkets = []; });

  it('shows loading without substituting a local catalog', () => {
    render(<TradingWorkspace initialSymbol="PERP_BTC_USDC" />);
    expect(screen.getByText('Loading Orderly markets')).toBeInTheDocument();
    expect(screen.getByText(/No local catalog is substituted/i)).toBeInTheDocument();
  });

  it('shows market-not-found for an invalid deep link', () => {
    liveMarkets = [market];
    render(<TradingWorkspace initialSymbol="PERP_UNKNOWN_USDC" />);
    expect(screen.getByText('Market not found')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Open BTC/i }));
    expect(push).toHaveBeenCalledWith('/trade/PERP_BTC_USDC');
  });

  it('renders four terminal tasks for a valid live market', () => {
    liveMarkets = [market];
    render(<TradingWorkspace initialSymbol="PERP_BTC_USDC" />);
    expect(screen.getAllByText('Order Book').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Buy / Long').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Positions').length).toBeGreaterThan(0);
    expect(screen.queryByText(/Demo Equity/i)).not.toBeInTheDocument();
  });

  it('opens search over the live catalog', () => {
    liveMarkets = [market];
    render(<TradingWorkspace initialSymbol="PERP_BTC_USDC" />);
    fireEvent.click(screen.getByTitle('Search markets (⌘K)'));
    expect(screen.getByPlaceholderText(/Search 30\+ perpetual markets/i)).toBeInTheDocument();
    expect(screen.getAllByText(/BTC \/ USDC/i).length).toBeGreaterThan(0);
  });

  it('renders contextual Connect Wallet CTA in order entry when disconnected', () => {
    liveMarkets = [market];
    render(<TradingWorkspace initialSymbol="PERP_BTC_USDC" />);
    expect(screen.getByRole('button', { name: /Connect Wallet to Trade/i })).toBeInTheDocument();
  });
});
