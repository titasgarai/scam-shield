import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

/**
 * Domain error carrying an explicit HTTP status code for API route handlers.
 */
export class HttpError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

/**
 * Maps validation, domain, and unexpected errors into sanitized JSON responses
 * without leaking internal stack traces or upstream credentials.
 */
export function handleApiError(error: unknown, context: string): NextResponse {
  if (error instanceof ZodError) {
    const firstIssue = error.issues[0];
    return NextResponse.json(
      {
        error: firstIssue?.message ?? 'Invalid request payload.',
        details: error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      },
      { status: 400 }
    );
  }

  if (error instanceof HttpError) {
    return NextResponse.json(
      { error: error.message },
      { status: error.statusCode }
    );
  }

  console.error(`[${context}] Unhandled error:`, error);
  return NextResponse.json(
    { error: 'Unable to complete the scan right now. Please try again.' },
    { status: 500 }
  );
}
