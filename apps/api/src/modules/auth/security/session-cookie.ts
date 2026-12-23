import type { CookieOptions, Request, Response } from 'express';

import { ADMIN_SESSION_COOKIE } from '@aether/shared';

import { isValidToken } from './session-token';

function getCookieOptions(secure: boolean): CookieOptions {
  return {
    httpOnly: true,
    secure,
    sameSite: 'strict',
    path: '/',
  };
}

export function readSessionCookie(request: Request): string | null {
  const cookieHeader = request.headers.cookie;

  if (!cookieHeader) {
    return null;
  }

  const matchingCookies = cookieHeader
    .split(';')
    .map((cookie) => cookie.trim())
    .filter((cookie) => cookie.startsWith(`${ADMIN_SESSION_COOKIE}=`));

  if (matchingCookies.length !== 1) {
    return null;
  }

  const token = matchingCookies[0].slice(ADMIN_SESSION_COOKIE.length + 1);

  return isValidToken(token) ? token : null;
}

export function setSessionCookie(
  response: Response,
  token: string,
  expiresAt: Date,
  secure: boolean,
): void {
  response.cookie(ADMIN_SESSION_COOKIE, token, {
    ...getCookieOptions(secure),
    expires: expiresAt,
  });
}

export function clearSessionCookie(response: Response, secure: boolean): void {
  response.clearCookie(ADMIN_SESSION_COOKIE, getCookieOptions(secure));
}
