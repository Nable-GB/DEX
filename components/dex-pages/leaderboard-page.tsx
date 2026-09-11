'use client';

import { FormEvent, useMemo, useState } from 'react';
import { useQuery } from '@orderly.network/hooks';
import { Search, Trophy } from 'lucide-react';
import { dexConfig } from '@/lib/dex/config';
import { formatUsd, normalizeLeaderboardRows } from '@/lib/dex/adapters';
import { buildLeaderboardPath, dateRangeForDays, LeaderboardSort } from '@/lib/dex/leaderboard';

export function LeaderboardPage() {
  const [days, setDays] = useState<7 | 14 | 30 | 90>(7);
  const [sort, setSort] = useState<LeaderboardSort>('descending_realized_pnl');
  const [page, setPage] = useState(1);
  const [input, setInput] = useState('');
  const [address, setAddress] = useState('');
  const range = useMemo(() => dateRangeForDays(days), [days]);
  const pageSize = 25;
  const path = dexConfig.isConfigured ? buildLeaderboardPath({ brokerId: dexConfig.brokerId, ...range, page, size: pageSize, sort, address }) : null;
  const { data, error, isLoading, mutate } = useQuery<any>(path);
  const rows = normalizeLeaderboardRows(data?.rows ?? data?.data?.rows);
  const snapshot = data?.snapshot_time ?? data?.data?.snapshot_time;
  const total = Number(data?.meta?.total ?? data?.data?.meta?.total ?? data?.total ?? data?.data?.total ?? 0);
  const hasNextPage = Number.isFinite(total) && total > 0 ? page * pageSize < total : rows.length === pageSize;

  const submitSearch = (event: FormEvent) => { event.preventDefault(); setPage(1); setAddress(input.trim()); };

  return <main className="dex-page">
    <div className="dex-page-header"><div><span className="dex-eyebrow">Verichain broker activity</span><h1>Leaderboard</h1><p>Realized PnL and perpetual volume, updated by Orderly.</p></div></div>
    <section className="dex-panel">
      <div className="dex-toolbar leaderboard-toolbar">
        <div className="dex-segmented">{([7, 14, 30, 90] as const).map((period) => <button key={period} className={days === period ? 'active' : ''} onClick={() => { setPage(1); setDays(period); }}>{period}D</button>)}</div>
        <select value={sort} onChange={(event) => { setPage(1); setSort(event.target.value as LeaderboardSort); }}><option value="descending_realized_pnl">Realized PnL</option><option value="descending_perp_volume">Perp volume</option></select>
        <form onSubmit={submitSearch} className="dex-search"><Search size={16} /><input aria-label="Search wallet address" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Search wallet address" /></form>
      </div>
      {!dexConfig.isConfigured ? <div className="dex-empty"><Trophy size={34} /><h2>Broker configuration required</h2><p>Set a registered Verichain broker ID to expose broker-scoped rankings.</p></div>
      : isLoading ? <div className="dex-empty">Loading leaderboard…</div>
      : error ? <div className="dex-empty"><h2>Leaderboard unavailable</h2><button className="dex-primary-button" onClick={() => mutate()}>Retry</button></div>
      : rows.length === 0 ? <div className="dex-empty"><Trophy size={34} /><h2>No ranked traders yet</h2><p>Completed Verichain testnet activity will appear after Orderly’s hourly snapshot.</p></div>
      : <><div className="dex-table-wrap"><table className="dex-table"><thead><tr><th>Rank</th><th>Wallet</th><th>Realized PnL</th><th>Perp volume</th></tr></thead><tbody>{rows.map((row, index) => <tr key={row.address}><td>#{(page - 1) * pageSize + index + 1}</td><td><code title={row.address}>{row.address.slice(0, 8)}…{row.address.slice(-6)}</code></td><td className={(row.realizedPnl ?? 0) >= 0 ? 'text-green' : 'text-red'}>{formatUsd(row.realizedPnl)}</td><td>{formatUsd(row.perpVolume, 0)}</td></tr>)}</tbody></table></div><div className="dex-pagination"><button disabled={page === 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>Previous</button><span>Page {page}</span><button disabled={!hasNextPage} onClick={() => setPage((current) => current + 1)}>Next</button></div></>}
      {snapshot && <p className="dex-snapshot">Snapshot: {new Date(snapshot).toLocaleString()}</p>}
    </section>
  </main>;
}
