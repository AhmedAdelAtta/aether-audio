import { Injectable } from '@nestjs/common';

import { API_SERVICE_NAME, API_VERSION } from '@aether/shared';

import type { ApiHealth, ApiLiveness, ApiReadiness } from '@aether/shared';

import { PrismaService } from '../database/prisma.service';

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  async getHealth(): Promise<ApiHealth> {
    const database = await this.prisma.getDatabaseHealth();

    return {
      status: database.status === 'up' ? 'ok' : 'degraded',

      service: API_SERVICE_NAME,
      version: API_VERSION,
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),

      dependencies: {
        database,
      },
    };
  }

  getLiveness(): ApiLiveness {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
    };
  }

  async getReadiness(): Promise<ApiReadiness> {
    const database = await this.prisma.getDatabaseHealth();

    return {
      status: database.status === 'up' ? 'ok' : 'error',

      timestamp: new Date().toISOString(),

      dependencies: {
        database,
      },
    };
  }
}
