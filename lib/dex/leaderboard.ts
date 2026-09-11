export type LeaderboardSort = 'descending_realized_pnl' | 'descending_perp_volume';

export interface LeaderboardRequest {
  brokerId: string;
  startDate: string;
  endDate: string;
  page: number;
  size: number;
  sort: LeaderboardSort;
  address?: string;
}

export function buildLeaderboardPath(request: LeaderboardRequest): string {
  const params = new URLSearchParams();
  params.set('start_date', request.startDate);
  params.set('end_date', request.endDate);
  params.set('page', String(request.page));
  params.set('size', String(request.size));
  params.set('broker_id', request.brokerId);
  params.set('sort', request.sort);
  if (request.address?.trim()) params.set('address', request.address.trim());
  params.set('aggregateBy', 'address');
  return `/v1/broker/leaderboard/daily?${params.toString()}`;
}

export function dateRangeForDays(days: 7 | 14 | 30 | 90, now = new Date()): { startDate: string; endDate: string } {
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - days + 1);
  return { startDate: start.toISOString().slice(0, 10), endDate: end.toISOString().slice(0, 10) };
}
