export interface LeaderboardRow {
  address: string;
  realizedPnl: number | null;
  perpVolume: number | null;
}

export type AsyncData<T> =
  | { status: 'loading'; data: null; error: null }
  | { status: 'ready'; data: T; error: null }
  | { status: 'empty'; data: T; error: null }
  | { status: 'error'; data: null; error: string };

export function finiteNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function normalizeLeaderboardRows(rows: unknown): LeaderboardRow[] {
  if (!Array.isArray(rows)) return [];
  return rows.flatMap((candidate) => {
    if (!candidate || typeof candidate !== 'object') return [];
    const row = candidate as Record<string, unknown>;
    const address = typeof row.address === 'string' ? row.address.trim() : '';
    if (!address) return [];
    return [{
      address,
      realizedPnl: finiteNumber(row.realized_pnl),
      perpVolume: finiteNumber(row.perp_volume),
    }];
  });
}

export function formatUsd(value: unknown, maximumFractionDigits = 2): string {
  const parsed = finiteNumber(value);
  if (parsed === null) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits,
  }).format(parsed);
}
