import { describe, expect, it } from 'vitest';
import { getDexConfig, validateProductionConfig } from '@/lib/dex/config';
import { finiteNumber, normalizeLeaderboardRows } from '@/lib/dex/adapters';
import { buildLeaderboardPath } from '@/lib/dex/leaderboard';
import { normalizeKlines } from '@/lib/dex/klines';
import { toMarketInfo } from '@/lib/dex/markets';
import { fundingReducer, isQuoteExpired } from '@/lib/dex/funding-state';

describe('DEX configuration', () => {
  it('uses safe testnet placeholders outside production', () => {
    const config = getDexConfig({});

    expect(config.networkId).toBe('testnet');
    expect(config.brokerId).toBe('demo');
    expect(config.isConfigured).toBe(false);
  });

  it('rejects placeholder configuration for production', () => {
    expect(() =>
      validateProductionConfig({
        brokerId: 'demo',
        brokerName: 'Verichain',
        networkId: 'testnet',
        reownProjectId: '',
        isConfigured: false,
      })
    ).toThrow(/broker id/i);
  });
});

describe('DEX data adapters', () => {
  it('never exposes NaN or infinity as financial data', () => {
    expect(finiteNumber('42.5')).toBe(42.5);
    expect(finiteNumber('not-a-number')).toBeNull();
    expect(finiteNumber(Infinity)).toBeNull();
  });

  it('normalizes valid leaderboard rows and drops invalid rows', () => {
    expect(
      normalizeLeaderboardRows([
        { address: '0xabc', realized_pnl: '12.5', perp_volume: 100 },
        { address: '', realized_pnl: 1, perp_volume: 2 },
      ])
    ).toEqual([{ address: '0xabc', realizedPnl: 12.5, perpVolume: 100 }]);
  });

  it('drops malformed kline records instead of fabricating candles', () => {
    expect(normalizeKlines({ rows: [
      { start_timestamp: 1000, open: 1, high: 3, low: 1, close: 2, volume: 9 },
      { start_timestamp: 2000, open: 'bad', high: 3, low: 1, close: 2, volume: 9 },
    ] })).toEqual([{ timestamp: 1000, open: 1, high: 3, low: 1, close: 2, volume: 9 }]);
  });

  it('normalizes only finite live markets', () => {
    expect(toMarketInfo({ symbol: 'PERP_BTC_USDC', mark_price: 65000, change: .01, leverage: 50, isRwa: false, isPreTge: false, '24h_high': 66000, '24h_low': 64000, '24h_amount': 1000, open_interest: 500 } as any)?.base).toBe('BTC');
    expect(toMarketInfo({ symbol: 'PERP_BAD_USDC', mark_price: Number.NaN } as any)).toBeNull();
  });
});

describe('leaderboard request contract', () => {
  it('scopes rankings to the configured broker and requested period', () => {
    const path = buildLeaderboardPath({
      brokerId: 'verichain',
      startDate: '2026-08-21',
      endDate: '2026-08-27',
      page: 1,
      size: 25,
      sort: 'descending_realized_pnl',
      address: '0xabc',
    });

    expect(path).toBe(
      '/v1/broker/leaderboard/daily?start_date=2026-08-21&end_date=2026-08-27&page=1&size=25&broker_id=verichain&sort=descending_realized_pnl&address=0xabc&aggregateBy=address'
    );
  });
});

describe('funding transaction contract', () => {
  it('expires quotes at their server deadline', () => {
    expect(isQuoteExpired(1_100, 1_000)).toBe(false);
    expect(isQuoteExpired(1_000, 1_000)).toBe(true);
    expect(isQuoteExpired(undefined, 1_000)).toBe(true);
  });

  it('tracks approval, submission, confirmation and failure without secrets', () => {
    let state = fundingReducer({ stage: 'idle' }, { type: 'QUOTE_RECEIVED', expiresAt: 2_000 });
    state = fundingReducer(state, { type: 'APPROVAL_REQUESTED' });
    state = fundingReducer(state, { type: 'TRANSACTION_SUBMITTED', hash: '0xabc' });
    expect(state).toMatchObject({ stage: 'confirming', transactionHash: '0xabc' });
    expect(fundingReducer(state, { type: 'COLLATERAL_DETECTED' }).stage).toBe('complete');
    expect(fundingReducer(state, { type: 'FAILED', message: 'Rejected' })).toMatchObject({ stage: 'error', message: 'Rejected' });
  });
});
