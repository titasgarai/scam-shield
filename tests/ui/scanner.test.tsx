// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import HomePage from '@/app/page';
import type { ScanResponse } from '@/shared/types/scan';

const MOCK_RESPONSE: ScanResponse = {
  channel: 'message',
  analyzedAt: '2026-12-06T06:00:00.000Z',
  forensics: {
    deterministicScore: 90,
    extractedUrls: [
      {
        url: 'http://sbi-kyc-update.xyz/verify',
        hostname: 'sbi-kyc-update.xyz',
        score: 75,
        flags: ['Uses unencrypted HTTP instead of HTTPS'],
        domainAgeDays: 4,
        domainAgeStatus: 'new',
      },
    ],
    signals: [
      {
        code: 'URGENCY_PRESSURE',
        label: 'Artificial Urgency or Deadline Threat',
        severity: 'high',
        detail: 'Pressures immediate action within hours.',
      },
    ],
  },
  assessment: {
    riskScore: 94,
    verdict: 'high_risk',
    category: 'Bank KYC Phishing',
    summary: 'This SMS impersonates SBI and directs you to a newly registered .xyz domain.',
    tactics: ['Artificial Urgency', 'Authority Impersonation'],
    redFlags: [
      {
        quote: 'http://sbi-kyc-update.xyz/verify',
        reason: 'Official SBI domains use sbi.co.in, not an unencrypted .xyz site.',
        severity: 'high',
      },
    ],
    safeNextSteps: [
      {
        action: 'Do not tap the link or share any OTP.',
        why: 'Banks never require PAN KYC verification over unencrypted third-party links.',
      },
    ],
    ifAlreadyEngaged: [
      {
        action: 'Change your netbanking password immediately and dial 1930.',
        why: 'Fast credential rotation blocks unauthorized transfers.',
      },
    ],
  },
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('AI Scam Shield UI & Accessibility', () => {
  it('renders semantic landmarks and supports WAI-ARIA roving tab keyboard navigation', () => {
    render(<HomePage />);

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();

    const messageTab = screen.getByRole('tab', { name: 'Message / SMS' });
    const emailTab = screen.getByRole('tab', { name: 'Suspicious Email' });
    const offerTab = screen.getByRole('tab', { name: 'Fake Offer' });

    expect(messageTab).toHaveAttribute('aria-selected', 'true');
    expect(emailTab).toHaveAttribute('tabindex', '-1');

    fireEvent.keyDown(messageTab, { key: 'ArrowRight' });
    expect(emailTab).toHaveAttribute('aria-selected', 'true');
    expect(emailTab).toHaveAttribute('tabindex', '0');

    fireEvent.keyDown(emailTab, { key: 'End' });
    expect(offerTab).toHaveAttribute('aria-selected', 'true');

    fireEvent.keyDown(offerTab, { key: 'Home' });
    expect(messageTab).toHaveAttribute('aria-selected', 'true');
  });

  it('runs a preset scan and displays verdict, evidence, and actionable guidance', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(MOCK_RESPONSE), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    render(<HomePage />);
    fireEvent.click(screen.getByRole('button', { name: /Fake Bank KYC SMS/i }));

    await waitFor(() => {
      expect(screen.getByText('High Risk — Likely Scam')).toBeInTheDocument();
    });

    expect(screen.getByText('Bank KYC Phishing')).toBeInTheDocument();
    expect(screen.getByText('sbi-kyc-update.xyz')).toBeInTheDocument();
    expect(screen.getByText(/Do not tap the link or share any OTP/i)).toBeInTheDocument();
  });

  it('shows an assertive alert banner when the scan API fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ error: 'Too many scan requests.' }), {
        status: 429,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    render(<HomePage />);
    fireEvent.click(screen.getByRole('button', { name: /Fake Bank KYC SMS/i }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Too many scan requests.');
  });
});
