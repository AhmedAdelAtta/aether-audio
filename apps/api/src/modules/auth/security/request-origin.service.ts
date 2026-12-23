import { ForbiddenException, Injectable } from '@nestjs/common';

import { ConfigService } from '@nestjs/config';

import type { Request } from 'express';

@Injectable()
export class RequestOriginService {
  private readonly allowedOrigins: Set<string>;

  constructor(config: ConfigService) {
    const origins = config.getOrThrow<string>('CORS_ORIGINS');

    this.allowedOrigins = new Set(
      origins
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
    );
  }

  assertTrustedOrigin(request: Request): void {
    const origin = request.headers.origin;

    if (typeof origin !== 'string' || !this.allowedOrigins.has(origin)) {
      throw new ForbiddenException('Request origin is not trusted.');
    }
  }
}
