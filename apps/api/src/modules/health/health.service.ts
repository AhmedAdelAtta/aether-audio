import { Injectable } from '@nestjs/common';

import { API_SERVICE_NAME, API_VERSION } from '@aether/shared';

import type { ApiHealth } from '@aether/shared';

@Injectable()
export class HealthService {
  getHealth(): ApiHealth {
    return {
      status: 'ok',
      service: API_SERVICE_NAME,
      version: API_VERSION,
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
    };
  }
}
