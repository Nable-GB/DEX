import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { WalletConnectButton } from '@/components/wallet-connect-button';

vi.mock('@orderly.network/hooks', () => ({
  useAccount: () => ({
    account: { disconnect: vi.fn(), setAddress: vi.fn(), createAccount: vi.fn(), createOrderlyKey: vi.fn() },
    state: { status: 0, address: undefined },
  }),
  // The wallet connector has no selected chain until a wallet is connected.
  useWalletConnector: () => ({
    connectedChain: undefined,
    wallet: undefined,
    connecting: false,
    connect: vi.fn(),
    disconnect: vi.fn(),
    setChain: vi.fn(),
  }),
}));

describe('WalletConnectButton', () => {
  it('renders while the connector has not selected a chain', () => {
    render(<WalletConnectButton />);

    expect(screen.getByRole('button', { name: /connect wallet/i })).toBeInTheDocument();
  });
});
