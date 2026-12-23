import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

import { HealthService } from './health.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({
    summary: 'Check API health',
    description: 'Returns the current API status and uptime.',
  })
  @ApiOkResponse({
    description: 'API is running successfully.',
  })
  getHealth() {
    return this.healthService.getHealth();
  }
}
