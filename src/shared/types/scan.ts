export type InputChannel = 'message' | 'email' | 'website' | 'offer';

export type VerdictLevel = 'safe' | 'suspicious' | 'high_risk';

export type RiskSeverity = 'low' | 'medium' | 'high';

export interface ScanRequest {
  channel: InputChannel;
  content: string;
  senderOrUrl?: string;
}

export interface UrlHeuristicFinding {
  url: string;
  hostname: string;
  score: number;
  flags: string[];
  domainAgeDays: number | null;
  domainAgeStatus: 'new' | 'established' | 'unknown';
}

export interface HeuristicSignal {
  code: string;
  label: string;
  severity: RiskSeverity;
  detail: string;
}

export interface ForensicSummary {
  deterministicScore: number;
  extractedUrls: UrlHeuristicFinding[];
  signals: HeuristicSignal[];
}

export interface RedFlagEvidence {
  quote: string;
  reason: string;
  severity: RiskSeverity;
}

export interface GuidanceStep {
  action: string;
  why: string;
}

export interface AiScamAssessment {
  riskScore: number;
  verdict: VerdictLevel;
  category: string;
  summary: string;
  tactics: string[];
  redFlags: RedFlagEvidence[];
  safeNextSteps: GuidanceStep[];
  ifAlreadyEngaged: GuidanceStep[];
}

export type AnalysisMode = 'hybrid_ai' | 'deterministic_fallback';

export interface ScanResponse {
  channel: InputChannel;
  analyzedAt: string;
  analysisMode?: AnalysisMode;
  forensics: ForensicSummary;
  assessment: AiScamAssessment;
}
