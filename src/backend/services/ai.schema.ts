import { Type, type Schema } from '@google/genai';
import { z } from 'zod';
import type { AiScamAssessment } from '@/shared/types/scan';

/**
 * Strict Gemini structured JSON schema for explainable scam assessments.
 */
export const AI_ASSESSMENT_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    riskScore: {
      type: Type.NUMBER,
      description: 'Overall scam risk score from 0 (completely safe) to 100 (confirmed scam).',
    },
    verdict: {
      type: Type.STRING,
      enum: ['safe', 'suspicious', 'high_risk'],
      description: 'Overall risk classification.',
    },
    category: {
      type: Type.STRING,
      description: 'Concise threat type such as Phishing, Bank KYC Scam, Fake Job Offer, or Legitimate Notice.',
    },
    summary: {
      type: Type.STRING,
      description: 'Calm, plain-English 2-sentence summary explaining the verdict.',
    },
    tactics: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Psychological manipulation tactics spotted (e.g., Artificial Urgency, Authority Impersonation). Empty array if safe.',
    },
    redFlags: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          quote: {
            type: Type.STRING,
            description: 'Short verbatim quote or URL snippet from the analyzed content.',
          },
          reason: {
            type: Type.STRING,
            description: 'Clear explanation of why this snippet indicates risk.',
          },
          severity: {
            type: Type.STRING,
            enum: ['low', 'medium', 'high'],
          },
        },
        required: ['quote', 'reason', 'severity'],
      },
    },
    safeNextSteps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          action: { type: Type.STRING },
          why: { type: Type.STRING },
        },
        required: ['action', 'why'],
      },
      description: '2 to 4 clear, actionable steps the user should take before interacting.',
    },
    ifAlreadyEngaged: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          action: { type: Type.STRING },
          why: { type: Type.STRING },
        },
        required: ['action', 'why'],
      },
      description: '2 to 3 immediate damage-control steps if the user already clicked, replied, or shared info.',
    },
  },
  required: [
    'riskScore',
    'verdict',
    'category',
    'summary',
    'tactics',
    'redFlags',
    'safeNextSteps',
    'ifAlreadyEngaged',
  ],
};

const RiskSeveritySchema = z.enum(['low', 'medium', 'high']);

const AiAssessmentZodSchema = z.object({
  riskScore: z.number().min(0).max(100),
  verdict: z.enum(['safe', 'suspicious', 'high_risk']),
  category: z.string().min(1),
  summary: z.string().min(1),
  tactics: z.array(z.string()),
  redFlags: z.array(
    z.object({
      quote: z.string().min(1),
      reason: z.string().min(1),
      severity: RiskSeveritySchema,
    })
  ),
  safeNextSteps: z
    .array(z.object({ action: z.string().min(1), why: z.string().min(1) }))
    .min(1),
  ifAlreadyEngaged: z
    .array(z.object({ action: z.string().min(1), why: z.string().min(1) }))
    .min(1),
});

/**
 * Parses and strictly validates the JSON string returned by Gemini.
 */
export function parseAiAssessmentJson(rawJson: string): AiScamAssessment {
  const parsed: unknown = JSON.parse(rawJson);
  const validated = AiAssessmentZodSchema.parse(parsed);
  return {
    ...validated,
    riskScore: Math.round(validated.riskScore),
  };
}
