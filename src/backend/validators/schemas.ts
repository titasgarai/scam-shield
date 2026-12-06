import { z } from 'zod';

export const MAX_CONTENT_LENGTH = 4000;
export const MAX_SENDER_OR_URL_LENGTH = 500;

export const InputChannelSchema = z.enum(['message', 'email', 'website', 'offer']);

/**
 * Validates incoming scan payloads before any heuristic, RDAP, or AI call executes.
 */
export const ScanRequestSchema = z.object({
  channel: InputChannelSchema,
  content: z
    .string()
    .trim()
    .min(5, 'Please provide at least 5 characters of content to analyze.')
    .max(
      MAX_CONTENT_LENGTH,
      `Content must be ${MAX_CONTENT_LENGTH} characters or fewer.`
    ),
  senderOrUrl: z
    .string()
    .trim()
    .max(
      MAX_SENDER_OR_URL_LENGTH,
      `Sender or URL must be ${MAX_SENDER_OR_URL_LENGTH} characters or fewer.`
    )
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
});

export type ValidatedScanRequest = z.infer<typeof ScanRequestSchema>;
