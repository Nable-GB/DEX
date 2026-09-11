'use client';

import { useEffect, useState } from 'react';
import { useWS } from '@orderly.network/hooks';
import { type Kline, normalizeKlines } from '@/lib/dex/klines';

export function useOrderlyKlines(symbol: string, interval: string) {
  const ws = useWS();
  const [data, setData] = useState<Kline[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    fetch('https://testnet-api.orderly.org/v1/public/query', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ type: 'candles', symbol, interval, limit: 500 }),
      signal: controller.signal,
    }).then(async (response) => {
      const body = await response.json();
      if (!response.ok || body.success === false) throw new Error(body.message || 'Candle request failed.');
      setData(normalizeKlines(body.data));
    }).catch((cause) => {
      if (!controller.signal.aborted) setError(cause instanceof Error ? cause : new Error('Candle request failed.'));
    }).finally(() => { if (!controller.signal.aborted) setIsLoading(false); });
    return () => controller.abort();
  }, [interval, symbol]);

  useEffect(() => {
    const topic = `${symbol}@kline_${interval}`;
    const unsubscribe = ws.subscribe({ id: topic, event: 'subscribe', topic, ts: Date.now() }, {
      onMessage: (message) => {
        const [next] = normalizeKlines([message]);
        if (!next) return;
        setData((current) => {
          const existing = current.findIndex((item) => item.timestamp === next.timestamp);
          if (existing === -1) return [...current.slice(-499), next];
          const copy = [...current]; copy[existing] = next; return copy;
        });
      },
    });
    return () => unsubscribe?.();
  }, [interval, symbol, ws]);

  return { data, isLoading, error };
}
