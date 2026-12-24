import { Controller, Get, UseGuards } from '@nestjs/common';

import { ApiOperation, ApiTags } from '@nestjs/swagger';

import type { DashboardOverview } from '@aether/shared';

import { SessionAuthGuard } from '../auth/guards/session-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';

import { RequirePermissions } from '../auth/decorators/require-permissions.decorator';

import { DashboardService } from './dashboard.service';

@ApiTags('Admin Dashboard')
@Controller('admin/dashboard')
@UseGuards(SessionAuthGuard, PermissionsGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('overview')
  @RequirePermissions('dashboard:read')
  @ApiOperation({
    summary: 'Retrieve dashboard overview statistics',
  })
  getOverview(): Promise<DashboardOverview> {
    return this.dashboardService.getOverview();
  }
}
