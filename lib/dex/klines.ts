export interface Kline {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export function normalizeKlines(value: unknown): Kline[] {
  const payload = value as { rows?: unknown[] } | unknown[] | undefined;
  const rows = Array.isArray(payload) ? payload : Array.isArray(payload?.rows) ? payload.rows : [];
  return rows.flatMap((row) => {
    const item = row as Record<string, unknown>;
    const timestamp = Number(item.start_timestamp ?? item.start_time ?? item.startTime ?? item.timestamp ?? item.ts);
    const open = Number(item.open);
    const high = Number(item.high);
    const low = Number(item.low);
    const close = Number(item.close);
    const volume = Number(item.volume ?? 0);
    return [timestamp, open, high, low, close, volume].every(Number.isFinite) && timestamp > 0
      ? [{ timestamp, open, high, low, close, volume }]
      : [];
  }).sort((a, b) => a.timestamp - b.timestamp);
}
