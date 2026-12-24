import { Injectable, UnauthorizedException } from '@nestjs/common';

import type { CanActivate, ExecutionContext } from '@nestjs/common';

import { RequestOriginService } from '../security/request-origin.service';

import { assertValidCsrfToken } from '../security/csrf';

import type { AuthenticatedRequest } from '../types/authenticated-request';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

@Injectable()
export class CsrfGuard implements CanActivate {
  constructor(private readonly requestOrigin: RequestOriginService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    if (!request.auth) {
      throw new UnauthorizedException('Authentication required.');
    }

    if (SAFE_METHODS.has(request.method.toUpperCase())) {
      return true;
    }

    this.requestOrigin.assertTrustedOrigin(request);

    assertValidCsrfToken(request, request.auth.csrfTokenHash);

    return true;
  }
}
