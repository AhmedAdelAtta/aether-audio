import { Module } from '@nestjs/common';

import { AuthController } from './auth.controller';

import { AuthService } from './auth.service';

import { RequestOriginService } from './security/request-origin.service';

import { LoginProtectionService } from './security/login-protection.service';

@Module({
  controllers: [AuthController],

  providers: [AuthService, RequestOriginService, LoginProtectionService],

  exports: [AuthService, RequestOriginService],
})
export class AuthModule {}
