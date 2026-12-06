import { NextResponse } from 'next/server';
import { handleApiError, HttpError } from '@/backend/lib/api-error';
import { getClientIp, RateLimiter } from '@/backend/lib/rate-limit';
import { runScamScan } from '@/backend/services/scan.service';
import { ScanRequestSchema } from '@/backend/validators/schemas';

export const maxDuration = 60;

const RATE_LIMIT_MAX_PER_MIN = 20;
const RATE_LIMIT_WINDOW_MS = 60_000;
const limiter = new RateLimiter(RATE_LIMIT_MAX_PER_MIN, RATE_LIMIT_WINDOW_MS);

/**
 * POST /api/analyze
 * Validates untrusted input, enforces per-IP rate limiting, runs deterministic
 * forensics + RDAP + Gemini 2.5 Flash assessment, and returns structured JSON.
 */
export async function POST(request: Request): Promise<NextResponse> {
  try {
    const clientIp = getClientIp(request);
    if (!limiter.isAllowed(clientIp)) {
      throw new HttpError(
        'Too many scan requests. Please wait a minute before trying again.',
        429
      );
    }

    const body: unknown = await request.json().catch(() => {
      throw new HttpError('Request body must be valid JSON.', 400);
    });

    const validated = ScanRequestSchema.parse(body);
    const result = await runScamScan(validated);
    return NextResponse.json(result, { status: 200 });
  } catch (error: unknown) {
    return handleApiError(error, 'api/analyze');
  }
}
