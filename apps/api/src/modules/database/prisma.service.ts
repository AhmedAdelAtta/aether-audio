import {
  Injectable,
  Logger,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';

import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { performance } from 'node:perf_hooks';

import type { DatabaseHealth } from '@aether/shared';

import { PrismaClient } from '../../generated/prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  constructor(configService: ConfigService) {
    const connectionString = configService.getOrThrow<string>('DATABASE_URL');

    const adapter = new PrismaPg({
      connectionString,
      connectionTimeoutMillis: 3000,
      query_timeout: 3000,
    });

    super({
      adapter,

      log:
        configService.get<string>('NODE_ENV') === 'development'
          ? ['warn', 'error']
          : ['error'],
    });
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();

    await this.$queryRaw`SELECT 1`;

    this.logger.log('PostgreSQL database connection established');
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();

    this.logger.log('PostgreSQL database connection closed');
  }

  async getDatabaseHealth(): Promise<DatabaseHealth> {
    const startedAt = performance.now();

    try {
      await this.$queryRaw`SELECT 1`;

      return {
        status: 'up',

        responseTimeMs: Number((performance.now() - startedAt).toFixed(2)),
      };
    } catch {
      return {
        status: 'down',
        responseTimeMs: null,
      };
    }
  }

  async isHealthy(): Promise<boolean> {
    const health = await this.getDatabaseHealth();

    return health.status === 'up';
  }
}
