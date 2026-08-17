'use client';

import React, { ReactNode } from 'react';
import { OrderlyConfigProvider } from '@orderly.network/hooks';

interface OrderlyProviderWrapperProps {
  children: ReactNode;
}

export function OrderlyProviderWrapper({ children }: OrderlyProviderWrapperProps) {
  return (
    <OrderlyConfigProvider
      brokerId="demo"
      brokerName="Verichain"
      networkId="testnet"
    >
      {children}
    </OrderlyConfigProvider>
  );
}

