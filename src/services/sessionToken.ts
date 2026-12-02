/**
 * Single in-memory session token store for CareerOS API requests.
 *
 * Security design:
 * - Held strictly in JS/React memory (never persisted to localStorage or sessionStorage).
 * - Sent via `Authorization: Bearer <token>` alongside the server-managed `HttpOnly` session cookie.
 * - Guarantees reliable authentication in embedded cross-origin iframe previews where browsers may
 *   restrict third-party cookies, while `HttpOnly; Secure; SameSite=None; Partitioned` cookies
 *   preserve sessions seamlessly across full page refreshes.
 */

let inMemorySessionToken: string | null = null;

export function getSessionToken(): string | null {
  return inMemorySessionToken;
}

export function setSessionToken(token: string | null | undefined): void {
  if (typeof token === 'string' && token.trim().length >= 32) {
    inMemorySessionToken = token.trim();
  } else {
    inMemorySessionToken = null;
  }
}

export function clearSessionToken(): void {
  inMemorySessionToken = null;
}

export function buildAuthHeaders(
  extra: Record<string, string> = {}
): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'X-Requested-With': 'CareerOS',
    ...extra,
  };
  if (inMemorySessionToken) {
    headers.Authorization = `Bearer ${inMemorySessionToken}`;
  }
  return headers;
}
