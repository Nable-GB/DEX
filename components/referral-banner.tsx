'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAccount, useMutation } from '@orderly.network/hooks';
import { AccountStatusEnum } from '@orderly.network/types';
import { Gift, X, Sparkles, CheckCircle2 } from 'lucide-react';

export function ReferralBanner() {
  const searchParams = useSearchParams();
  const { state } = useAccount();
  const [refCode, setRefCode] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState<boolean>(false);
  const [boundSuccess, setBoundSuccess] = useState<boolean>(false);
  const [bindCode] = useMutation<any, Error>('/v1/referral/bind');

  useEffect(() => {
    // Check URL query parameter first
    const paramCode = searchParams?.get('ref');
    if (paramCode) {
      const cleanCode = paramCode.trim().toUpperCase();
      try {
        localStorage.setItem('verichain_ref_code', cleanCode);
      } catch {}
      setRefCode(cleanCode);
      return;
    }

    // Otherwise check localStorage
    try {
      const stored = localStorage.getItem('verichain_ref_code');
      if (stored) {
        setRefCode(stored);
      }
    } catch {}
  }, [searchParams]);

  // Attempt auto-binding once the wallet is fully signed in
  useEffect(() => {
    if (!refCode || state.status < AccountStatusEnum.SignedIn) return;

    try {
      const alreadyBound = localStorage.getItem(`verichain_bound_${refCode}`);
      if (alreadyBound === 'true') return;

      bindCode({ referral_code: refCode })
        .then(() => {
          localStorage.setItem(`verichain_bound_${refCode}`, 'true');
          setBoundSuccess(true);
          setTimeout(() => setBoundSuccess(false), 8000);
        })
        .catch((err: any) => {
          // If already bound or not found, mark as processed to avoid retry spam
          if (err?.message?.includes('already') || err?.message?.includes('exist')) {
            localStorage.setItem(`verichain_bound_${refCode}`, 'true');
          }
        });
    } catch {}
  }, [refCode, state.status, bindCode]);

  if (!refCode || dismissed) return null;

  return (
    <div className="cb-referral-banner" role="status">
      <div className="cb-ref-banner-content">
        <div className="cb-ref-icon-badge">
          {boundSuccess ? <CheckCircle2 size={15} className="text-green" /> : <Gift size={15} className="text-cyan" />}
        </div>
        <div className="cb-ref-text-group">
          {boundSuccess ? (
            <span>
              🎉 Referral code <b>{refCode}</b> applied! You are now receiving fee rebates on every perpetual trade.
            </span>
          ) : (
            <span>
              🎁 You were invited with referral code <b>{refCode}</b> — Connect wallet &amp; trade to unlock fee discounts!
            </span>
          )}
        </div>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="cb-ref-dismiss-btn"
        aria-label="Dismiss referral notification"
        title="Dismiss"
      >
        <X size={14} />
      </button>
    </div>
  );
}
