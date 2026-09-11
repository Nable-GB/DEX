'use client';

import React, { ReactNode } from 'react';
import { OrderlyConfigProvider } from '@orderly.network/hooks';
import { WalletConnectorProvider } from '@orderly.network/wallet-connector';
import injectedModule from '@web3-onboard/injected-wallets';
import walletConnectModule from '@web3-onboard/walletconnect';
import { dexConfig } from '@/lib/dex/config';

interface OrderlyProviderWrapperProps {
  children: ReactNode;
}

export function OrderlyProviderWrapper({ children }: OrderlyProviderWrapperProps) {
  const evmInitial = React.useMemo(() => {
    const wallets = [injectedModule()];
    if (dexConfig.reownProjectId) {
      wallets.push(walletConnectModule({
        projectId: dexConfig.reownProjectId,
        requiredChains: [421614],
        dappUrl: typeof window !== 'undefined' ? window.location.origin : 'https://verichain-dex-neon.vercel.app',
      }) as ReturnType<typeof injectedModule>);
    }

    return {
      options: {
        wallets,
        chains: [{
          id: '0x66eee',
          token: 'ETH',
          label: 'Arbitrum Sepolia',
          rpcUrl: 'https://sepolia-rollup.arbitrum.io/rpc',
        }],
        appMetadata: {
          name: dexConfig.brokerName,
          description: 'Self-custodial perpetual futures on Orderly Testnet',
          icon: '/favicon.ico',
        },
      },
    };
  }, []);

  return (
    <WalletConnectorProvider evmInitial={evmInitial}>
      <OrderlyConfigProvider
        brokerId={dexConfig.brokerId}
        brokerName={dexConfig.brokerName}
        networkId={dexConfig.networkId}
      >
        {children}
      </OrderlyConfigProvider>
    </WalletConnectorProvider>
  );
}
