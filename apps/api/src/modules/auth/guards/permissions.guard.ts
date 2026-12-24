import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import type { CanActivate, ExecutionContext } from '@nestjs/common';

import { Reflector } from '@nestjs/core';

import type { AdministratorPermission } from '@aether/shared';

import { REQUIRED_PERMISSIONS_KEY } from '../decorators/require-permissions.decorator';

import { AUTHENTICATED_ONLY_KEY } from '../decorators/authenticated-only.decorator';

import { hasAllPermissions } from '../security/permissions';

import type { AuthenticatedRequest } from '../types/authenticated-request';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    if (!request.auth) {
      throw new UnauthorizedException('Authentication required.');
    }

    const targets = [context.getHandler(), context.getClass()];

    const permissions = this.reflector.getAllAndMerge<
      AdministratorPermission[]
    >(REQUIRED_PERMISSIONS_KEY, targets);

    const authenticatedOnly = this.reflector.getAllAndOverride<boolean>(
      AUTHENTICATED_ONLY_KEY,
      targets,
    );

    if (permissions.length === 0) {
      if (authenticatedOnly === true) {
        return true;
      }

      throw new ForbiddenException('Access to this resource is not permitted.');
    }

    const permitted = hasAllPermissions(
      request.auth.administrator.role,
      permissions,
    );

    if (!permitted) {
      throw new ForbiddenException('Insufficient permissions.');
    }

    return true;
  }
}
