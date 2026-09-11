export type FundingStage = 'idle' | 'quoting' | 'quoted' | 'approving' | 'submitting' | 'confirming' | 'complete' | 'error';

export interface FundingState {
  stage: FundingStage;
  quoteExpiresAt?: number;
  transactionHash?: string;
  message?: string;
}

export type FundingEvent =
  | { type: 'QUOTE_REQUESTED' }
  | { type: 'QUOTE_RECEIVED'; expiresAt: number }
  | { type: 'APPROVAL_REQUESTED' }
  | { type: 'TRANSACTION_SUBMITTED'; hash?: string }
  | { type: 'COLLATERAL_DETECTED' }
  | { type: 'FAILED'; message: string }
  | { type: 'RESET' };

export function isQuoteExpired(expiresAt: number | undefined, now = Date.now()) {
  return expiresAt === undefined || !Number.isFinite(expiresAt) || expiresAt <= now;
}

export function fundingReducer(state: FundingState, event: FundingEvent): FundingState {
  switch (event.type) {
    case 'QUOTE_REQUESTED': return { stage: 'quoting' };
    case 'QUOTE_RECEIVED': return { stage: 'quoted', quoteExpiresAt: event.expiresAt };
    case 'APPROVAL_REQUESTED': return { ...state, stage: 'approving' };
    case 'TRANSACTION_SUBMITTED': return { ...state, stage: 'confirming', transactionHash: event.hash };
    case 'COLLATERAL_DETECTED': return { ...state, stage: 'complete' };
    case 'FAILED': return { ...state, stage: 'error', message: event.message };
    case 'RESET': return { stage: 'idle' };
  }
}
