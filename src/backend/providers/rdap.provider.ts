import { TtlCache } from '@/backend/lib/cache';
import { fetchJsonWithSsrfGuard } from '@/backend/lib/http';
import { isIpv4Literal, isSafePublicHost } from '@/backend/lib/ssrf-guard';

export const NEW_DOMAIN_THRESHOLD_DAYS = 30;
const RDAP_TIMEOUT_MS = 4_000;
const RDAP_CACHE_TTL_MS = 30 * 60 * 1000;
const MS_PER_DAY = 86_400_000;

const MULTI_PART_TLDS = new Set([
  'co.in', 'org.in', 'net.in', 'gov.in', 'ac.in',
  'co.uk', 'org.uk', 'ac.uk', 'com.au', 'co.jp',
]);

interface RdapEvent {
  eventAction?: string;
  eventDate?: string;
}

interface RdapResponse {
  events?: RdapEvent[];
}

export interface DomainAgeResult {
  domainAgeDays: number | null;
  domainAgeStatus: 'new' | 'established' | 'unknown';
}

const UNKNOWN_RESULT: DomainAgeResult = {
  domainAgeDays: null,
  domainAgeStatus: 'unknown',
};

const rdapCache = new TtlCache<DomainAgeResult>(RDAP_CACHE_TTL_MS);

/**
 * Extracts the apex/registrable domain used for RDAP lookups.
 */
export function extractRegistrableDomain(hostname: string): string {
  const parts = hostname.trim().toLowerCase().replace(/\.$/, '').split('.');
  if (parts.length <= 2) return parts.join('.');
  const lastTwo = parts.slice(-2).join('.');
  if (MULTI_PART_TLDS.has(lastTwo) && parts.length >= 3) {
    return parts.slice(-3).join('.');
  }
  return lastTwo;
}

function parseRegistrationAgeDays(events?: RdapEvent[]): number | null {
  if (!Array.isArray(events)) return null;
  const regEvent = events.find(
    (item) => item.eventAction?.toLowerCase() === 'registration' && item.eventDate
  );
  if (!regEvent?.eventDate) return null;
  const parsedTime = Date.parse(regEvent.eventDate);
  if (Number.isNaN(parsedTime)) return null;
  return Math.max(0, Math.floor((Date.now() - parsedTime) / MS_PER_DAY));
}

/**
 * Queries public RDAP metadata to determine domain registration age.
 * Enforces SSRF protection and treats unsupported TLDs (HTTP 404) as unknown.
 */
export async function lookupDomainAge(hostname: string): Promise<DomainAgeResult> {
  if (!isSafePublicHost(hostname) || isIpv4Literal(hostname)) {
    return UNKNOWN_RESULT;
  }

  const domain = extractRegistrableDomain(hostname);
  const cached = rdapCache.get(domain);
  if (cached) return cached;

  try {
    const url = `https://rdap.org/domain/${encodeURIComponent(domain)}`;
    const { data } = await fetchJsonWithSsrfGuard<RdapResponse>(url, RDAP_TIMEOUT_MS);
    const ageDays = parseRegistrationAgeDays(data?.events);

    if (ageDays === null) {
      rdapCache.set(domain, UNKNOWN_RESULT);
      return UNKNOWN_RESULT;
    }

    const result: DomainAgeResult = {
      domainAgeDays: ageDays,
      domainAgeStatus: ageDays < NEW_DOMAIN_THRESHOLD_DAYS ? 'new' : 'established',
    };
    rdapCache.set(domain, result);
    return result;
  } catch {
    return UNKNOWN_RESULT;
  }
}

export function clearRdapCache(): void {
  rdapCache.clear();
}
