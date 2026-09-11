'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { AccountStatusEnum } from '@orderly.network/types';
import { useAccount, useApiKeyManager, useAssetsHistory, useCollateral, useDistributionHistory, useFeeState, useFundingFeeHistory, usePositionStream, useStatisticsDaily, useTransferHistory, useUserStatistics, useVaultsHistory } from '@orderly.network/hooks';
import { BarChart3, Copy, Download, KeyRound, Settings, Shield, Trash2, Wallet } from 'lucide-react';
import { PortfolioPanel } from '@/components/portfolio-panel';
import { FundingActions } from './funding-actions';
import { formatUsd } from '@/lib/dex/adapters';

const SECTIONS = ['overview', 'positions', 'orders', 'assets', 'fee-tier', 'api-keys', 'settings'] as const;
type PortfolioSection = typeof SECTIONS[number];

export function PortfolioPage() {
  const params = useSearchParams();
  const requested = params.get('section') as PortfolioSection | null;
  const section: PortfolioSection = requested && SECTIONS.includes(requested) ? requested : 'overview';
  const { state } = useAccount();
  const connected = state.status >= AccountStatusEnum.SignedIn;
  const collateral = useCollateral();
  const [positions] = usePositionStream('all');
  const now = new Date(); const start = new Date(now); start.setUTCDate(start.getUTCDate() - 6);
  const [statistics, statisticsMeta] = useStatisticsDaily({ startDate: start.toISOString().slice(0, 10), endDate: now.toISOString().slice(0, 10) });
  const [userStatistics] = useUserStatistics();
  const fees = useFeeState();
  const [assetHistory, assetMeta] = useAssetsHistory({ page: 1, pageSize: 50 });
  const [historyType, setHistoryType] = useState<'assets' | 'funding' | 'distribution' | 'transfer' | 'vaults'>('assets');
  const [fundingHistory, fundingMeta] = useFundingFeeHistory({ page: 1, pageSize: 50 });
  const [distributionHistory, distributionMeta] = useDistributionHistory({ page: 1, pageSize: 50 });
  const [transferHistory, transferMeta] = useTransferHistory({ page: 1, size: 50, side: 'IN' });
  const vaultHistoryResult = useVaultsHistory({ page: 1, size: 50 });
  const vaultHistory = Array.isArray(vaultHistoryResult[0]) ? vaultHistoryResult[0] : [];
  const [keys, keyActions] = useApiKeyManager({ keyInfo: { page: 1, size: 50 } });
  const [secret, setSecret] = useState<{ key: string; secretKey: string } | null>(null);
  const [ipRestrictions, setIpRestrictions] = useState<Record<string, string>>({});
  const [keyMessage, setKeyMessage] = useState('');
  const [sound, setSound] = useState(() => typeof window === 'undefined' || localStorage.getItem('verichain-sound') !== 'off');
  const [confirmOrders, setConfirmOrders] = useState(() => typeof window === 'undefined' || localStorage.getItem('verichain-confirm-orders') !== 'off');
  const [slippage, setSlippage] = useState(() => typeof window === 'undefined' ? '0.5' : localStorage.getItem('verichain-slippage') || '0.5');

  useEffect(() => {
    if (section !== 'api-keys') setSecret(null);
  }, [section]);

  const equity = positions?.totalValue?.toNumber?.() ?? positions?.totalValue ?? collateral.totalCollateral;
  const saveSettings = () => { localStorage.setItem('verichain-sound', sound ? 'on' : 'off'); localStorage.setItem('verichain-confirm-orders', confirmOrders ? 'on' : 'off'); localStorage.setItem('verichain-slippage', slippage); };
  const createKey = async () => { try { const created = await keyActions.generateOrderlyKey('trade,trading' as any); setSecret(created); setKeyMessage('Copy this secret now. It will not be stored by Verichain.'); } catch (error) { setKeyMessage(error instanceof Error ? error.message : 'Unable to create API key.'); } };
  const downloadSecret = () => { if (!secret) return; const url = URL.createObjectURL(new Blob([`Orderly key: ${secret.key}\nSecret: ${secret.secretKey}\n`], { type: 'text/plain' })); const link = document.createElement('a'); link.href = url; link.download = 'verichain-orderly-key.txt'; link.click(); URL.revokeObjectURL(url); };
  const saveIps = async (key: string) => { try { await keyActions.setIPRestriction(key, ipRestrictions[key] ?? ''); setKeyMessage('IP restrictions updated.'); await keyActions.refresh(); } catch (error) { setKeyMessage(error instanceof Error ? error.message : 'Unable to update IP restrictions.'); } };
  const chartPoints = useMemo(() => statistics.map((row: any) => Number(row.pnl ?? row.PnL ?? 0)).filter(Number.isFinite), [statistics]);
  const maxMagnitude = Math.max(1, ...chartPoints.map(Math.abs));
  const selectedHistory: readonly any[] = historyType === 'assets' ? assetHistory : historyType === 'funding' ? fundingHistory ?? [] : historyType === 'distribution' ? distributionHistory : historyType === 'transfer' ? transferHistory : vaultHistory as any[];
  const historyLoading = historyType === 'assets' ? assetMeta.isLoading : historyType === 'funding' ? fundingMeta.isLoading : historyType === 'distribution' ? distributionMeta.isLoading : historyType === 'transfer' ? transferMeta.isLoading : false;

  return <main className="dex-page portfolio-route"><div className="dex-page-header"><div><span className="dex-eyebrow">Trading account</span><h1>Portfolio</h1><p>Live account value, activity, funding and security controls.</p></div></div>
    <div className="portfolio-route-grid"><aside className="portfolio-route-nav" aria-label="Portfolio sections">{SECTIONS.map((item) => <Link key={item} className={section === item ? 'active' : ''} href={`/portfolio?section=${item}`}>{item.replace('-', ' ')}</Link>)}</aside>
    <div className="portfolio-route-main">{!connected ? <div className="dex-state-card"><Wallet size={38} /><h2>Connect and enable trading</h2><p>Private portfolio data is requested only after your wallet creates an Orderly account and local trading key.</p></div>
    : section === 'overview' ? <><section className="dex-metric-grid four"><article><span>Total value</span><strong>{formatUsd(equity)}</strong></article><article><span>Free collateral</span><strong>{formatUsd(collateral.freeCollateral)}</strong></article><article><span>7D PnL</span><strong className={(statisticsMeta.aggregateValue.pnl ?? 0) >= 0 ? 'text-green' : 'text-red'}>{formatUsd(statisticsMeta.aggregateValue.pnl)}</strong></article><article><span>24h volume</span><strong>{formatUsd(userStatistics?.perp_trading_volume_last_24_hours, 0)}</strong></article></section><section className="dex-panel"><h2><BarChart3 size={18} /> Daily PnL</h2>{chartPoints.length ? <div className="dex-bar-chart">{chartPoints.map((point, index) => <div key={index} title={formatUsd(point)} className={point >= 0 ? 'positive' : 'negative'} style={{ height: `${Math.max(4, Math.abs(point) / maxMagnitude * 100)}%` }} />)}</div> : <div className="dex-empty">No performance data for this period.</div>}</section></>
    : section === 'positions' || section === 'orders' ? <PortfolioPanel initialTab={section} />
    : section === 'assets' ? <><FundingActions /><section className="dex-panel"><div className="dex-panel-heading"><h2>Account histories</h2><div className="dex-segmented">{(['assets','funding','distribution','transfer','vaults'] as const).map((type) => <button key={type} className={historyType === type ? 'active' : ''} onClick={() => setHistoryType(type)}>{type}</button>)}</div></div>{historyLoading ? <div className="dex-empty">Loading {historyType} history…</div> : selectedHistory.length ? <div className="dex-history-list">{selectedHistory.map((row: any, index) => <div key={row.id ?? row.created_time ?? index}><span>{row.symbol ?? row.token ?? row.vaultName ?? row.vault_id ?? historyType} · {row.side ?? row.type ?? row.payment_type ?? ''}</span><b>{row.amount ?? row.quantity ?? row.funding_fee ?? row.amount_change ?? '—'}</b><small>{row.status ?? new Date(row.created_time ?? Date.now()).toLocaleString()}</small></div>)}</div> : <div className="dex-empty">No {historyType} history returned.</div>}</section></>
    : section === 'fee-tier' ? <section className="dex-panel"><h2>Fee tier</h2><div className="dex-metric-grid three"><article><span>Maker fee</span><strong>{(Number(fees.makerFee) * 100).toFixed(4)}%</strong></article><article><span>Taker fee</span><strong>{(Number(fees.takerFee) * 100).toFixed(4)}%</strong></article><article><span>Referee rebate</span><strong>{fees.refereeRebate === undefined ? '—' : `${(fees.refereeRebate * 100).toFixed(2)}%`}</strong></article></div></section>
    : section === 'api-keys' ? <section className="dex-panel"><div className="dex-panel-heading"><div><h2><KeyRound size={18} /> API Keys</h2><p>Keys sign directly against Orderly. Verichain never stores the secret.</p></div><button className="dex-primary-button" onClick={createKey} disabled={keyActions.isLoading}>Create key</button></div>{secret && <div className="dex-secret-box"><strong>Save this secret now — anyone with it can trade. The download is not encrypted.</strong><div><code>{secret.key}</code><button onClick={() => navigator.clipboard.writeText(secret.key)}><Copy size={16} /></button></div><div><code>{secret.secretKey}</code><button onClick={() => navigator.clipboard.writeText(secret.secretKey)}><Copy size={16} /></button></div><div className="dex-action-row"><button onClick={downloadSecret}><Download size={16} /> Download once</button><button onClick={() => setSecret(null)}>I saved it — clear secret</button></div></div>}{keyMessage && <p role="status">{keyMessage}</p>}<div className="dex-history-list">{keys?.length ? keys.map((key) => <div key={key.orderly_key}><span><code>{key.orderly_key.slice(0, 18)}…</code><input aria-label={`IP restrictions for ${key.orderly_key}`} placeholder="IP addresses, comma separated" value={ipRestrictions[key.orderly_key] ?? key.ip_restriction_list?.join(',') ?? ''} onChange={(event) => setIpRestrictions((current) => ({ ...current, [key.orderly_key]: event.target.value }))} /></span><b>{key.key_status}</b><span><button onClick={() => saveIps(key.orderly_key)}>Save IPs</button><button aria-label="Revoke API key" onClick={() => keyActions.removeOrderlyKey(key.orderly_key)}><Trash2 size={16} /></button></span></div>) : <div className="dex-empty">No API keys.</div>}</div></section>
    : <section className="dex-panel"><h2><Settings size={18} /> Trading settings</h2><div className="dex-form-stack"><label><span>Sound effects</span><input type="checkbox" checked={sound} onChange={(event) => setSound(event.target.checked)} /></label><label><span>Order confirmation safeguard</span><input type="checkbox" checked={confirmOrders} onChange={(event) => setConfirmOrders(event.target.checked)} /></label><label><span>Default slippage (%)</span><input value={slippage} onChange={(event) => setSlippage(event.target.value)} inputMode="decimal" /></label><button className="dex-primary-button" onClick={saveSettings}><Shield size={16} /> Save locally</button></div></section>}</div></div>
  </main>;
}
