import { describe, expect, it } from 'vitest';

import { ADMIN_SESSION_DURATION_SECONDS } from '@aether/shared';

import {
  createSecureToken,
  hashToken,
  isValidToken,
  verifyToken,
  createSessionExpiration,
  isSessionExpired,
} from './session-token';

describe('Administrator session security', () => {
  it('generates a secure token', () => {
    const { token } = createSecureToken();

    expect(token).toHaveLength(43);

    expect(isValidToken(token)).toBe(true);
  });

  it('generates a SHA-256 token hash', () => {
    const { hash } = createSecureToken();

    expect(hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it('generates unique tokens', () => {
    const first = createSecureToken();

    const second = createSecureToken();

    expect(first.token).not.toBe(second.token);

    expect(first.hash).not.toBe(second.hash);
  });

  it('stores a hash rather than the raw token', () => {
    const { token, hash } = createSecureToken();

    expect(token).not.toBe(hash);
  });

  it('produces deterministic token hashes', () => {
    const { token, hash } = createSecureToken();

    expect(hashToken(token)).toBe(hash);
  });

  it('verifies a matching token', () => {
    const { token, hash } = createSecureToken();

    expect(verifyToken(token, hash)).toBe(true);
  });

  it('rejects a different token', () => {
    const first = createSecureToken();

    const second = createSecureToken();

    expect(verifyToken(first.token, second.hash)).toBe(false);
  });

  it('rejects malformed tokens', () => {
    const { hash } = createSecureToken();

    expect(verifyToken('invalid', hash)).toBe(false);
  });

  it('rejects malformed stored hashes', () => {
    const { token } = createSecureToken();

    expect(verifyToken(token, 'invalid')).toBe(false);
  });

  it('rejects using a stored hash as a token', () => {
    const { hash } = createSecureToken();

    expect(verifyToken(hash, hash)).toBe(false);
  });

  it('calculates the configured session lifetime', () => {
    const now = new Date('2026-01-01T10:00:00.000Z');

    const expiresAt = createSessionExpiration(now);

    expect(expiresAt.getTime() - now.getTime()).toBe(
      ADMIN_SESSION_DURATION_SECONDS * 1000,
    );
  });

  it('accepts an unexpired session', () => {
    const now = new Date('2026-01-01T10:00:00.000Z');

    expect(isSessionExpired(createSessionExpiration(now), now)).toBe(false);
  });

  it('rejects an expired session', () => {
    const expiresAt = new Date('2026-01-01T10:00:00.000Z');

    const now = new Date('2026-01-01T11:00:00.000Z');

    expect(isSessionExpired(expiresAt, now)).toBe(true);
  });

  it('expires at the exact expiration boundary', () => {
    const now = new Date('2026-01-01T10:00:00.000Z');

    expect(isSessionExpired(now, now)).toBe(true);
  });
});
