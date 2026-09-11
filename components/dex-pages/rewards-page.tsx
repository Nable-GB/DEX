'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { AccountStatusEnum } from '@orderly.network/types';
import { TWType, useAccount, useAccountRewardsHistory, useMutation, useReferralInfo, useReferralRebateSummary, useTradingRewardsStatus, useWalletRewardsHistory } from '@orderly.network/hooks';
import { Copy, Gift, Users } from 'lucide-react';
import { formatUsd } from '@/lib/dex/adapters';

export function RewardsPage() {
  const router = useRouter(); const params = useSearchParams();
  const tab = params.get('tab') === 'trading' ? 'trading' : 'referrals';
  const { state } = useAccount();
  const connected = state.status >= AccountStatusEnum.SignedIn;
  const referral = useReferralInfo();
  const now = new Date(); const start = new Date(now); start.setUTCDate(start.getUTCDate() - 6);
  const [summary] = useReferralRebateSummary({ startDate: start.toISOString().slice(0, 10), endDate: now.toISOString().slice(0, 10), size: 30 });
  const rewards = useAccountRewardsHistory(state.address);
  const [walletRewards] = useWalletRewardsHistory(TWType.normal);
  const rewardStatus = useTradingRewardsStatus(false);
  const [claimCode, claimState] = useMutation<any, Error>('/v1/referral/multi_level/claim_code');
  const [share, setShare] = useState(50);
  const [message, setMessage] = useState('');
  const code = referral.getFirstRefCode();
  const totals = useMemo(() => (summary ?? []).reduce((acc, row) => ({ rebate: acc.rebate + (row.referral_rebate || 0), volume: acc.volume + (row.volume || 0), traded: acc.traded + (row.daily_traded_referral || 0) }), { rebate: 0, volume: 0, traded: 0 }), [summary]);
  const claim = async () => { try { await claimCode({ referee_rebate_rate: share / 100 }); setMessage('Referral code claimed.'); await referral.getFirstRefCode(); } catch (error) { setMessage(error instanceof Error ? error.message : 'Unable to claim code.'); } };
  const referralUrl = code ? `${typeof window === 'undefined' ? '' : window.location.origin}/trade/PERP_BTC_USDC?ref=${code.code}` : '';

  return <main className="dex-page"><div className="dex-page-header"><div><span className="dex-eyebrow">Protocol incentives</span><h1>Rewards</h1><p>Referral commissions and Orderly trading rewards.</p></div><div className="dex-segmented"><button className={tab === 'referrals' ? 'active' : ''} onClick={() => router.push('/rewards?tab=referrals')}>Referrals</button><button className={tab === 'trading' ? 'active' : ''} onClick={() => router.push('/rewards?tab=trading')}>Trading rewards</button></div></div>
    {!connected ? <div className="dex-state-card"><Gift size={36} /><h2>Enable trading to view rewards</h2><p>Connect your wallet and create an Orderly key. Referral binding is permanent for the account.</p></div>
    : tab === 'referrals' ? <>
      <section className="dex-metric-grid three"><article><span>7D commission</span><strong>{formatUsd(totals.rebate)}</strong></article><article><span>7D referred volume</span><strong>{formatUsd(totals.volume, 0)}</strong></article><article><span>Referees traded</span><strong>{totals.traded}</strong></article></section>
      <section className="dex-two-column"><article className="dex-panel"><h2>Referral code</h2>{code ? <><div className="dex-copy-row"><code>{code.code}</code><button onClick={() => navigator.clipboard.writeText(code.code)}><Copy size={16} /></button></div><div className="dex-copy-row"><span>{referralUrl}</span><button onClick={() => navigator.clipboard.writeText(referralUrl)}><Copy size={16} /></button></div><p>Earn {(code.referrer_rebate_rate * 100).toFixed(0)}% · Share {(code.referee_rebate_rate * 100).toFixed(0)}% of the configured rebate.</p></> : <div className="dex-form-stack"><p>Your broker policy determines eligibility and the maximum rebate.</p><label>Default referee share <b>{share}%</b><input type="range" min="0" max="100" value={share} onChange={(event) => setShare(Number(event.target.value))} /></label><button disabled={claimState.isMutating} className="dex-primary-button" onClick={claim}>{claimState.isMutating ? 'Claiming…' : 'Claim eligible code'}</button></div>}{message && <p role="status">{message}</p>}</article>
      <article className="dex-panel"><h2><Users size={18} /> Referral activity</h2>{summary?.length ? <div className="dex-history-list">{summary.map((row) => <div key={row.date}><span>{row.date}</span><b>{formatUsd(row.referral_rebate)}</b><small>{formatUsd(row.volume, 0)} volume</small></div>)}</div> : <div className="dex-empty">No referral activity for this period.</div>}</article></section>
    </> : <section className="dex-panel"><div className="dex-metric-grid three"><article><span>Epoch status</span><strong>{rewardStatus.statusInfo?.epochStatus ?? '—'}</strong></article><article><span>Pending ORDER</span><strong>{walletRewards?.wallet_pending_trading_rewards_order ?? '—'}</strong></article><article><span>Lifetime ORDER</span><strong>{walletRewards?.wallet_lifetime_trading_rewards_order ?? '—'}</strong></article></div>{rewards.data?.length ? <div className="dex-history-list">{rewards.data.map((epoch) => <div key={epoch.epoch_id}><span>Epoch {epoch.epoch_id}</span><b>{epoch.broker.reduce((sum, item) => sum + (item.r_account || 0), 0).toFixed(4)} ORDER</b><small>{epoch.broker.map((item) => item.reward_status).filter(Boolean).join(', ') || 'Pending'}</small></div>)}</div> : <div className="dex-empty">No trading reward history for this wallet.</div>}</section>}
  </main>;
}
