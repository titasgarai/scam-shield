import type {
  AiScamAssessment,
  ForensicSummary,
  RedFlagEvidence,
  VerdictLevel,
} from '@/shared/types/scan';

const HIGH_RISK_THRESHOLD = 70;
const SUSPICIOUS_THRESHOLD = 40;
const FORENSIC_OVERRIDE_TRIGGER = 75;
const FORENSIC_FLOOR_FACTOR = 0.85;

function scoreToVerdict(score: number): VerdictLevel {
  if (score >= HIGH_RISK_THRESHOLD) return 'high_risk';
  if (score >= SUSPICIOUS_THRESHOLD) return 'suspicious';
  return 'safe';
}

function collectFallbackFlags(forensics: ForensicSummary): RedFlagEvidence[] {
  const urlFlags: RedFlagEvidence[] = forensics.extractedUrls
    .filter((u) => u.flags.length > 0)
    .map((u) => ({
      quote: u.hostname,
      reason: u.flags.join('; '),
      severity: u.score >= 50 ? 'high' : 'medium',
    }));

  const textFlags: RedFlagEvidence[] = forensics.signals.map((s) => ({
    quote: s.label,
    reason: s.detail,
    severity: s.severity,
  }));

  return [...urlFlags, ...textFlags];
}

/**
 * Produces a complete, calm safety assessment strictly from deterministic
 * forensics if the upstream Gemini API times out or is temporarily unavailable.
 */
export function buildDeterministicFallback(forensics: ForensicSummary): AiScamAssessment {
  const score = forensics.deterministicScore;
  const verdict = scoreToVerdict(score);
  const redFlags = collectFallbackFlags(forensics);

  return {
    riskScore: score,
    verdict,
    category: verdict === 'safe' ? 'Low Forensic Risk' : 'Forensic Threat Alert',
    summary:
      verdict === 'safe'
        ? 'AI synthesis is temporarily unavailable, and deterministic checks found no major red flags. Still verify sensitive requests via official apps.'
        : 'AI synthesis is temporarily unavailable, but our deterministic forensic engine detected clear high-risk indicators. Treat this content with extreme caution.',
    tactics: forensics.signals.map((s) => s.label),
    redFlags,
    safeNextSteps: [
      {
        action: 'Do not click embedded links, scan unknown QR codes, or share OTP/UPI PINs.',
        why: 'Legitimate banks and agencies never ask for secrets or payments via unsolicited links.',
      },
      {
        action: 'Verify independently using the official app or website you type yourself.',
        why: 'Independent verification prevents lookalike-domain and sender-spoofing traps.',
      },
    ],
    ifAlreadyEngaged: [
      {
        action: 'Change exposed passwords immediately and freeze affected bank/UPI accounts.',
        why: 'Fast containment limits financial loss and account takeover.',
      },
      {
        action: 'Report cyber fraud immediately by dialing 1930 or visiting cybercrime.gov.in.',
        why: 'Early reporting improves the chance of blocking fraudulent transfers.',
      },
    ],
  };
}

/**
 * Prevents under-scoring when deterministic forensics clearly indicate high risk
 * (e.g., strong brand spoofing + newly registered domain) even if AI scores lower.
 */
export function reconcileAssessmentWithForensics(
  assessment: AiScamAssessment,
  forensics: ForensicSummary
): AiScamAssessment {
  if (forensics.deterministicScore < FORENSIC_OVERRIDE_TRIGGER) {
    return assessment;
  }

  const floorScore = Math.round(forensics.deterministicScore * FORENSIC_FLOOR_FACTOR);
  if (assessment.riskScore >= floorScore) {
    return assessment;
  }

  return {
    ...assessment,
    riskScore: floorScore,
    verdict: scoreToVerdict(floorScore),
  };
}
