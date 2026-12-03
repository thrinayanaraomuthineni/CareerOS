/**
 * Pure HTTP/HTTPS URL validation and normalization helper.
 *
 * Allows only valid `http:` and `https:` URLs (and normalizes legitimate
 * bare hostnames such as `github.com/student` to `https://...`).
 * Rejects dangerous or unsupported schemes (`javascript:`, `data:`,
 * `vbscript:`, `file:`, `mailto:`, etc.), protocol-relative URLs, control
 * characters, malformed strings, and values exceeding `maxLen`.
 */

const CONTROL_CHAR_PATTERN = /[\u0000-\u001F\u007F]/;
const EXPLICIT_SCHEME_PATTERN = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;
const HTTP_SCHEME_PATTERN = /^https?:\/\//i;
const BARE_HOST_WITH_PORT_PATTERN =
  /^[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?)+:\d{1,5}(?:[/?#]|$)/;
const BARE_HOSTNAME_PATTERN =
  /^[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?)+(?:[/?#]|$)/;
const VALID_HOSTNAME_PATTERN =
  /^(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,63}$/;

export function sanitizeSafeHttpUrl(
  raw: unknown,
  maxLen = 300
): string | undefined {
  if (typeof raw !== 'string') return undefined;
  if (!Number.isFinite(maxLen) || maxLen <= 0) return undefined;

  const trimmed = raw.trim();
  if (!trimmed) return undefined;

  // Reject ASCII control chars (tabs/newlines can bypass naive scheme checks) and whitespace
  if (CONTROL_CHAR_PATTERN.test(trimmed) || /\s/.test(trimmed)) {
    return undefined;
  }

  // Reject protocol-relative URLs (//example.com), relative paths (/foo), and backslashes
  if (trimmed.startsWith('//') || trimmed.startsWith('/') || trimmed.includes('\\')) {
    return undefined;
  }

  let candidate: string;
  if (HTTP_SCHEME_PATTERN.test(trimmed)) {
    candidate = trimmed;
  } else if (EXPLICIT_SCHEME_PATTERN.test(trimmed)) {
    // Allow bare host:port (e.g. example.com:8080/path) only when before ':' is a dotted hostname
    // and immediately after ':' is a numeric port. Reject all other explicit schemes (javascript:, data:, etc.).
    if (BARE_HOST_WITH_PORT_PATTERN.test(trimmed)) {
      candidate = `https://${trimmed}`;
    } else {
      return undefined;
    }
  } else if (BARE_HOSTNAME_PATTERN.test(trimmed)) {
    candidate = `https://${trimmed}`;
  } else {
    return undefined;
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return undefined;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return undefined;
  }

  // Disallow embedded credentials (e.g. https://user:pass@evil.com)
  if (parsed.username || parsed.password) {
    return undefined;
  }

  // Require a valid public-style dotted hostname with alphabetic TLD
  if (!VALID_HOSTNAME_PATTERN.test(parsed.hostname)) {
    return undefined;
  }

  // Avoid adding a synthetic trailing slash when the original input had none
  const hasExplicitTrailingSlash = trimmed.endsWith('/');
  let normalized = parsed.href;
  if (
    !hasExplicitTrailingSlash &&
    parsed.pathname === '/' &&
    !parsed.search &&
    !parsed.hash &&
    normalized.endsWith('/')
  ) {
    normalized = normalized.slice(0, -1);
  }

  if (normalized.length > maxLen) {
    return undefined;
  }

  return normalized;
}
