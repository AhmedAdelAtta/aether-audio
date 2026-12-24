import { Controller, Get } from '@nestjs/common';

import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { StorefrontService } from './storefront.service';

@ApiTags('Storefront')
@Controller('storefront')
export class StorefrontController {
  constructor(private readonly storefront: StorefrontService) {}

  @Get('homepage')
  @ApiOperation({
    summary: 'Get published homepage content',
  })
  getHomepage() {
    return this.storefront.getHomepage(true);
  }

  @Get('settings')
  @ApiOperation({
    summary: 'Get public storefront settings',
  })
  getSettings() {
    return this.storefront.getSettings();
  }
}
