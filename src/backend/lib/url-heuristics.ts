import type { UrlHeuristicFinding } from '@/shared/types/scan';
import { isIpv4Literal } from '@/backend/lib/ssrf-guard';

const URL_EXTRACT_REGEX =
  /\b(?:https?:\/\/|www\.)[^\s<>"{}|\\^`[\]]+/gi;
const BARE_DOMAIN_REGEX =
  /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}(?:\/[^\s]*)?$/i;
const MAX_URLS_PER_SCAN = 5;
const MAX_SUBDOMAIN_LABELS = 3;
const MAX_SCORE = 100;

const RISKY_TLDS = new Set([
  'xyz', 'top', 'tk', 'ml', 'ga', 'cf', 'gq', 'click', 'buzz', 'work', 'zip', 'mov',
]);

const SHORTENER_HOSTS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'cutt.ly', 'rb.gy', 'is.gd', 'ow.ly', 'shorturl.at',
]);

const SUSPICIOUS_KEYWORDS = [
  'kyc', 'verify', 'login', 'secure', 'update', 'wallet', 'claim', 'reward', 'urgent', 'unlock',
];

function cleanUrlTrailingPunctuation(raw: string): string {
  return raw.replace(/[),.;!?]+$/, '');
}

function toParsableUrl(candidate: string): URL | null {
  const trimmed = cleanUrlTrailingPunctuation(candidate.trim());
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    return new URL(withScheme);
  } catch {
    return null;
  }
}

/**
 * Extracts unique candidate URLs from message text and an optional sender/URL field.
 */
export function extractCandidateUrls(content: string, senderOrUrl?: string): string[] {
  const found = new Set<string>();
  const matches = content.match(URL_EXTRACT_REGEX) ?? [];
  for (const match of matches) {
    found.add(cleanUrlTrailingPunctuation(match));
  }

  if (senderOrUrl) {
    const trimmed = senderOrUrl.trim();
    if (/^https?:\/\//i.test(trimmed) || BARE_DOMAIN_REGEX.test(trimmed)) {
      found.add(cleanUrlTrailingPunctuation(trimmed));
    }
  }

  return Array.from(found).slice(0, MAX_URLS_PER_SCAN);
}

function evaluateHostSignals(parsed: URL, rawUrl: string): { score: number; flags: string[] } {
  const host = parsed.hostname.toLowerCase();
  const labels = host.split('.');
  const tld = labels[labels.length - 1] ?? '';
  let score = 0;
  const flags: string[] = [];

  if (parsed.protocol === 'http:' && rawUrl.toLowerCase().startsWith('http://')) {
    score += 15;
    flags.push('Uses unencrypted HTTP instead of HTTPS');
  }
  if (rawUrl.includes('@')) {
    score += 35;
    flags.push('Contains "@" credential/redirect obfuscation');
  }
  if (isIpv4Literal(host)) {
    score += 40;
    flags.push('Uses a raw IP address instead of a domain name');
  }
  if (host.includes('xn--')) {
    score += 35;
    flags.push('Contains Punycode (possible lookalike homograph domain)');
  }
  if (SHORTENER_HOSTS.has(host)) {
    score += 20;
    flags.push('Uses a URL shortener hiding the final destination');
  }
  if (RISKY_TLDS.has(tld)) {
    score += 20;
    flags.push(`Uses high-abuse top-level domain (.${tld})`);
  }
  if (labels.length > MAX_SUBDOMAIN_LABELS) {
    score += 15;
    flags.push('Uses excessive subdomains often seen in brand spoofing');
  }
  const keywordHits = SUSPICIOUS_KEYWORDS.filter((kw) => host.includes(kw));
  if (keywordHits.length > 0) {
    score += 20;
    flags.push(`Domain contains phishing-lure keyword (${keywordHits.slice(0, 2).join(', ')})`);
  }

  return { score: Math.min(MAX_SCORE, score), flags };
}

/**
 * Runs deterministic structural heuristics on all extracted URLs.
 */
export function analyzeUrls(content: string, senderOrUrl?: string): UrlHeuristicFinding[] {
  const candidates = extractCandidateUrls(content, senderOrUrl);
  const findings: UrlHeuristicFinding[] = [];

  for (const rawUrl of candidates) {
    const parsed = toParsableUrl(rawUrl);
    if (!parsed) continue;
    const { score, flags } = evaluateHostSignals(parsed, rawUrl);
    findings.push({
      url: parsed.href,
      hostname: parsed.hostname.toLowerCase(),
      score,
      flags,
      domainAgeDays: null,
      domainAgeStatus: 'unknown',
    });
  }

  return findings;
}
