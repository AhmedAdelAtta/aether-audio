import { Injectable } from '@nestjs/common';

import type { CanActivate, ExecutionContext } from '@nestjs/common';

import { AuthService } from '../auth.service';

import { readSessionCookie } from '../security/session-cookie';

import type { AuthenticatedRequest } from '../types/authenticated-request';

@Injectable()
export class SessionAuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    const token = readSessionCookie(request);

    request.auth = await this.authService.authenticate(token);

    return true;
  }
}
