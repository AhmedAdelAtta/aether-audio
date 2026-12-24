import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

import { ADMIN_SESSION_DURATION_SECONDS } from '@aether/shared';

const TOKEN_BYTES = 32;

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

const HASH_PATTERN = /^[0-9a-f]{64}$/;

export interface SecureToken {
  token: string;
  hash: string;
}

export function isValidToken(token: string): boolean {
  return TOKEN_PATTERN.test(token);
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token, 'utf8').digest('hex');
}

export function createSecureToken(): SecureToken {
  const token = randomBytes(TOKEN_BYTES).toString('base64url');

  return {
    token,
    hash: hashToken(token),
  };
}

export function verifyToken(token: string, storedHash: string): boolean {
  if (!isValidToken(token) || !HASH_PATTERN.test(storedHash)) {
    return false;
  }

  const actualHash = Buffer.from(hashToken(token), 'hex');

  const expectedHash = Buffer.from(storedHash, 'hex');

  return timingSafeEqual(actualHash, expectedHash);
}

export function createSessionExpiration(now: Date = new Date()): Date {
  return new Date(now.getTime() + ADMIN_SESSION_DURATION_SECONDS * 1000);
}

export function isSessionExpired(
  expiresAt: Date,
  now: Date = new Date(),
): boolean {
  return expiresAt.getTime() <= now.getTime();
}
