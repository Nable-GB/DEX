'use client';

import { useState } from 'react';
import { useAccount, useDeposit, useWithdraw } from '@orderly.network/hooks';
import { AccountStatusEnum } from '@orderly.network/types';
import { dexConfig } from '@/lib/dex/config';

const ARBITRUM_SEPOLIA = 421614;
const USDC_ADDRESS = '0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d';

export function FundingActions() {
  const { state } = useAccount();
  const [mode, setMode] = useState<'deposit' | 'withdraw'>('deposit');
  const [amount, setAmount] = useState(''); const [message, setMessage] = useState(''); const [submitting, setSubmitting] = useState(false);
  const deposit = useDeposit({ address: USDC_ADDRESS, decimals: 6, srcChainId: ARBITRUM_SEPOLIA, srcToken: 'USDC', dstToken: 'USDC' });
  const withdraw = useWithdraw({ srcChainId: ARBITRUM_SEPOLIA, token: 'USDC', decimals: 6 });
  const connected = state.status >= AccountStatusEnum.SignedIn;

  const requestFaucet = async () => { if (!state.address) return; setSubmitting(true); setMessage(''); try { const response = await fetch('https://testnet-operator-evm.orderly.org/v1/faucet/usdc', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ user_address: state.address, broker_id: dexConfig.brokerId, chain_id: String(ARBITRUM_SEPOLIA) }) }); const body = await response.json(); if (!response.ok || !body.success) throw new Error(body.message || 'Faucet request failed.'); setMessage('1,000 test USDC requested. Wallet balance may take a moment to refresh.'); } catch (error) { setMessage(error instanceof Error ? error.message : 'Faucet request failed.'); } finally { setSubmitting(false); } };
  const updateAmount = (value: string) => { setAmount(value); deposit.setQuantity(value); };
  const submit = async () => { const value = Number(amount); if (!Number.isFinite(value) || value <= 0) { setMessage('Enter a valid amount.'); return; } setSubmitting(true); setMessage(''); try { if (mode === 'deposit') { if (Number(deposit.allowance || 0) < value) { await deposit.approve(amount); setMessage('Approval confirmed. Submit deposit again after the balance refreshes.'); } else { await deposit.deposit(); setMessage('Deposit submitted. Waiting for Orderly wallet confirmation.'); } } else { await withdraw.withdraw({ chainId: ARBITRUM_SEPOLIA, token: 'USDC', amount, allowCrossChainWithdraw: false, receiver: state.address }); setMessage('Withdrawal signed and submitted.'); } } catch (error) { setMessage(error instanceof Error ? error.message : 'Transaction failed.'); } finally { setSubmitting(false); } };

  return <section className="dex-panel"><div className="dex-panel-heading"><div><h2>Fund account</h2><p>Arbitrum Sepolia USDC only.</p></div><div className="dex-segmented"><button className={mode === 'deposit' ? 'active' : ''} onClick={() => setMode('deposit')}>Deposit</button><button className={mode === 'withdraw' ? 'active' : ''} onClick={() => setMode('withdraw')}>Withdraw</button></div></div>{connected ? <div className="dex-funding-form"><label>Amount (USDC)<input value={amount} onChange={(event) => updateAmount(event.target.value)} inputMode="decimal" placeholder="0.00" /></label><div className="dex-action-row"><button className="dex-primary-button" onClick={submit} disabled={submitting}>{submitting ? 'Submitting…' : mode === 'deposit' ? 'Approve / Deposit' : 'Withdraw USDC'}</button>{mode === 'deposit' && <button className="dex-secondary-button" onClick={requestFaucet} disabled={submitting || !dexConfig.isConfigured}>Request 1,000 test USDC</button>}</div><small>{mode === 'deposit' ? `Wallet balance: ${deposit.balance ?? '—'} USDC` : `Available: ${withdraw.availableBalance ?? '—'} USDC`}</small>{message && <p role="status">{message}</p>}</div> : <div className="dex-empty">Connect and enable trading before funding the account.</div>}</section>;
}
