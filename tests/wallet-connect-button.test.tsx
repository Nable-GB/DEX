import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { WalletConnectButton } from '@/components/wallet-connect-button';

const mockConnect = vi.fn().mockResolvedValue([{ accounts: [{ address: '0x123' }], chains: [{ id: 421614 }] }]);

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
    connect: mockConnect,
    disconnect: vi.fn(),
    setChain: vi.fn(),
  }),
}));

describe('WalletConnectButton', () => {
  it('renders while the connector has not selected a chain', () => {
    render(<WalletConnectButton />);

    expect(screen.getByRole('button', { name: /connect wallet/i })).toBeInTheDocument();
  });

  it('calls connector.connect with chainId 421614 when Connect Wallet is clicked', async () => {
    const { fireEvent } = await import('@testing-library/react');
    render(<WalletConnectButton />);

    const btn = screen.getByRole('button', { name: /connect wallet/i });
    fireEvent.click(btn);

    expect(mockConnect).toHaveBeenCalledWith({ chainId: 421614 });
  });
});
