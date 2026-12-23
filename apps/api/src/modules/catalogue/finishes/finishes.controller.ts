import { Controller, Get } from '@nestjs/common';

import { ApiTags, ApiOperation, ApiOkResponse } from '@nestjs/swagger';

import type { CatalogueFinish } from '@aether/shared';

import { FinishesService } from './finishes.service';

import { finishesSchema } from '../swagger/catalogue.schemas';

@ApiTags('Catalogue - Finishes')
@Controller('catalogue/finishes')
export class FinishesController {
  constructor(private readonly finishesService: FinishesService) {}

  @Get()
  @ApiOperation({
    summary: 'List active product finishes',
  })
  @ApiOkResponse({
    description: 'Returns active catalogue finishes.',
    schema: finishesSchema,
  })
  findAll(): Promise<CatalogueFinish[]> {
    return this.finishesService.findAll();
  }
}
