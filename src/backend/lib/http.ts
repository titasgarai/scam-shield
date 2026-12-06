import { isSafePublicHost } from '@/backend/lib/ssrf-guard';

export const FETCH_TIMEOUT_MS = 8_000;
export const TRANSIENT_RETRY_DELAY_MS = 800;
export const MAX_RETRY_ATTEMPTS = 2;
const MAX_REDIRECT_HOPS = 3;

const TRANSIENT_PATTERNS = [
  '429',
  '500',
  '502',
  '503',
  '504',
  'unavailable',
  'timeout',
  'timed out',
  'econnreset',
  'fetch failed',
];

/**
 * Identifies transient network or upstream rate-limit/5xx errors safe to retry once.
 */
export function isTransientError(error: unknown): boolean {
  const message =
    error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return TRANSIENT_PATTERNS.some((pattern) => message.includes(pattern));
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Executes an async upstream operation with a single bounded retry on transient failures.
 */
export async function withTransientRetry<T>(
  operation: () => Promise<T>,
  maxAttempts = MAX_RETRY_ATTEMPTS,
  delayMs = TRANSIENT_RETRY_DELAY_MS
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await operation();
    } catch (error: unknown) {
      lastError = error;
      if (attempt >= maxAttempts || !isTransientError(error)) {
        throw error;
      }
      await delay(delayMs);
    }
  }
  throw lastError;
}

function assertSafeHttpsTarget(rawUrl: string): URL {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'https:' || !isSafePublicHost(parsed.hostname)) {
    throw new Error(`Blocked unsafe outbound target: ${parsed.hostname}`);
  }
  return parsed;
}

/**
 * Performs a GET JSON request with explicit timeout and SSRF-checked manual
 * redirect handling (HTTPS-only, public hosts only, capped at 3 hops).
 */
export async function fetchJsonWithSsrfGuard<T>(
  initialUrl: string,
  timeoutMs = FETCH_TIMEOUT_MS,
  maxRedirects = MAX_REDIRECT_HOPS
): Promise<{ status: number; data: T | null }> {
  let currentUrl = assertSafeHttpsTarget(initialUrl).href;

  for (let hop = 0; hop <= maxRedirects; hop += 1) {
    const response = await fetch(currentUrl, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      redirect: 'manual',
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (!location) return { status: response.status, data: null };
      currentUrl = assertSafeHttpsTarget(new URL(location, currentUrl).href).href;
      continue;
    }

    if (!response.ok) {
      return { status: response.status, data: null };
    }

    const data = (await response.json()) as T;
    return { status: response.status, data };
  }

  return { status: 310, data: null };
}
