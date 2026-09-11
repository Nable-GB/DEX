'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { MarketsType, useFundingRatesStore, useMarkets } from '@orderly.network/hooks';
import { Search, Star } from 'lucide-react';
import { CryptoIcon } from '@/components/crypto-icons';
import { finiteNumber, formatUsd } from '@/lib/dex/adapters';

type MarketsTab = 'markets' | 'funding';

export function MarketsPage() {
  const router = useRouter();
  const params = useSearchParams();
  const activeTab: MarketsTab = params.get('tab') === 'funding' ? 'funding' : 'markets';
  const [markets] = useMarkets(MarketsType.ALL);
  const fundingRates = useFundingRatesStore();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'volume' | 'change' | 'openInterest'>('volume');

  const rows = useMemo(() => {
    const normalized = markets.filter((market) => market.symbol.toLowerCase().includes(query.trim().toLowerCase()));
    return [...normalized].sort((a, b) => {
      if (sort === 'change') return (finiteNumber(b.change) ?? 0) - (finiteNumber(a.change) ?? 0);
      if (sort === 'openInterest') return (finiteNumber(b.open_interest) ?? 0) - (finiteNumber(a.open_interest) ?? 0);
      return (finiteNumber(b['24h_amount']) ?? 0) - (finiteNumber(a['24h_amount']) ?? 0);
    });
  }, [markets, query, sort]);

  const volume = rows.reduce((sum, row) => sum + (finiteNumber(row['24h_amount']) ?? 0), 0);
  const openInterest = rows.reduce((sum, row) => sum + (finiteNumber(row.open_interest) ?? 0), 0);

  return (
    <main className="dex-page dex-markets-page">
      <div className="dex-page-header">
        <div><span className="dex-eyebrow">Live Orderly catalog</span><h1>Markets</h1><p>Crypto, RWA, community and newly listed perpetual markets.</p></div>
        <div className="dex-segmented">
          <button className={activeTab === 'markets' ? 'active' : ''} onClick={() => router.push('/markets?tab=markets')}>Markets</button>
          <button className={activeTab === 'funding' ? 'active' : ''} onClick={() => router.push('/markets?tab=funding')}>Funding</button>
        </div>
      </div>

      <section className="dex-metric-grid three">
        <article><span>24h volume</span><strong>{formatUsd(volume, 0)}</strong></article>
        <article><span>Open interest</span><strong>{formatUsd(openInterest, 0)}</strong></article>
        <article><span>Live markets</span><strong>{markets.length || '—'}</strong></article>
      </section>

      <section className="dex-panel">
        <div className="dex-toolbar">
          <label className="dex-search"><Search size={16} /><input aria-label="Search markets" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search market" /></label>
          <select aria-label="Sort markets" value={sort} onChange={(event) => setSort(event.target.value as typeof sort)}>
            <option value="volume">24h volume</option><option value="change">24h change</option><option value="openInterest">Open interest</option>
          </select>
        </div>
        {rows.length === 0 ? <div className="dex-empty">No live markets match this filter.</div> : (
          <div className="dex-table-wrap"><table className="dex-table">
            <thead><tr><th><Star size={14} /></th><th>Market</th><th>Mark price</th><th>24h change</th><th>24h volume</th><th>Open interest</th><th>{activeTab === 'funding' ? 'Funding' : 'Max leverage'}</th></tr></thead>
            <tbody>{rows.map((market) => {
              const base = market.symbol.replace('PERP_', '').replace('_USDC', '');
              const rate = finiteNumber(fundingRates[market.symbol]?.est_funding_rate);
              const change = finiteNumber(market.change);
              return <tr key={market.symbol}>
                <td><Star size={14} className={market.isFavorite ? 'text-yellow' : 'text-muted'} /></td>
                <td><Link href={`/trade/${market.symbol}`} className="dex-market-link"><CryptoIcon symbol={base} size={24} /><b>{base}-PERP</b>{market.isRwa && <small>RWA</small>}</Link></td>
                <td>{formatUsd(market.mark_price, market.mark_price < 1 ? 6 : 2)}</td>
                <td className={(change ?? 0) >= 0 ? 'text-green' : 'text-red'}>{change === null ? '—' : `${change >= 0 ? '+' : ''}${(change * 100).toFixed(2)}%`}</td>
                <td>{formatUsd(market['24h_amount'], 0)}</td><td>{formatUsd(market.open_interest, 0)}</td>
                <td>{activeTab === 'funding' ? (rate === null ? '—' : `${(rate * 100).toFixed(4)}%`) : `${market.leverage ?? '—'}x`}</td>
              </tr>;
            })}</tbody>
          </table></div>
        )}
      </section>
    </main>
  );
}
