import type { HeuristicSignal, RiskSeverity, UrlHeuristicFinding } from '@/shared/types/scan';

interface TextPatternRule {
  code: string;
  label: string;
  severity: RiskSeverity;
  weight: number;
  detail: string;
  pattern: RegExp;
}

interface BrandDomainRule {
  brand: string;
  mentionPattern: RegExp;
  officialDomains: string[];
}

const MAX_SCORE = 100;

const TEXT_RULES: TextPatternRule[] = [
  {
    code: 'CREDENTIAL_OR_OTP_LURE',
    label: 'Requests Sensitive Codes or Credentials',
    severity: 'high',
    weight: 35,
    detail: 'Asks for OTP, UPI PIN, CVV, password, Aadhaar/PAN, or bank verification details.',
    pattern: /\b(otp|upi\s*pin|cvv|mpin|netbanking\s*password|share\s*pin|verify\s*kyc|update\s*kyc)\b/i,
  },
  {
    code: 'URGENCY_PRESSURE',
    label: 'Artificial Urgency or Deadline Threat',
    severity: 'high',
    weight: 25,
    detail: 'Pressures immediate action with threats of suspension, arrest, or expiry within hours.',
    pattern: /\b(within\s*\d+\s*(hour|hr|min)|immediately|act\s*now|account\s*(will\s*be\s*)?(blocked|suspended|frozen)|last\s*warning|digital\s*arrest)\b/i,
  },
  {
    code: 'FAKE_REWARD_OR_JOB',
    label: 'Unrealistic Prize, Refund, or Easy-Income Lure',
    severity: 'medium',
    weight: 25,
    detail: 'Promises guaranteed daily income, lottery winnings, or unsolicited cashback/refunds.',
    pattern: /\b(earn\s*(rs\.?|₹|\$)?\s*\d[\d,]*\s*(daily|per\s*day)|won\s*(a\s*)?(lottery|prize|iphone|cashback)|part[- ]time\s*job.*(whatsapp|telegram)|claim\s*(your\s*)?(prize|reward|refund))\b/i,
  },
  {
    code: 'ADVANCE_FEE_REQUEST',
    label: 'Upfront Fee or Payment Trap',
    severity: 'high',
    weight: 30,
    detail: 'Requests a processing, customs, registration, or activation fee to unlock money or delivery.',
    pattern: /\b(processing\s*fee|customs\s*fee|registration\s*fee|pay\s*(rs\.?|₹|\$)\s*\d+.*(unlock|release|claim)|security\s*deposit\s*to\s*withdraw)\b/i,
  },
  {
    code: 'OFF_PLATFORM_REDIRECT',
    label: 'Moves Conversation to Private Messaging App',
    severity: 'medium',
    weight: 15,
    detail: 'Pushes users to continue privately on WhatsApp or Telegram where fraud protections are weaker.',
    pattern: /\b(contact\s*(us\s*)?on\s*(whatsapp|telegram)|wa\.me\/|t\.me\/|dm\s*on\s*telegram)\b/i,
  },
  {
    code: 'DIGITAL_ARREST_IMPERSONATION',
    label: 'Law-Enforcement or Digital Arrest Coercion',
    severity: 'high',
    weight: 45,
    detail: 'Impersonates police, CBI, ED, or customs claiming a seized parcel or digital arrest.',
    pattern: /\b(digital\s*arrest|(cbi|ed|cyber\s*police|narcotics)\s*(case|warrant|summon|officer)|(fedex|dhl|customs)\s*(parcel|package).*(seized|illegal|drugs)|skype\s*verification\s*with\s*police)\b/i,
  },
  {
    code: 'UPI_COLLECT_OR_TAX_REFUND',
    label: 'Fake UPI Refund or Tax/ID Verification Trap',
    severity: 'high',
    weight: 35,
    detail: 'Tricks users into entering UPI PIN to receive money or claims fake ITR/PAN/Aadhaar refunds.',
    pattern: /\b(enter\s*upi\s*pin\s*to\s*(receive|claim|get)|scan\s*qr\s*to\s*receive|(itr|income\s*tax)\s*refund.*(link|click|claim)|(pan|aadhaar|aadhar)\s*(will\s*be\s*)?(deactivated|suspended|blocked))\b/i,
  },
];

const BRAND_RULES: BrandDomainRule[] = [
  { brand: 'SBI', mentionPattern: /\b(sbi|state\s*bank\s*of\s*india)\b/i, officialDomains: ['sbi.co.in', 'onlinesbi.sbi'] },
  { brand: 'HDFC Bank', mentionPattern: /\bhdfc\b/i, officialDomains: ['hdfcbank.com'] },
  { brand: 'ICICI Bank', mentionPattern: /\bicici\b/i, officialDomains: ['icicibank.com'] },
  { brand: 'Axis Bank', mentionPattern: /\baxis\s*bank\b/i, officialDomains: ['axisbank.com'] },
  { brand: 'PayPal', mentionPattern: /\bpaypal\b/i, officialDomains: ['paypal.com'] },
  { brand: 'Amazon', mentionPattern: /\bamazon\b/i, officialDomains: ['amazon.in', 'amazon.com'] },
  { brand: 'Microsoft', mentionPattern: /\bmicrosoft\b/i, officialDomains: ['microsoft.com', 'live.com'] },
  { brand: 'Income Tax Dept', mentionPattern: /\bincome\s*tax\b/i, officialDomains: ['incometax.gov.in'] },
];

function extractSenderDomain(senderOrUrl?: string): string | null {
  if (!senderOrUrl) return null;
  const emailMatch = /@([a-z0-9.-]+\.[a-z]{2,})$/i.exec(senderOrUrl.trim());
  return emailMatch ? emailMatch[1].toLowerCase() : null;
}

function matchesOfficialDomain(host: string, officialDomains: string[]): boolean {
  return officialDomains.some(
    (domain) => host === domain || host.endsWith(`.${domain}`)
  );
}

function detectBrandMismatch(
  content: string,
  urls: UrlHeuristicFinding[],
  senderOrUrl?: string
): HeuristicSignal | null {
  const domainsToCheck = urls.map((item) => item.hostname);
  const senderDomain = extractSenderDomain(senderOrUrl);
  if (senderDomain) domainsToCheck.push(senderDomain);
  if (domainsToCheck.length === 0) return null;

  for (const rule of BRAND_RULES) {
    if (!rule.mentionPattern.test(content)) continue;
    const hasUnrelatedDomain = domainsToCheck.some(
      (host) => !matchesOfficialDomain(host, rule.officialDomains)
    );
    if (hasUnrelatedDomain) {
      return {
        code: 'BRAND_DOMAIN_MISMATCH',
        label: `Possible ${rule.brand} Impersonation`,
        severity: 'high',
        detail: `Message references ${rule.brand} but links or sends from a non-official domain (${domainsToCheck[0]}).`,
      };
    }
  }
  return null;
}

/**
 * Evaluates text content and sender/URL metadata for social-engineering indicators.
 */
export function analyzeTextHeuristics(
  content: string,
  urls: UrlHeuristicFinding[],
  senderOrUrl?: string
): { score: number; signals: HeuristicSignal[] } {
  const signals: HeuristicSignal[] = [];
  let score = 0;

  for (const rule of TEXT_RULES) {
    if (rule.pattern.test(content)) {
      score += rule.weight;
      signals.push({
        code: rule.code,
        label: rule.label,
        severity: rule.severity,
        detail: rule.detail,
      });
    }
  }

  const mismatch = detectBrandMismatch(content, urls, senderOrUrl);
  if (mismatch) {
    score += 35;
    signals.push(mismatch);
  }

  return { score: Math.min(MAX_SCORE, score), signals };
}
