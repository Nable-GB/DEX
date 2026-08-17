import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: [
    '@orderly.network/react-app',
    '@orderly.network/hooks',
    '@orderly.network/ui',
    '@orderly.network/wallet-connector',
  ],
};

export default nextConfig;
