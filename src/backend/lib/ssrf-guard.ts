const IPV4_REGEX = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;

const BLOCKED_EXACT_HOSTS = new Set([
  'localhost',
  'localhost.localdomain',
  '::1',
  '::',
]);

const BLOCKED_SUFFIXES = [
  '.local',
  '.localhost',
  '.internal',
  '.lan',
  '.home.arpa',
];

const BLOCKED_IPV6_PREFIXES = ['fc', 'fd', 'fe80:', '::ffff:'];

const BLOCKED_IPV4_RANGES: ReadonlyArray<readonly [number, number, number]> = [
  [0, 0, 255],
  [10, 0, 255],
  [100, 64, 127],
  [127, 0, 255],
  [169, 254, 254],
  [172, 16, 31],
  [192, 168, 168],
];

function parseIpv4Octets(host: string): [number, number, number, number] | null {
  const match = IPV4_REGEX.exec(host);
  if (!match) return null;
  const octets = match.slice(1).map(Number);
  if (octets.some((octet) => octet > 255)) return null;
  return [octets[0], octets[1], octets[2], octets[3]];
}

/**
 * Returns true if the string is an IPv4 address literal.
 */
export function isIpv4Literal(host: string): boolean {
  return parseIpv4Octets(host.trim()) !== null;
}

function isBlockedIpv4(host: string): boolean {
  const octets = parseIpv4Octets(host);
  if (!octets) return false;
  const [first, second] = octets;
  return BLOCKED_IPV4_RANGES.some(
    ([net, minSecond, maxSecond]) =>
      first === net && second >= minSecond && second <= maxSecond
  );
}

function isBlockedIpv6(host: string): boolean {
  const normalized = host.replace(/^\[|\]$/g, '').toLowerCase();
  if (!normalized.includes(':')) return false;
  if (BLOCKED_EXACT_HOSTS.has(normalized)) return true;
  return BLOCKED_IPV6_PREFIXES.some((prefix) => normalized.startsWith(prefix));
}

/**
 * Guards outbound metadata lookups (e.g., RDAP) against SSRF by rejecting
 * loopback, private RFC1918, cloud-metadata, link-local, and local-DNS hosts.
 */
export function isSafePublicHost(hostname: string): boolean {
  const normalized = hostname.trim().toLowerCase().replace(/\.$/, '');
  if (!normalized || !normalized.includes('.')) {
    return false;
  }
  if (BLOCKED_EXACT_HOSTS.has(normalized)) {
    return false;
  }
  if (BLOCKED_SUFFIXES.some((suffix) => normalized.endsWith(suffix))) {
    return false;
  }
  if (isBlockedIpv4(normalized) || isBlockedIpv6(normalized)) {
    return false;
  }
  return true;
}
