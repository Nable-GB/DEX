export type DexNetworkId = 'testnet';

export interface DexConfig {
  brokerId: string;
  brokerName: string;
  networkId: DexNetworkId;
  reownProjectId: string;
  isConfigured: boolean;
}

type PublicEnvironment = Partial<Record<
  | 'NEXT_PUBLIC_ORDERLY_BROKER_ID'
  | 'NEXT_PUBLIC_ORDERLY_BROKER_NAME'
  | 'NEXT_PUBLIC_ORDERLY_NETWORK_ID'
  | 'NEXT_PUBLIC_REOWN_PROJECT_ID',
  string | undefined
>>;

export function getDexConfig(environment: PublicEnvironment = process.env as PublicEnvironment): DexConfig {
  const brokerId = environment.NEXT_PUBLIC_ORDERLY_BROKER_ID?.trim() || 'demo';
  const brokerName = environment.NEXT_PUBLIC_ORDERLY_BROKER_NAME?.trim() || 'Verichain';
  const reownProjectId = environment.NEXT_PUBLIC_REOWN_PROJECT_ID?.trim() || '';
  const networkId = 'testnet' as const;

  return {
    brokerId,
    brokerName,
    networkId,
    reownProjectId,
    isConfigured: brokerId !== 'demo' && brokerId !== 'YOUR_BROKER_ID' && reownProjectId.length > 0,
  };
}

export function validateProductionConfig(config: DexConfig): DexConfig {
  if (!config.brokerId || config.brokerId === 'demo' || config.brokerId === 'YOUR_BROKER_ID') {
    throw new Error('A registered Orderly broker ID is required for production.');
  }
  if (!config.reownProjectId) {
    throw new Error('A Reown project ID is required for production WalletConnect support.');
  }
  return config;
}

export function getEffectiveBrokerId(config: DexConfig): string {
  // If broker is unset or placeholder, fallback to Orderly standard testnet broker
  if (!config.brokerId || config.brokerId === 'YOUR_BROKER_ID') {
    return 'demo';
  }
  return config.brokerId;
}

export const dexConfig = getDexConfig({
  NEXT_PUBLIC_ORDERLY_BROKER_ID: process.env.NEXT_PUBLIC_ORDERLY_BROKER_ID,
  NEXT_PUBLIC_ORDERLY_BROKER_NAME: process.env.NEXT_PUBLIC_ORDERLY_BROKER_NAME,
  NEXT_PUBLIC_ORDERLY_NETWORK_ID: process.env.NEXT_PUBLIC_ORDERLY_NETWORK_ID,
  NEXT_PUBLIC_REOWN_PROJECT_ID: process.env.NEXT_PUBLIC_REOWN_PROJECT_ID,
});
