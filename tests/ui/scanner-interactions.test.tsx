// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import HomePage from '@/app/page';
import type { ScanResponse } from '@/shared/types/scan';

const MOCK_RESPONSE: ScanResponse = {
  channel: 'message',
  analyzedAt: '2026-12-06T07:30:00.000Z',
  analysisMode: 'deterministic_fallback',
  forensics: {
    deterministicScore: 88,
    extractedUrls: [],
    signals: [],
  },
  assessment: {
    riskScore: 88,
    verdict: 'high_risk',
    category: 'Forensic Threat Alert',
    summary: 'High-risk scam indicators detected in message.',
    tactics: ['Artificial Urgency'],
    redFlags: [
      {
        quote: 'Update KYC immediately',
        reason: 'Urgency lure.',
        severity: 'high',
      },
    ],
    safeNextSteps: [
      { action: 'Do not click the link.', why: 'Avoid credential theft.' },
    ],
    ifAlreadyEngaged: [
      { action: 'Reset passwords and dial 1930.', why: 'Contain financial loss.' },
    ],
  },
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('AI Scam Shield Interactive Flows', () => {
  it('moves focus to verdict summary, supports Copy Safety Summary, and resets via Clear', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(MOCK_RESPONSE), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    render(<HomePage />);
    fireEvent.click(screen.getByRole('button', { name: /Fake Bank KYC SMS/i }));

    const summaryRegion = await screen.findByRole('region', { name: 'Threat assessment summary' });
    expect(summaryRegion).toHaveFocus();
    expect(screen.getByText('Forensic Fallback Mode')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Copy Safety Summary/i }));
    await waitFor(() => {
      expect(screen.getByText('Summary Copied')).toBeInTheDocument();
    });
    expect(writeText).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Clear/i }));
    expect(screen.queryByRole('region', { name: 'Threat assessment summary' })).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /Paste suspicious SMS/i })).toHaveValue('');
    expect(screen.getByRole('textbox', { name: /Sender Number or ID/i })).toHaveValue('');
  });

  it('displays an assertive alert banner when fetch rejects with a network error', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Network down'));

    render(<HomePage />);
    fireEvent.click(screen.getByRole('button', { name: /Fake Bank KYC SMS/i }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Network error while contacting the scanner. Please try again.');
  });
});
