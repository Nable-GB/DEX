'use client';

import { useEffect, useState } from 'react';
import { useAccount, useWalletConnector } from '@orderly.network/hooks';
import { AccountStatusEnum, ARBITRUM_TESTNET_CHAINID } from '@orderly.network/types';
import { AlertTriangle, Check, ChevronDown, Coins, Copy, ExternalLink, LogOut, Wallet } from 'lucide-react';

export function WalletConnectButton() {
  const { account, state } = useAccount();
  const connector = useWalletConnector();
  const [message, setMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const isConnected = state.status > AccountStatusEnum.NotConnected && !!state.address;
  const isWrongChain = connector.connectedChain != null && Number(connector.connectedChain.id) !== ARBITRUM_TESTNET_CHAINID;
  const needsKey = isConnected && state.status < AccountStatusEnum.SignedIn;

  useEffect(() => {
    const wallet = connector.wallet;
    const address = wallet?.accounts[0]?.address;
    const chain = connector.connectedChain ?? wallet?.chains[0];
    if (!wallet || !address || !chain || state.address === address) return;
    const chainIdNum = typeof chain.id === 'string' ? parseInt(chain.id, 16) || Number(chain.id) : (chain.id ?? ARBITRUM_TESTNET_CHAINID);
    account.setAddress(address, {
      provider: wallet.provider,
      chain: {
        id: chainIdNum || ARBITRUM_TESTNET_CHAINID,
        namespace: 'evm' as any,
      },
      wallet: { name: wallet.label },
    });
  }, [account, connector.connectedChain, connector.wallet, state.address]);

  const connect = async () => {
    setMessage(null);
    try {
      const [wallet] = await connector.connect({ chainId: ARBITRUM_TESTNET_CHAINID });
      const address = wallet?.accounts[0]?.address;
      const chain = wallet?.chains[0] ?? connector.connectedChain;
      if (wallet && address) {
        const chainIdNum = chain?.id ? (typeof chain.id === 'string' ? parseInt(chain.id, 16) || Number(chain.id) : chain.id) : ARBITRUM_TESTNET_CHAINID;
        await account.setAddress(address, {
          provider: wallet.provider,
          chain: {
            id: chainIdNum || ARBITRUM_TESTNET_CHAINID,
            namespace: 'evm' as any,
          },
          wallet: { name: wallet.label },
        });
      }
    } catch (error) {
      if (error && typeof error === 'object' && 'message' in error && (error.message === 'user reject' || (error as any).message?.includes('reject'))) {
        return;
      }
      setMessage(error instanceof Error ? error.message : 'Wallet connection was rejected.');
    }
  };

  const enableTrading = async () => {
    setMessage(null);
    try {
      if (state.status === AccountStatusEnum.NotSignedIn) await account.createAccount();
      await account.createOrderlyKey(30);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Trading signature was rejected.');
    }
  };

  const disconnect = async () => {
    account.disconnect();
    if (connector.wallet) await connector.disconnect({ label: connector.wallet.label });
    setOpen(false);
  };

  return <div className="header-wallet-group">
    <button className="network-pill-selector" onClick={() => connector.setChain({ chainId: ARBITRUM_TESTNET_CHAINID })} title="Network: Arbitrum Sepolia">
      <span className="chain-avatar arb"><span className="chain-dot" /></span><span className="chain-name">Arbitrum Sepolia</span>{isWrongChain && <span className="network-alert-badge">Wrong Net</span>}
    </button>
    {!isConnected ? <button onClick={connect} disabled={connector.connecting} className="pancake-btn connect-btn" id="connect-wallet-btn"><Wallet size={16} />{connector.connecting ? 'Connecting…' : 'Connect Wallet'}</button>
      : isWrongChain ? <button onClick={() => connector.setChain({ chainId: ARBITRUM_TESTNET_CHAINID })} className="pancake-btn warning-btn"><AlertTriangle size={15} />Switch Network</button>
      : needsKey ? <button onClick={enableTrading} className="pancake-btn action-btn">Enable Trading</button>
      : <div className="wallet-dropdown-wrapper">
        <button className="pancake-btn connected-btn" onClick={() => setOpen((value) => !value)}><span className="wallet-avatar-bubble">{state.address?.slice(2, 4)}</span><span>{state.address?.slice(0, 6)}…{state.address?.slice(-4)}</span><ChevronDown size={14} /></button>
        {open && <div className="pancake-dropdown-menu"><div className="dropdown-header"><div className="net-tag">Arbitrum Sepolia Testnet</div><div className="address-row"><code>{state.address?.slice(0, 8)}…{state.address?.slice(-6)}</code><button onClick={() => { if (state.address) navigator.clipboard.writeText(state.address); setCopied(true); }} title="Copy address">{copied ? <Check size={14} /> : <Copy size={14} />}</button></div></div><div className="dropdown-links"><a href="/portfolio"><Coins size={14} />Faucet & Deposit</a><a href={`https://sepolia.arbiscan.io/address/${state.address}`} target="_blank" rel="noreferrer"><ExternalLink size={14} />View on Arbiscan</a></div><button className="disconnect-btn" onClick={disconnect}><LogOut size={14} />Disconnect</button></div>}
      </div>}
    {message && <span className="dex-inline-error" role="alert">{message}</span>}
  </div>;
}
