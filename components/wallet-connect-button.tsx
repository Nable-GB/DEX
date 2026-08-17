'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAccount } from '@orderly.network/hooks';
import { AccountStatusEnum, ARBITRUM_TESTNET_CHAINID, ARBITRUM_TESTNET_CHAINID_HEX } from '@orderly.network/types';
import { Wallet, Check, Copy, ExternalLink, AlertTriangle, LogOut, ChevronDown, Settings, Layers } from 'lucide-react';

export function WalletConnectButton() {
  const { account, state } = useAccount();
  const [currentChainId, setCurrentChainId] = useState<number | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Check connected chain in browser
  const checkChain = useCallback(async () => {
    if (typeof window !== 'undefined' && (window as any).ethereum) {
      try {
        const hexChain = await (window as any).ethereum.request({ method: 'eth_chainId' });
        setCurrentChainId(parseInt(hexChain, 16));
      } catch (err) {
        console.error('Error checking chain:', err);
      }
    }
  }, []);

  useEffect(() => {
    checkChain();
    if (typeof window !== 'undefined' && (window as any).ethereum) {
      const handleChainChanged = (hexChain: string) => {
        setCurrentChainId(parseInt(hexChain, 16));
      };
      (window as any).ethereum.on?.('chainChanged', handleChainChanged);
      (window as any).ethereum.on?.('accountsChanged', (accounts: string[]) => {
        if (accounts.length > 0) {
          account.setAddress(accounts[0], {
            provider: (window as any).ethereum,
            chain: { id: ARBITRUM_TESTNET_CHAINID, namespace: 'evm' as any },
            wallet: { name: 'EVM Wallet' },
          });
        } else {
          account.disconnect();
        }
      });
      return () => {
        (window as any).ethereum.removeListener?.('chainChanged', handleChainChanged);
      };
    }
  }, [account, checkChain]);

  // Connect EVM wallet
  const handleConnect = async () => {
    if (typeof window === 'undefined' || !(window as any).ethereum) {
      alert('No EVM wallet detected. Please install MetaMask or another EVM wallet extension.');
      return;
    }

    setConnecting(true);
    try {
      const accounts = await (window as any).ethereum.request({
        method: 'eth_requestAccounts',
      });
      if (accounts && accounts.length > 0) {
        await account.setAddress(accounts[0], {
          provider: (window as any).ethereum,
          chain: { id: ARBITRUM_TESTNET_CHAINID, namespace: 'evm' as any },
          wallet: { name: 'EVM Wallet' },
        });
        await checkChain();
      }
    } catch (err: any) {
      console.error('Wallet connect error:', err);
    } finally {
      setConnecting(false);
    }
  };

  // Switch to Arbitrum Sepolia
  const handleSwitchNetwork = async () => {
    if (typeof window === 'undefined' || !(window as any).ethereum) return;
    try {
      await (window as any).ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: ARBITRUM_TESTNET_CHAINID_HEX }],
      });
      await checkChain();
    } catch (switchError: any) {
      if (switchError.code === 4902) {
        try {
          await (window as any).ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: ARBITRUM_TESTNET_CHAINID_HEX,
                chainName: 'Arbitrum Sepolia Testnet',
                nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
                rpcUrls: ['https://sepolia-rollup.arbitrum.io/rpc'],
                blockExplorerUrls: ['https://sepolia.arbiscan.io'],
              },
            ],
          });
          await checkChain();
        } catch (addError) {
          console.error('Add chain error:', addError);
        }
      }
    }
  };

  // Initialize Orderly trading key
  const handleCreateKey = async () => {
    setConnecting(true);
    try {
      if (state.status === AccountStatusEnum.NotSignedIn) {
        await account.createAccount();
      }
      await account.createOrderlyKey(30);
    } catch (err) {
      console.error('Key creation error:', err);
    } finally {
      setConnecting(false);
    }
  };

  const handleCopy = () => {
    if (state.address) {
      navigator.clipboard.writeText(state.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const isWrongChain = currentChainId !== null && currentChainId !== ARBITRUM_TESTNET_CHAINID;
  const isConnected = state.status > AccountStatusEnum.NotConnected && !!state.address;
  const needsKey = isConnected && (state.status === AccountStatusEnum.Connected || state.status === AccountStatusEnum.NotSignedIn);

  return (
    <div className="header-wallet-group">
      {/* PancakeSwap Style Network Pill */}
      <div className="network-pill-selector" onClick={isWrongChain ? handleSwitchNetwork : undefined} title="Network: Arbitrum Sepolia">
        <div className="chain-avatar arb">
          <span className="chain-dot" />
        </div>
        <span className="chain-name">Arbitrum Sepolia</span>
        {isWrongChain && <span className="network-alert-badge">Wrong Net</span>}
      </div>

      {!isConnected ? (
        <button
          onClick={handleConnect}
          disabled={connecting}
          className="pancake-btn connect-btn"
          id="connect-wallet-btn"
        >
          <Wallet size={16} />
          <span>{connecting ? 'Connecting...' : 'Connect Wallet'}</span>
        </button>
      ) : isWrongChain ? (
        <button
          onClick={handleSwitchNetwork}
          className="pancake-btn warning-btn"
          title="Switch to Arbitrum Sepolia Testnet"
        >
          <AlertTriangle size={15} />
          <span>Switch Network</span>
        </button>
      ) : needsKey ? (
        <button
          onClick={handleCreateKey}
          disabled={connecting}
          className="pancake-btn action-btn"
          title="Sign session key to enable self-custodial trading"
        >
          <span>{connecting ? 'Signing...' : 'Enable Trading'}</span>
        </button>
      ) : (
        <div className="wallet-dropdown-wrapper">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="pancake-btn connected-btn"
            id="trader-account-btn"
          >
            <div className="wallet-avatar-bubble">
              <span className="avatar-letter">{state.address?.slice(2, 4)}</span>
            </div>
            <span className="user-short-address">{`${state.address?.slice(0, 6)}...${state.address?.slice(-4)}`}</span>
            <ChevronDown size={14} />
          </button>

          {dropdownOpen && (
            <div className="pancake-dropdown-menu">
              <div className="dropdown-header">
                <div className="net-tag">Arbitrum Sepolia Testnet</div>
                <div className="address-row">
                  <code>{`${state.address?.slice(0, 6)}...${state.address?.slice(-4)}`}</code>
                  <button onClick={handleCopy} title="Copy Address">
                    {copied ? <Check size={14} className="text-green" /> : <Copy size={14} />}
                  </button>
                </div>
              </div>
              <div className="dropdown-links">
                <a
                  href={`https://sepolia.arbiscan.io/address/${state.address}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink size={14} />
                  <span>View on Arbiscan</span>
                </a>
                <a
                  href="https://faucet.quicknode.com/arbitrum/sepolia"
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink size={14} />
                  <span>Get Testnet ETH / Faucet</span>
                </a>
              </div>
              <button
                onClick={() => {
                  account.disconnect();
                  setDropdownOpen(false);
                }}
                className="disconnect-btn"
              >
                <LogOut size={14} />
                <span>Disconnect</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
