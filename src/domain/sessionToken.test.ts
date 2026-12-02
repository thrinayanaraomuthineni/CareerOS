import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAuthHeaders,
  clearSessionToken,
  getSessionToken,
  setSessionToken,
} from '../services/sessionToken';

const VALID_HEX_TOKEN =
  'a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90';

describe('sessionToken in-memory auth header helper', () => {
  it('sets, trims, rejects short/invalid tokens, and clears cleanly', () => {
    clearSessionToken();
    assert.equal(getSessionToken(), null);

    // Rejects tokens shorter than 32 chars
    setSessionToken('short_token');
    assert.equal(getSessionToken(), null);

    // Accepts valid cryptographic tokens and trims whitespace
    setSessionToken(`  ${VALID_HEX_TOKEN}  `);
    assert.equal(getSessionToken(), VALID_HEX_TOKEN);

    setSessionToken('   ');
    assert.equal(getSessionToken(), null);

    setSessionToken(VALID_HEX_TOKEN);
    clearSessionToken();
    assert.equal(getSessionToken(), null);
  });

  it('attaches X-Requested-With and Authorization Bearer only when token is present', () => {
    clearSessionToken();
    const unauthHeaders = buildAuthHeaders({ 'Content-Type': 'application/json' });
    assert.equal(unauthHeaders['X-Requested-With'], 'CareerOS');
    assert.equal(unauthHeaders['Content-Type'], 'application/json');
    assert.equal(unauthHeaders['Authorization'], undefined);

    setSessionToken(VALID_HEX_TOKEN);
    const authHeaders = buildAuthHeaders();
    assert.equal(authHeaders['X-Requested-With'], 'CareerOS');
    assert.equal(authHeaders['Authorization'], `Bearer ${VALID_HEX_TOKEN}`);

    clearSessionToken();
  });
});
