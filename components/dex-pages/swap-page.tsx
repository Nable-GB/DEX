'use client';

import { useEffect, useReducer, useState } from 'react';
import { AccountStatusEnum } from '@orderly.network/types';
import { useAccount, useDeposit, useSwapSupportStore } from '@orderly.network/hooks';
import { ArrowDown, RefreshCw } from 'lucide-react';
import { FundingActions } from './funding-actions';
import { fundingReducer } from '@/lib/dex/funding-state';

const ARBITRUM_SEPOLIA = 421614;
const TOKENS = {
  USDT: { address: '0xEf54C221Fc94517877F0F40eCd71E0A3866D66C2', decimals: 6 },
  USDC: { address: '0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d', decimals: 6 },
} as const;

export function SwapPage() {
  const { state } = useAccount();
  const support = useSwapSupportStore();
  const [source, setSource] = useState<keyof typeof TOKENS>('USDT');
  const [amount, setAmount] = useState(''); const [slippage, setSlippage] = useState('0.5'); const [message, setMessage] = useState(''); const [submitting, setSubmitting] = useState(false);
  const [fundingState, dispatchFunding] = useReducer(fundingReducer, { stage: 'idle' });
  const token = TOKENS[source];
  const zap = useDeposit({ address: token.address, decimals: token.decimals, srcChainId: ARBITRUM_SEPOLIA, srcToken: source, dstToken: 'USDC' });
  useEffect(() => { void support.fetchData(); }, [support.fetchData]);
  const zapAvailable = Boolean(support.data && !support.error);
  const connected = state.status >= AccountStatusEnum.SignedIn;
  const updateAmount = (value: string) => { setAmount(value); zap.setQuantity(value); };
  const execute = async () => { const value = Number(amount); if (!Number.isFinite(value) || value <= 0) { setMessage('Enter a valid amount.'); return; } setSubmitting(true); setMessage(''); try { if (Number(zap.allowance || 0) < value) { dispatchFunding({ type: 'APPROVAL_REQUESTED' }); await zap.approve(amount); dispatchFunding({ type: 'RESET' }); setMessage('Approval confirmed. Review the refreshed route, then submit again.'); } else { dispatchFunding({ type: 'TRANSACTION_SUBMITTED' }); const result = await zap.deposit(); const hash = result?.hash ?? result?.transactionHash; dispatchFunding({ type: 'TRANSACTION_SUBMITTED', hash }); sessionStorage.setItem('verichain-funding-resume', JSON.stringify({ source, amount, startedAt: Date.now(), transactionHash: hash })); setMessage('Swap & deposit submitted. Verichain will confirm when collateral updates.'); } } catch (error) { const failure = error instanceof Error ? error.message : 'Swap & deposit failed.'; dispatchFunding({ type: 'FAILED', message: failure }); setMessage(failure); } finally { setSubmitting(false); } };

  return <main className="dex-page dex-swap-page"><div className="dex-page-header"><div><span className="dex-eyebrow">Wallet → collateral</span><h1>Swap & Fund</h1><p>Acquire USDC and deposit it directly into your Orderly testnet account.</p></div></div>
    <div className="dex-two-column swap-layout"><section className="dex-panel swap-card"><div className="dex-panel-heading"><div><h2>Swap & deposit</h2><p>Arbitrum Sepolia · Live routes only</p></div><RefreshCw size={18} className={support.loading ? 'spin' : ''} /></div>
      <label className="swap-token-box"><span>From wallet</span><div><input value={amount} onChange={(event) => updateAmount(event.target.value)} inputMode="decimal" placeholder="0.00" /><select value={source} onChange={(event) => setSource(event.target.value as keyof typeof TOKENS)}><option value="USDT">USDT</option><option value="USDC">USDC</option></select></div><small>Balance: {zap.balance ?? '—'} {source}</small></label><div className="swap-arrow"><ArrowDown size={18} /></div><div className="swap-token-box"><span>To Orderly collateral</span><strong>USDC</strong><small>Minimum received and provider fees are returned by the live deposit route.</small></div><label className="swap-slippage">Max slippage (%)<input value={slippage} onChange={(event) => setSlippage(event.target.value)} inputMode="decimal" /></label>
      {!connected ? <div className="dex-empty">Connect and enable trading to continue.</div> : zapAvailable || source === 'USDC' ? <button className="dex-primary-button full" disabled={submitting} onClick={execute}>{submitting ? 'Submitting…' : source === 'USDC' ? 'Deposit USDC' : 'Approve / Swap & Deposit'}</button> : <div className="dex-empty"><h3>No live zap quote</h3><p>Verichain will not manufacture a testnet price. Use the faucet or direct USDC deposit below.</p></div>}<small>Transaction stage: {fundingState.stage}</small>{message && <p role="status">{message}</p>}
    </section><FundingActions /></div>
  </main>;
}
