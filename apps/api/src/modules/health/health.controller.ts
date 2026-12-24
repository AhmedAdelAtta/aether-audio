import { Controller, Get, HttpStatus, Res } from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiServiceUnavailableResponse,
} from '@nestjs/swagger';

import type { Response } from 'express';

import type { ApiHealth, ApiLiveness, ApiReadiness } from '@aether/shared';

import { HealthService } from './health.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({
    summary: 'Get overall system health',
  })
  @ApiOkResponse({
    description: 'Returns API and database health information.',
  })
  getHealth(): Promise<ApiHealth> {
    return this.healthService.getHealth();
  }

  @Get('live')
  @ApiOperation({
    summary: 'Check API process liveness',
  })
  @ApiOkResponse({
    description: 'API process is running.',
  })
  getLiveness(): ApiLiveness {
    return this.healthService.getLiveness();
  }

  @Get('ready')
  @ApiOperation({
    summary: 'Check application readiness',
  })
  @ApiOkResponse({
    description: 'Application is ready to receive traffic.',
  })
  @ApiServiceUnavailableResponse({
    description: 'A required dependency is unavailable.',
  })
  async getReadiness(
    @Res({ passthrough: true })
    response: Response,
  ): Promise<ApiReadiness> {
    const readiness = await this.healthService.getReadiness();

    response.status(
      readiness.status === 'ok'
        ? HttpStatus.OK
        : HttpStatus.SERVICE_UNAVAILABLE,
    );

    return readiness;
  }
}
