import type { Metadata } from 'next';
import './globals.css';
import { OrderlyProviderWrapper } from '@/components/orderly-provider';

export const metadata: Metadata = {
  title: 'Verichain | Self-Custodial Perpetual Futures',
  description: 'Self-custodial perpetual futures trading interface built on Orderly Network testnet (Arbitrum Sepolia).',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <OrderlyProviderWrapper>{children}</OrderlyProviderWrapper>
      </body>
    </html>
  );
}

