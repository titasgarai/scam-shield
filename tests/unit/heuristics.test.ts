import { describe, expect, it, vi } from 'vitest';
import { ZodError } from 'zod';
import { handleApiError, HttpError } from '@/backend/lib/api-error';
import { TtlCache } from '@/backend/lib/cache';
import { isTransientError, withTransientRetry } from '@/backend/lib/http';
import { getClientIp, RateLimiter } from '@/backend/lib/rate-limit';
import { isSafePublicHost } from '@/backend/lib/ssrf-guard';
import { analyzeTextHeuristics } from '@/backend/lib/text-heuristics';
import { analyzeUrls } from '@/backend/lib/url-heuristics';
import { ScanRequestSchema } from '@/backend/validators/schemas';

describe('SSRF Guard', () => {
  it('blocks loopback, private RFC1918, cloud metadata, and local hosts', () => {
    expect(isSafePublicHost('localhost')).toBe(false);
    expect(isSafePublicHost('127.0.0.1')).toBe(false);
    expect(isSafePublicHost('10.0.0.5')).toBe(false);
    expect(isSafePublicHost('169.254.169.254')).toBe(false);
    expect(isSafePublicHost('192.168.1.10')).toBe(false);
    expect(isSafePublicHost('internal.local')).toBe(false);
    expect(isSafePublicHost('::1')).toBe(false);
  });

  it('allows valid public domains', () => {
    expect(isSafePublicHost('hdfcbank.com')).toBe(true);
    expect(isSafePublicHost('sbi-kyc-update.xyz')).toBe(true);
  });
});

describe('URL & Text Heuristics', () => {
  it('flags risky TLDs, phishing keywords, raw IPs, and Punycode', () => {
    const findings = analyzeUrls(
      'Verify KYC now at http://sbi-kyc-login.xyz/auth or https://xn--pypal-4ve.com'
    );
    expect(findings).toHaveLength(2);
    expect(findings[0].score).toBeGreaterThanOrEqual(50);
    expect(findings[1].flags.some((f) => f.includes('Punycode'))).toBe(true);
  });

  it('detects brand impersonation and urgency in scam messages', () => {
    const text = 'Urgent: Your HDFC account will be blocked within 2 hours. Update KYC now.';
    const urls = analyzeUrls('https://hdfc-kyc-verify.xyz/login');
    const result = analyzeTextHeuristics(text, urls);

    expect(result.score).toBeGreaterThanOrEqual(80);
    expect(result.signals.map((s) => s.code)).toContain('BRAND_DOMAIN_MISMATCH');
    expect(result.signals.map((s) => s.code)).toContain('URGENCY_PRESSURE');
  });

  it('does not trigger false brand mismatch on official domains', () => {
    const text = 'Your monthly HDFC Bank statement is ready at https://www.hdfcbank.com';
    const urls = analyzeUrls(text);
    const result = analyzeTextHeuristics(text, urls);

    expect(result.score).toBe(0);
    expect(result.signals).toHaveLength(0);
  });
});

describe('Cache, RateLimiter, Retry, Schema & API Errors', () => {
  it('evicts expired and oldest entries in TtlCache', () => {
    vi.useFakeTimers();
    const cache = new TtlCache<string>(1_000, 2);
    cache.set('a', '1');
    cache.set('b', '2');
    cache.set('c', '3');
    expect(cache.get('a')).toBeNull();
    expect(cache.get('b')).toBe('2');

    vi.advanceTimersByTime(1_500);
    expect(cache.get('b')).toBeNull();
    vi.useRealTimers();
  });

  it('enforces sliding-window limits and extracts client IP', () => {
    const limiter = new RateLimiter(2, 60_000);
    expect(limiter.isAllowed('1.2.3.4', 1000)).toBe(true);
    expect(limiter.isAllowed('1.2.3.4', 2000)).toBe(true);
    expect(limiter.isAllowed('1.2.3.4', 3000)).toBe(false);

    const req = new Request('https://example.com', {
      headers: { 'x-forwarded-for': '203.0.113.10, 10.0.0.1' },
    });
    expect(getClientIp(req)).toBe('203.0.113.10');
  });

  it('retries once on transient errors and maps API errors safely', async () => {
    let attempts = 0;
    const value = await withTransientRetry(async () => {
      attempts += 1;
      if (attempts === 1) throw new Error('HTTP 503 Unavailable');
      return 'ok';
    }, 2, 1);
    expect(value).toBe('ok');
    expect(isTransientError(new Error('429 rate limit'))).toBe(true);

    const parsed = ScanRequestSchema.safeParse({ channel: 'message', content: 'hi' });
    expect(parsed.success).toBe(false);
    const zodRes = handleApiError(new ZodError(parsed.success ? [] : parsed.error.issues), 'test');
    expect(zodRes.status).toBe(400);

    const httpRes = handleApiError(new HttpError('Too many requests', 429), 'test');
    expect(httpRes.status).toBe(429);

    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const serverRes = handleApiError(new Error('secret db string'), 'test');
    expect(serverRes.status).toBe(500);
    expect(await serverRes.text()).not.toContain('secret db string');
    errSpy.mockRestore();
  });
});
