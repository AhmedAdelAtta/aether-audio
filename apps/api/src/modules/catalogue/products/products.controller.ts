import { Controller, Get, Query } from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiBadRequestResponse,
} from '@nestjs/swagger';

import type {
  CatalogueProductSummary,
  PaginatedResponse,
} from '@aether/shared';

import { ProductsService } from './products.service';

import { ProductQueryDto } from '../dto/product-query.dto';

@ApiTags('Catalogue - Products')
@Controller('catalogue/products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @ApiOperation({
    summary: 'List published products',

    description:
      'Returns paginated products with search, filtering, sorting, pricing and availability information.',
  })
  @ApiOkResponse({
    description: 'Returns product summaries and pagination metadata.',
  })
  @ApiBadRequestResponse({
    description: 'Invalid pagination, filtering or sorting parameters.',
  })
  findAll(
    @Query() query: ProductQueryDto,
  ): Promise<PaginatedResponse<CatalogueProductSummary>> {
    return this.productsService.findAll(query);
  }
}
