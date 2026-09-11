import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ReferralBanner } from '@/components/referral-banner';
import { ReferralsPage } from '@/components/dex-pages/referrals-page';
import { AccountStatusEnum } from '@orderly.network/types';
import React from 'react';

// Mock Next.js navigation
const mockSearchParams = new URLSearchParams();
vi.mock('next/navigation', () => ({
  useSearchParams: () => mockSearchParams,
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/referrals',
}));

// Mock sound effects
vi.mock('@/lib/sound-effects', () => ({
  sounds: {
    playClick: vi.fn(),
    playTab: vi.fn(),
    playSuccess: vi.fn(),
  },
}));

let mockAccountState = { status: 0, address: undefined };
let mockRefCode: any = null;

vi.mock('@orderly.network/hooks', async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>();
  return {
    ...actual,
    useAccount: () => ({ state: mockAccountState }),
    useMutation: () => [vi.fn().mockResolvedValue({}), { isMutating: false }],
    useReferralInfo: () => ({
      getFirstRefCode: () => mockRefCode,
    }),
    useReferralRebateSummary: () => [
      [
        { date: '2026-09-10', referral_rebate: 45.5, volume: 150000, daily_traded_referral: 3 },
      ],
      { isLoading: false },
    ],
  };
});

describe('Referral Feature', () => {
  beforeEach(() => {
    localStorage.clear();
    mockSearchParams.delete('ref');
    mockAccountState = { status: 0, address: undefined };
    mockRefCode = null;
  });

  it('captures ?ref= query parameter and renders the welcome banner', () => {
    mockSearchParams.set('ref', 'VERI88');
    render(<ReferralBanner />);

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByText(/VERI88/i)).toBeInTheDocument();
    expect(localStorage.getItem('verichain_ref_code')).toBe('VERI88');

    // Test dismissal
    const closeBtn = screen.getByLabelText('Dismiss referral notification');
    fireEvent.click(closeBtn);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('renders locked state on ReferralsPage when wallet is disconnected', () => {
    render(<ReferralsPage />);

    expect(screen.getByText(/Connect Wallet to View Referral Program/i)).toBeInTheDocument();
  });

  it('renders referral code, share tools, and analytics when wallet is signed in', () => {
    mockAccountState = { status: AccountStatusEnum.SignedIn, address: '0x1234567890123456789012345678901234567890' as any };
    mockRefCode = {
      code: 'VIP_TRADER',
      referrer_rebate_rate: 0.8,
      referee_rebate_rate: 0.2,
    };

    render(<ReferralsPage />);

    // Check stats grid
    expect(screen.getByText('Total Commission Earned')).toBeInTheDocument();
    expect(screen.getAllByText('$45.50').length).toBeGreaterThan(0);
    expect(screen.getAllByText('$150,000').length).toBeGreaterThan(0);

    // Check code display and share actions
    expect(screen.getByText('VIP_TRADER')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Share to X \(Twitter\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Show QR Code/i })).toBeInTheDocument();

    // Check history table row
    expect(screen.getByText('2026-09-10')).toBeInTheDocument();
    expect(screen.getByText('+$45.50')).toBeInTheDocument();
  });
});
