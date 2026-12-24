import { ForbiddenException, Injectable } from '@nestjs/common';

import { ConfigService } from '@nestjs/config';

import type { Request } from 'express';

@Injectable()
export class RequestOriginService {
  private readonly allowedOrigins: Set<string>;

  constructor(config: ConfigService) {
    const origins = config.getOrThrow<string>('ADMIN_ORIGINS');

    const production = config.get<string>('NODE_ENV') === 'production';

    const normalizedOrigins = origins
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean)
      .map((origin) => {
        const url = new URL(origin);

        if (
          !['http:', 'https:'].includes(url.protocol) ||
          url.origin !== origin ||
          (production && url.protocol !== 'https:')
        ) {
          throw new Error('ADMIN_ORIGINS contains an invalid origin.');
        }

        return url.origin;
      });

    if (normalizedOrigins.length === 0) {
      throw new Error('At least one administrator origin is required.');
    }

    this.allowedOrigins = new Set(normalizedOrigins);
  }

  assertTrustedOrigin(request: Request): void {
    const origin = request.headers.origin;

    if (typeof origin !== 'string' || !this.allowedOrigins.has(origin)) {
      throw new ForbiddenException('Request origin is not trusted.');
    }
  }
}
