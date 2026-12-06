import { analyzeTextHeuristics } from '@/backend/lib/text-heuristics';
import { analyzeUrls } from '@/backend/lib/url-heuristics';
import { lookupDomainAge } from '@/backend/providers/rdap.provider';
import { generateScamAssessment } from '@/backend/services/ai.service';
import {
  buildDeterministicFallback,
  reconcileAssessmentWithForensics,
} from '@/backend/services/fallback';
import type {
  AnalysisMode,
  ForensicSummary,
  HeuristicSignal,
  ScanRequest,
  ScanResponse,
  UrlHeuristicFinding,
} from '@/shared/types/scan';

const NEW_DOMAIN_SCORE_BOOST = 30;
const MAX_SCORE = 100;

async function enrichUrlsWithRdap(
  urls: UrlHeuristicFinding[]
): Promise<{ enrichedUrls: UrlHeuristicFinding[]; rdapSignals: HeuristicSignal[] }> {
  const rdapSignals: HeuristicSignal[] = [];

  const enrichedUrls = await Promise.all(
    urls.map(async (item) => {
      const age = await lookupDomainAge(item.hostname);
      if (age.domainAgeStatus !== 'new' || age.domainAgeDays === null) {
        return { ...item, ...age };
      }

      rdapSignals.push({
        code: 'NEWLY_REGISTERED_DOMAIN',
        label: 'Newly Registered Domain (< 30 Days)',
        severity: 'high',
        detail: `${item.hostname} was registered only ${age.domainAgeDays} day(s) ago, a strong phishing indicator.`,
      });

      return {
        ...item,
        ...age,
        score: Math.min(MAX_SCORE, item.score + NEW_DOMAIN_SCORE_BOOST),
        flags: [...item.flags, `Domain registered ${age.domainAgeDays} day(s) ago`],
      };
    })
  );

  return { enrichedUrls, rdapSignals };
}

/**
 * Orchestrates the two-stage scan: deterministic URL/text/RDAP forensics
 * followed by Gemini 3.5 Flash-Lite explainable assessment with deterministic failover.
 */
export async function runScamScan(request: ScanRequest): Promise<ScanResponse> {
  const rawUrls = analyzeUrls(request.content, request.senderOrUrl);
  const { enrichedUrls, rdapSignals } = await enrichUrlsWithRdap(rawUrls);
  const textResult = analyzeTextHeuristics(request.content, enrichedUrls, request.senderOrUrl);

  const highestUrlScore = enrichedUrls.reduce((max, u) => Math.max(max, u.score), 0);
  const deterministicScore = Math.min(
    MAX_SCORE,
    Math.max(highestUrlScore, textResult.score) +
      Math.round(Math.min(highestUrlScore, textResult.score) * 0.4)
  );

  const forensics: ForensicSummary = {
    deterministicScore,
    extractedUrls: enrichedUrls,
    signals: [...rdapSignals, ...textResult.signals],
  };

  let analysisMode: AnalysisMode = 'hybrid_ai';
  let assessment;
  try {
    const rawAssessment = await generateScamAssessment(request, forensics);
    assessment = reconcileAssessmentWithForensics(rawAssessment, forensics);
  } catch (error: unknown) {
    console.warn('[scan.service] Gemini unavailable; falling back to deterministic forensics:', error);
    assessment = buildDeterministicFallback(forensics);
    analysisMode = 'deterministic_fallback';
  }

  return {
    channel: request.channel,
    analyzedAt: new Date().toISOString(),
    analysisMode,
    forensics,
    assessment,
  };
}
