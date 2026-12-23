import { Controller, Get } from '@nestjs/common';

import { ApiTags, ApiOperation, ApiOkResponse } from '@nestjs/swagger';

import type { CatalogueFinish } from '@aether/shared';

import { FinishesService } from './finishes.service';

@ApiTags('Catalogue - Finishes')
@Controller('catalogue/finishes')
export class FinishesController {
  constructor(private readonly finishesService: FinishesService) {}

  @Get()
  @ApiOperation({
    summary: 'List active product finishes',
  })
  @ApiOkResponse({
    description: 'Returns available catalogue finishes and colour values.',
  })
  findAll(): Promise<CatalogueFinish[]> {
    return this.finishesService.findAll();
  }
}
