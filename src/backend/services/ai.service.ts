import { GoogleGenAI } from '@google/genai';
import { HttpError } from '@/backend/lib/api-error';
import { withTransientRetry } from '@/backend/lib/http';
import { buildScamAnalysisPrompt, SYSTEM_INSTRUCTION } from '@/backend/services/ai.prompts';
import { AI_ASSESSMENT_SCHEMA, parseAiAssessmentJson } from '@/backend/services/ai.schema';
import type { AiScamAssessment, ForensicSummary, ScanRequest } from '@/shared/types/scan';

const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
const AI_TEMPERATURE = 0.2;

/**
 * Invokes Gemini 3.5 Flash-Lite with strict JSON schema output, anti-injection
 * delimiters, and a single bounded retry on transient upstream errors.
 */
export async function generateScamAssessment(
  request: ScanRequest,
  forensics: ForensicSummary
): Promise<AiScamAssessment> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new HttpError('AI analysis service is not configured on this server.', 503);
  }

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  const prompt = buildScamAnalysisPrompt(request, forensics);
  const client = new GoogleGenAI({ apiKey });

  const response = await withTransientRetry(() =>
    client.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: AI_TEMPERATURE,
        responseMimeType: 'application/json',
        responseSchema: AI_ASSESSMENT_SCHEMA,
      },
    })
  );

  const rawText = response.text?.trim();
  if (!rawText) {
    throw new HttpError('AI service returned an empty assessment. Please retry.', 502);
  }

  return parseAiAssessmentJson(rawText);
}
