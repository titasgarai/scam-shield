export const FETCH_TIMEOUT_MS = 8_000;
export const TRANSIENT_RETRY_DELAY_MS = 800;
export const MAX_RETRY_ATTEMPTS = 2;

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

/**
 * Performs a GET JSON request with an explicit AbortSignal timeout.
 */
export async function fetchJsonWithTimeout<T>(
  url: string,
  timeoutMs = FETCH_TIMEOUT_MS
): Promise<{ status: number; data: T | null }> {
  const response = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!response.ok) {
    return { status: response.status, data: null };
  }

  const data = (await response.json()) as T;
  return { status: response.status, data };
}
