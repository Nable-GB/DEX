'use client';

import React, { useState, useMemo } from 'react';
import { useAccount, useMutation, useReferralInfo, useReferralRebateSummary } from '@orderly.network/hooks';
import { AccountStatusEnum } from '@orderly.network/types';
import {
  Copy,
  Gift,
  Share2,
  Users,
  QrCode,
  TrendingUp,
  Check,
  Percent,
  Sparkles,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  X
} from 'lucide-react';
import { formatUsd } from '@/lib/dex/adapters';
import { sounds } from '@/lib/sound-effects';

export function ReferralsPage() {
  const { state } = useAccount();
  const connected = state.status >= AccountStatusEnum.SignedIn;
  const referral = useReferralInfo();

  // Date range for summary (last 30 days)
  const now = new Date();
  const start = new Date(now);
  start.setUTCDate(start.getUTCDate() - 29);

  const [summary] = useReferralRebateSummary({
    startDate: start.toISOString().slice(0, 10),
    endDate: now.toISOString().slice(0, 10),
    size: 30,
  });

  const [claimCode, claimState] = useMutation<any, Error>('/v1/referral/multi_level/claim_code');
  const [refereeShare, setRefereeShare] = useState<number>(20);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [showQrModal, setShowQrModal] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const code = referral.getFirstRefCode();

  const totals = useMemo(() => {
    return (summary ?? []).reduce(
      (acc, row) => ({
        rebate: acc.rebate + (row.referral_rebate || 0),
        volume: acc.volume + (row.volume || 0),
        traded: acc.traded + (row.daily_traded_referral || 0),
      }),
      { rebate: 0, volume: 0, traded: 0 }
    );
  }, [summary]);

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://verichain-dex-neon.vercel.app';
  const referralUrl = code ? `${origin}/trade/PERP_BTC_USDC?ref=${code.code}` : '';

  const handleCopyCode = () => {
    if (!code) return;
    sounds.playClick();
    navigator.clipboard.writeText(code.code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const handleCopyLink = () => {
    if (!referralUrl) return;
    sounds.playClick();
    navigator.clipboard.writeText(referralUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleShareToTwitter = () => {
    sounds.playClick();
    const tweetText = `Trade perpetual futures with up to 100x leverage on @Verichain DEX powered by @OrderlyNetwork!\n\nSign up with my referral link to get a fee rebate on every trade 👇\n${referralUrl}`;
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}`;
    window.open(twitterUrl, '_blank', 'noopener,noreferrer');
  };

  const handleClaimCode = async () => {
    sounds.playClick();
    setStatusMessage(null);
    try {
      await claimCode({ referee_rebate_rate: refereeShare / 100 });
      sounds.playSuccess();
      setStatusMessage('🎉 Your referral code has been created successfully!');
      await referral.getFirstRefCode();
    } catch (err: any) {
      setStatusMessage(`❌ Error creating code: ${err instanceof Error ? err.message : 'Request failed'}`);
    }
  };

  return (
    <main className="dex-page cb-referral-page">
      {/* Page Header */}
      <div className="dex-page-header">
        <div>
          <span className="dex-eyebrow">Affiliate &amp; Growth Engine</span>
          <h1>Referral Program</h1>
          <p>
            Invite traders to Verichain and earn continuous commissions on every perpetual trade settled on Orderly CLOB.
          </p>
        </div>
      </div>

      {!connected ? (
        <div className="dex-state-card cb-ref-locked-card">
          <Gift size={40} className="text-cyan" />
          <h2>Connect Wallet to View Referral Program</h2>
          <p>
            Connect your EVM wallet and enable trading on Arbitrum Sepolia to generate your personal referral link, customize kickback rebates, and track earnings.
          </p>
        </div>
      ) : (
        <>
          {/* Top Performance Stats Grid */}
          <section className="dex-metric-grid three cb-ref-stats-grid">
            <article className="cb-ref-stat-card">
              <span className="cb-stat-label">Total Commission Earned</span>
              <strong className="cb-stat-val font-mono text-green">{formatUsd(totals.rebate)}</strong>
              <small className="cb-stat-sub">Realized in USDC (Last 30 Days)</small>
            </article>
            <article className="cb-ref-stat-card">
              <span className="cb-stat-label">Referred Volume</span>
              <strong className="cb-stat-val font-mono text-cyan">{formatUsd(totals.volume, 0)}</strong>
              <small className="cb-stat-sub">Total 30D Perpetual Turnover</small>
            </article>
            <article className="cb-ref-stat-card">
              <span className="cb-stat-label">Active Referees Traded</span>
              <strong className="cb-stat-val font-mono">{totals.traded}</strong>
              <small className="cb-stat-sub">Traders with matched orders</small>
            </article>
          </section>

          {/* Two-Column: Code Management & Activity List */}
          <section className="dex-two-column cb-ref-main-columns">
            {/* Left Column: Referral Code & Sharing Card */}
            <article className="dex-panel cb-ref-panel">
              <div className="cb-ref-panel-header">
                <h2>Your Referral Link &amp; Code</h2>
                <span className="cb-ref-badge-live">Live on Arbitrum Sepolia</span>
              </div>

              {code ? (
                <div className="cb-ref-active-content">
                  {/* Code Snippet Box */}
                  <div className="cb-ref-row-item">
                    <label>Referral Code</label>
                    <div className="dex-copy-row">
                      <code className="cb-ref-code-text">{code.code}</code>
                      <button onClick={handleCopyCode} className="cb-ref-copy-btn" title="Copy code">
                        {copiedCode ? <Check size={16} className="text-green" /> : <Copy size={16} />}
                      </button>
                    </div>
                  </div>

                  {/* Shareable URL Box */}
                  <div className="cb-ref-row-item">
                    <label>Direct Invite Link</label>
                    <div className="dex-copy-row">
                      <span className="cb-ref-url-text font-mono">{referralUrl}</span>
                      <button onClick={handleCopyLink} className="cb-ref-copy-btn" title="Copy link">
                        {copiedLink ? <Check size={16} className="text-green" /> : <Copy size={16} />}
                      </button>
                    </div>
                  </div>

                  {/* Rebate Split Pill */}
                  <div className="cb-ref-split-summary">
                    <Percent size={14} className="text-cyan" />
                    <span>
                      <b>You Earn {(code.referrer_rebate_rate * 100).toFixed(0)}%</b> · Referee Receives{' '}
                      <b>{(code.referee_rebate_rate * 100).toFixed(0)}%</b> Fee Discount
                    </span>
                  </div>

                  {/* Viral Share Actions */}
                  <div className="cb-ref-share-actions">
                    <button onClick={handleShareToTwitter} className="cb-btn-twitter-share">
                      <Share2 size={16} />
                      <span>Share to X (Twitter)</span>
                    </button>
                    <button onClick={() => setShowQrModal(true)} className="cb-btn-qr-share">
                      <QrCode size={16} />
                      <span>Show QR Code</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* Generator Form with Rebate Split Slider */
                <div className="cb-ref-generator-box">
                  <p className="cb-ref-gen-intro">
                    Create your unique referral code. You can choose how much fee rebate to share with your invited friends as an incentive.
                  </p>

                  <div className="cb-ref-slider-group">
                    <div className="cb-ref-slider-labels">
                      <span>Friend Kickback: <b>{refereeShare}%</b></span>
                      <span>You Keep: <b>{100 - refereeShare}%</b></span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      value={refereeShare}
                      onChange={(e) => setRefereeShare(Number(e.target.value))}
                      className="cb-range-slider cb-ref-slider"
                    />
                    <div className="cb-ref-slider-ticks">
                      <span>0% (You keep 100%)</span>
                      <span>20% (Recommended)</span>
                      <span>50% (Equal)</span>
                      <span>100%</span>
                    </div>
                  </div>

                  <button
                    disabled={claimState.isMutating}
                    onClick={handleClaimCode}
                    className="dex-primary-button cb-ref-create-btn"
                  >
                    <Sparkles size={16} />
                    <span>{claimState.isMutating ? 'Generating Code…' : 'Generate My Referral Code'}</span>
                  </button>
                </div>
              )}

              {statusMessage && <p className="cb-ref-status-msg" role="status">{statusMessage}</p>}
            </article>

            {/* Right Column: 30D Referral Activity History */}
            <article className="dex-panel cb-ref-panel">
              <div className="cb-ref-panel-header">
                <h2>
                  <Users size={18} /> Daily Referral Activity
                </h2>
                <span className="cb-stat-sub">Recent 30 Days</span>
              </div>

              {summary?.length ? (
                <div className="cb-ref-history-table-wrap">
                  <table className="cb-data-table cb-ref-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Referred Volume</th>
                        <th>Active Friends</th>
                        <th>Rebate Earned</th>
                      </tr>
                    </thead>
                    <tbody>
                      {summary.map((row) => (
                        <tr key={row.date}>
                          <td className="font-mono">{row.date}</td>
                          <td className="font-mono">{formatUsd(row.volume || 0, 0)}</td>
                          <td className="font-mono">{row.daily_traded_referral || 0}</td>
                          <td className="font-mono text-green">+{formatUsd(row.referral_rebate || 0)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="dex-empty cb-ref-empty">
                  <Users size={28} className="text-muted" />
                  <p>No referee trading activity recorded in the past 30 days.</p>
                  <small>Share your referral link to begin earning fee commissions!</small>
                </div>
              )}
            </article>
          </section>

          {/* Educational 3-Step Walkthrough */}
          <section className="cb-ref-guide-section">
            <h3 className="cb-ref-guide-title">How the Verichain Referral Program Works</h3>
            <div className="cb-ref-steps-grid">
              <div className="cb-ref-step-card">
                <div className="cb-step-num">1</div>
                <h4>Share Your Link</h4>
                <p>Generate your custom link with your desired kickback ratio and share it on X, Telegram, or Discord.</p>
              </div>
              <div className="cb-ref-step-card">
                <div className="cb-step-num">2</div>
                <h4>Friends Trade</h4>
                <p>When friends open Verichain via your link, their account is permanently bound to your referral code on Orderly.</p>
              </div>
              <div className="cb-ref-step-card">
                <div className="cb-step-num">3</div>
                <h4>Earn Real USDC</h4>
                <p>Receive up to 40% of their trading fees paid in USDC collateral directly to your account.</p>
              </div>
            </div>
          </section>
        </>
      )}

      {/* QR Code Modal */}
      {showQrModal && code && (
        <div className="modal-overlay" onClick={() => setShowQrModal(false)}>
          <div className="modal-card cb-qr-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-group">
                <QrCode size={20} className="text-cyan" />
                <h3>Scan to Trade with Referral</h3>
              </div>
              <button onClick={() => setShowQrModal(false)} className="modal-close-btn">
                <X size={18} />
              </button>
            </div>
            <div className="cb-qr-body">
              {/* QR Image using standard Google Charts QR API */}
              <div className="cb-qr-box">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(referralUrl)}`}
                  alt="Referral QR Code"
                  width={220}
                  height={220}
                  className="cb-qr-img"
                />
              </div>
              <code className="cb-qr-code-pill">{code.code}</code>
              <p className="cb-qr-desc">Scan with camera to open Verichain with your referral code auto-applied.</p>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
