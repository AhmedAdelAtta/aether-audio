import { Controller, Get, Param } from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiNotFoundResponse,
  ApiBadRequestResponse,
  ApiParam,
} from '@nestjs/swagger';

import type {
  CatalogueCategory,
  CatalogueCategoryDetail,
} from '@aether/shared';

import { CategoriesService } from './categories.service';

import { SlugParamDto } from '../dto/slug-param.dto';

@ApiTags('Catalogue - Categories')
@Controller('catalogue/categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @ApiOperation({
    summary: 'List active product categories',
  })
  @ApiOkResponse({
    description: 'Returns active categories in display order.',
  })
  findAll(): Promise<CatalogueCategory[]> {
    return this.categoriesService.findAll();
  }

  @Get(':slug')
  @ApiOperation({
    summary: 'Get category details by slug',
  })
  @ApiParam({
    name: 'slug',
    example: 'wireless',
    description: 'Unique category slug',
  })
  @ApiOkResponse({
    description: 'Returns category details and published product count.',
  })
  @ApiNotFoundResponse({
    description: 'Category does not exist or is inactive.',
  })
  @ApiBadRequestResponse({
    description: 'Invalid category slug.',
  })
  findBySlug(@Param() params: SlugParamDto): Promise<CatalogueCategoryDetail> {
    return this.categoriesService.findBySlug(params.slug);
  }
}
