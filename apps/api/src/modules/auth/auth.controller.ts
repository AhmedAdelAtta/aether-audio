import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';

import { ConfigService } from '@nestjs/config';

import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
  ApiTooManyRequestsResponse,
  ApiServiceUnavailableResponse,
  ApiHeader,
} from '@nestjs/swagger';

import type { Request, Response } from 'express';

import { ADMIN_CSRF_HEADER } from '@aether/shared';

import type {
  AdminLoginResponse,
  AdminSessionResponse,
  AdminLogoutResponse,
  AdminChangePasswordResponse,
} from '@aether/shared';

import { AuthService } from './auth.service';

import { LoginDto } from './dto/login.dto';

import { ChangePasswordDto } from './dto/change-password.dto';

import { RequestOriginService } from './security/request-origin.service';

import {
  readSessionCookie,
  setSessionCookie,
  clearSessionCookie,
} from './security/session-cookie';

import { assertValidCsrfToken } from './security/csrf';

import { adminSessionSchema } from './swagger/auth.schemas';

@ApiTags('Admin - Authentication')
@Controller('admin/auth')
export class AuthController {
  private readonly secureCookies: boolean;

  constructor(
    private readonly authService: AuthService,

    private readonly requestOrigin: RequestOriginService,

    config: ConfigService,
  ) {
    this.secureCookies = config.get<string>('NODE_ENV') === 'production';
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @ApiOperation({
    summary: 'Authenticate an administrator',
  })
  @ApiOkResponse({
    description:
      'Returns the administrator profile, session expiration and CSRF token. The session token is delivered through an HttpOnly cookie.',
    schema: adminSessionSchema,
  })
  @ApiBadRequestResponse({
    description: 'Invalid credentials format.',
  })
  @ApiUnauthorizedResponse({
    description: 'Invalid email or password.',
  })
  @ApiForbiddenResponse({
    description: 'Untrusted request origin.',
  })
  @ApiTooManyRequestsResponse({
    description: 'Login rate limit exceeded.',
  })
  @ApiServiceUnavailableResponse({
    description: 'Authentication service is busy.',
  })
  async login(
    @Body() body: LoginDto,
    @Req() request: Request,
    @Res({ passthrough: true })
    response: Response,
  ): Promise<AdminLoginResponse> {
    this.requestOrigin.assertTrustedOrigin(request);

    const result = await this.authService.login(body, {
      ipAddress: request.ip ?? request.socket.remoteAddress ?? 'unknown',

      userAgent: request.get('user-agent') ?? null,
    });

    setSessionCookie(
      response,
      result.sessionToken,
      new Date(result.session.expiresAt),
      this.secureCookies,
    );

    return result.session;
  }

  @Get('session')
  @Header('Cache-Control', 'no-store')
  @ApiOperation({
    summary: 'Restore the current administrator session',
  })
  @ApiOkResponse({
    description: 'Returns the authenticated administrator and CSRF token.',
    schema: adminSessionSchema,
  })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid or expired session.',
  })
  async getSession(@Req() request: Request): Promise<AdminSessionResponse> {
    const token = readSessionCookie(request);

    if (!token) {
      throw new UnauthorizedException('Authentication required.');
    }

    return this.authService.restoreSession(token);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @ApiOperation({
    summary: 'Revoke the current administrator session',
  })
  @ApiHeader({
    name: ADMIN_CSRF_HEADER,
    required: true,
  })
  @ApiOkResponse({
    description: 'Session revoked successfully.',
    schema: {
      type: 'object',
      properties: {
        success: {
          type: 'boolean',
        },
      },
      required: ['success'],
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Authentication required.',
  })
  @ApiForbiddenResponse({
    description: 'Invalid origin or CSRF token.',
  })
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true })
    response: Response,
  ): Promise<AdminLogoutResponse> {
    this.requestOrigin.assertTrustedOrigin(request);

    const session = await this.authService.authenticate(
      readSessionCookie(request),
    );

    assertValidCsrfToken(request, session.csrfTokenHash);

    await this.authService.logout(session);

    clearSessionCookie(response, this.secureCookies);

    return {
      success: true,
    };
  }

  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @ApiOperation({
    summary: 'Change administrator password',
  })
  @ApiHeader({
    name: ADMIN_CSRF_HEADER,
    required: true,
  })
  @ApiOkResponse({
    description: 'Password changed and all administrator sessions revoked.',
    schema: {
      type: 'object',
      properties: {
        success: {
          type: 'boolean',
        },
      },
      required: ['success'],
    },
  })
  @ApiBadRequestResponse({
    description: 'Invalid new password.',
  })
  @ApiUnauthorizedResponse({
    description: 'Authentication required or incorrect current password.',
  })
  @ApiForbiddenResponse({
    description: 'Invalid origin or CSRF token.',
  })
  async changePassword(
    @Body() body: ChangePasswordDto,
    @Req() request: Request,
    @Res({ passthrough: true })
    response: Response,
  ): Promise<AdminChangePasswordResponse> {
    this.requestOrigin.assertTrustedOrigin(request);

    const session = await this.authService.authenticate(
      readSessionCookie(request),
    );

    assertValidCsrfToken(request, session.csrfTokenHash);

    await this.authService.changePassword(session, body);

    clearSessionCookie(response, this.secureCookies);

    return {
      success: true,
    };
  }
}
