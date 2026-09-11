import type { NextConfig } from 'next';
import path from 'node:path';
import { getDexConfig, validateProductionConfig } from './lib/dex/config';

if (process.env.VERCEL_ENV === 'production') {
  validateProductionConfig(getDexConfig());
}

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve('.'),
  },
  transpilePackages: [
    '@orderly.network/react-app',
    '@orderly.network/hooks',
    '@orderly.network/ui',
    '@orderly.network/wallet-connector',
  ],
};

export default nextConfig;
