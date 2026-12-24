import { Module } from '@nestjs/common';

import { AuthController } from './auth.controller';

import { AuthService } from './auth.service';

import { RequestOriginService } from './security/request-origin.service';

import { LoginProtectionService } from './security/login-protection.service';

import { SessionAuthGuard } from './guards/session-auth.guard';

import { PermissionsGuard } from './guards/permissions.guard';

import { CsrfGuard } from './guards/csrf.guard';

@Module({
  controllers: [AuthController],

  providers: [
    AuthService,
    RequestOriginService,
    LoginProtectionService,
    SessionAuthGuard,
    PermissionsGuard,
    CsrfGuard,
  ],

  exports: [
    AuthService,
    RequestOriginService,
    SessionAuthGuard,
    PermissionsGuard,
    CsrfGuard,
  ],
})
export class AuthModule {}
