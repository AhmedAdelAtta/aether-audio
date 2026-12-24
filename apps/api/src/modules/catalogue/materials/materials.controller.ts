import { Controller, Get } from '@nestjs/common';

import { ApiTags, ApiOperation, ApiOkResponse } from '@nestjs/swagger';

import type { CatalogueMaterial } from '@aether/shared';

import { MaterialsService } from './materials.service';

import { materialsSchema } from '../swagger/catalogue.schemas';

@ApiTags('Catalogue - Materials')
@Controller('catalogue/materials')
export class MaterialsController {
  constructor(private readonly materialsService: MaterialsService) {}

  @Get()
  @ApiOperation({
    summary: 'List active product materials',
  })
  @ApiOkResponse({
    description: 'Returns active catalogue materials.',
    schema: materialsSchema,
  })
  findAll(): Promise<CatalogueMaterial[]> {
    return this.materialsService.findAll();
  }
}
