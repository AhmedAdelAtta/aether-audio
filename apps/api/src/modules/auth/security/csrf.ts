import { createHmac } from 'node:crypto';

import { ForbiddenException } from '@nestjs/common';

import { ADMIN_CSRF_HEADER } from '@aether/shared';

import type { Request } from 'express';

import { hashToken, verifyToken } from './session-token';

const CSRF_CONTEXT = 'aether-admin-csrf-v1';

export function deriveCsrfToken(sessionToken: string): string {
  return createHmac('sha256', sessionToken)
    .update(CSRF_CONTEXT)
    .digest('base64url');
}

export function createCsrfToken(sessionToken: string): {
  token: string;
  hash: string;
} {
  const token = deriveCsrfToken(sessionToken);

  return {
    token,
    hash: hashToken(token),
  };
}

export function assertValidCsrfToken(
  request: Request,
  storedHash: string,
): void {
  const token = request.headers[ADMIN_CSRF_HEADER];

  if (typeof token !== 'string' || !verifyToken(token, storedHash)) {
    throw new ForbiddenException('Invalid or missing CSRF token.');
  }
}
