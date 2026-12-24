import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import type { OnModuleInit } from '@nestjs/common';

import type {
  AdministratorProfile,
  AdministratorRole,
  AdminSession,
} from '@aether/shared';

import { randomBytes } from 'node:crypto';

import { PrismaService } from '../database/prisma.service';

import type { LoginDto } from './dto/login.dto';

import type { ChangePasswordDto } from './dto/change-password.dto';

import type { AuthenticatedSession } from './types/authenticated-session';

import {
  hashPassword,
  verifyPassword,
  isValidAdminPassword,
} from './security/password';

import {
  createSecureToken,
  createSessionExpiration,
  hashToken,
  isValidToken,
  isSessionExpired,
} from './security/session-token';

import { createCsrfToken, deriveCsrfToken } from './security/csrf';

import { getRolePermissions } from './security/permissions';

import { LoginProtectionService } from './security/login-protection.service';

interface LoginMetadata {
  ipAddress: string;
  userAgent: string | null;
}

interface LoginResult {
  sessionToken: string;
  session: AdminSession;
}

interface ProfileRecord {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: AdministratorRole;
  lastLoginAt: Date | null;
  createdAt: Date;
}

const profileSelect = {
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  role: true,
  lastLoginAt: true,
  createdAt: true,
} as const;

function mapAdministrator(administrator: ProfileRecord): AdministratorProfile {
  return {
    id: administrator.id,
    email: administrator.email,
    firstName: administrator.firstName,
    lastName: administrator.lastName,
    role: administrator.role,

    permissions: getRolePermissions(administrator.role),

    lastLoginAt: administrator.lastLoginAt?.toISOString() ?? null,

    createdAt: administrator.createdAt.toISOString(),
  };
}

@Injectable()
export class AuthService implements OnModuleInit {
  private dummyPasswordHash = '';

  constructor(
    private readonly prisma: PrismaService,

    private readonly loginProtection: LoginProtectionService,
  ) {}

  async onModuleInit(): Promise<void> {
    const dummyPassword = randomBytes(32).toString('base64url');

    this.dummyPasswordHash = await hashPassword(dummyPassword);
  }

  async login(
    request: LoginDto,
    metadata: LoginMetadata,
  ): Promise<LoginResult> {
    return this.loginProtection.runLogin(metadata.ipAddress, async () => {
      const administrator = await this.prisma.administrator.findUnique({
        where: {
          email: request.email,
        },

        select: {
          ...profileSelect,
          passwordHash: true,
          isActive: true,
        },
      });

      const passwordHash =
        administrator?.passwordHash ?? this.dummyPasswordHash;

      const passwordMatches = await verifyPassword(
        request.password,
        passwordHash,
        administrator?.email === 'admin@aether.demo',
      );

      if (!administrator || !administrator.isActive || !passwordMatches) {
        throw new UnauthorizedException('Invalid username or password.');
      }

      const sessionToken = createSecureToken();

      const csrfToken = createCsrfToken(sessionToken.token);

      const now = new Date();

      const expiresAt = createSessionExpiration(now);

      const profile = await this.prisma.$transaction(async (transaction) => {
        const updated = await transaction.administrator.updateMany({
          where: {
            id: administrator.id,
            isActive: true,
            passwordHash: administrator.passwordHash,
          },

          data: {
            lastLoginAt: now,
          },
        });

        if (updated.count !== 1) {
          throw new UnauthorizedException('Invalid username or password.');
        }

        await transaction.administratorSession.create({
          data: {
            administratorId: administrator.id,

            tokenHash: sessionToken.hash,

            csrfTokenHash: csrfToken.hash,

            expiresAt,

            lastActivityAt: now,

            ipAddress: metadata.ipAddress.slice(0, 45),

            userAgent: metadata.userAgent?.slice(0, 512) ?? null,
          },
        });

        return transaction.administrator.findUniqueOrThrow({
          where: {
            id: administrator.id,
          },

          select: profileSelect,
        });
      });

      return {
        sessionToken: sessionToken.token,

        session: {
          administrator: mapAdministrator(profile),

          expiresAt: expiresAt.toISOString(),

          csrfToken: csrfToken.token,
        },
      };
    });
  }

  async authenticate(
    sessionToken: string | null,
  ): Promise<AuthenticatedSession> {
    if (!sessionToken || !isValidToken(sessionToken)) {
      throw new UnauthorizedException('Authentication required.');
    }

    const session = await this.prisma.administratorSession.findUnique({
      where: {
        tokenHash: hashToken(sessionToken),
      },

      select: {
        id: true,
        csrfTokenHash: true,
        expiresAt: true,
        revokedAt: true,
        lastActivityAt: true,

        administrator: {
          select: {
            ...profileSelect,
            isActive: true,
          },
        },
      },
    });

    if (
      !session ||
      session.revokedAt ||
      isSessionExpired(session.expiresAt) ||
      !session.administrator.isActive
    ) {
      throw new UnauthorizedException('Session is invalid or expired.');
    }

    const now = new Date();

    const activityThreshold = new Date(now.getTime() - 5 * 60 * 1000);

    if (session.lastActivityAt < activityThreshold) {
      await this.prisma.administratorSession.updateMany({
        where: {
          id: session.id,
          revokedAt: null,

          expiresAt: {
            gt: now,
          },

          lastActivityAt: {
            lt: activityThreshold,
          },
        },

        data: {
          lastActivityAt: now,
        },
      });
    }

    return {
      id: session.id,

      administrator: mapAdministrator(session.administrator),

      csrfTokenHash: session.csrfTokenHash,

      expiresAt: session.expiresAt,
    };
  }

  async restoreSession(sessionToken: string): Promise<AdminSession> {
    const session = await this.authenticate(sessionToken);

    return {
      administrator: session.administrator,

      expiresAt: session.expiresAt.toISOString(),

      csrfToken: deriveCsrfToken(sessionToken),
    };
  }

  async logout(session: AuthenticatedSession): Promise<void> {
    await this.prisma.administratorSession.updateMany({
      where: {
        id: session.id,
        revokedAt: null,
      },

      data: {
        revokedAt: new Date(),
      },
    });
  }

  async changePassword(
    session: AuthenticatedSession,
    request: ChangePasswordDto,
  ): Promise<void> {
    if (!isValidAdminPassword(request.newPassword)) {
      throw new BadRequestException(
        'The new password does not meet password requirements.',
      );
    }

    if (request.currentPassword === request.newPassword) {
      throw new BadRequestException(
        'The new password must be different from the current password.',
      );
    }

    await this.loginProtection.runPasswordOperation(async () => {
      const administrator = await this.prisma.administrator.findUnique({
        where: {
          id: session.administrator.id,
        },

        select: {
          id: true,
          passwordHash: true,
          isActive: true,
        },
      });

      if (!administrator || !administrator.isActive) {
        throw new UnauthorizedException('Authentication required.');
      }

      const passwordMatches = await verifyPassword(
        request.currentPassword,
        administrator.passwordHash,
        session.administrator.email === 'admin@aether.demo',
      );

      if (!passwordMatches) {
        throw new UnauthorizedException('Current password is incorrect.');
      }

      const passwordHash = await hashPassword(request.newPassword);

      const now = new Date();

      await this.prisma.$transaction(async (transaction) => {
        const updated = await transaction.administrator.updateMany({
          where: {
            id: administrator.id,
            isActive: true,
            passwordHash: administrator.passwordHash,
          },

          data: {
            passwordHash,
            passwordChangedAt: now,
          },
        });

        if (updated.count !== 1) {
          throw new UnauthorizedException(
            'Account credentials have changed. Please sign in again.',
          );
        }

        await transaction.administratorSession.updateMany({
          where: {
            administratorId: administrator.id,

            revokedAt: null,
          },

          data: {
            revokedAt: now,
          },
        });
      });
    });
  }
}
