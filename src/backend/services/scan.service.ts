import { analyzeTextHeuristics } from '@/backend/lib/text-heuristics';
import { analyzeUrls } from '@/backend/lib/url-heuristics';
import { lookupDomainAge } from '@/backend/providers/rdap.provider';
import { generateScamAssessment } from '@/backend/services/ai.service';
import type {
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
 * followed by Gemini 2.5 Flash explainable assessment.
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

  const assessment = await generateScamAssessment(request, forensics);

  return {
    channel: request.channel,
    analyzedAt: new Date().toISOString(),
    forensics,
    assessment,
  };
}
