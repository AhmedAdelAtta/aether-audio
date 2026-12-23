import { Controller, Get, Param, Query } from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiParam,
} from '@nestjs/swagger';

import type {
  CatalogueProductSummary,
  CatalogueProductDetail,
  CatalogueVariant,
  CatalogueSpecification,
  CatalogueMedia,
  PaginatedResponse,
} from '@aether/shared';

import { ProductsService } from './products.service';
import { ProductQueryDto } from '../dto/product-query.dto';
import { SlugParamDto } from '../dto/slug-param.dto';

import {
  paginatedProductsSchema,
  productDetailSchema,
  variantsSchema,
  specificationsSchema,
  mediaListSchema,
} from '../swagger/catalogue.schemas';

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
    description: 'Invalid query parameters.',
  })
  findAll(
    @Query() query: ProductQueryDto,
  ): Promise<PaginatedResponse<CatalogueProductSummary>> {
    return this.productsService.findAll(query);
  }

  @Get(':slug')
  @ApiOperation({
    summary: 'Get complete product details',
  })
  @ApiParam({
    name: 'slug',
    example: 'aether-one',
  })
  @ApiOkResponse({
    description: 'Returns complete product details.',
  })
  @ApiNotFoundResponse({
    description: 'Product not found.',
  })
  @ApiBadRequestResponse({
    description: 'Invalid product slug.',
  })
  findBySlug(@Param() params: SlugParamDto): Promise<CatalogueProductDetail> {
    return this.productsService.findBySlug(params.slug);
  }

  @Get(':slug/variants')
  @ApiOperation({
    summary: 'List active product variants',
  })
  @ApiParam({
    name: 'slug',
    example: 'aether-one',
  })
  @ApiOkResponse({
    description: 'Returns product variants.',
  })
  @ApiNotFoundResponse({
    description: 'Product not found.',
  })
  @ApiBadRequestResponse({
    description: 'Invalid product slug.',
  })
  findVariants(@Param() params: SlugParamDto): Promise<CatalogueVariant[]> {
    return this.productsService.findVariants(params.slug);
  }

  @Get(':slug/specifications')
  @ApiOperation({
    summary: 'List product specifications',
  })
  @ApiParam({
    name: 'slug',
    example: 'aether-one',
  })
  @ApiOkResponse({
    description: 'Returns typed technical specifications.',
  })
  @ApiNotFoundResponse({
    description: 'Product not found.',
  })
  @ApiBadRequestResponse({
    description: 'Invalid product slug.',
  })
  findSpecifications(
    @Param() params: SlugParamDto,
  ): Promise<CatalogueSpecification[]> {
    return this.productsService.findSpecifications(params.slug);
  }

  @Get(':slug/media')
  @ApiOperation({
    summary: 'List product media',
  })
  @ApiParam({
    name: 'slug',
    example: 'aether-one',
  })
  @ApiOkResponse({
    description: 'Returns product gallery and Studio media.',
  })
  @ApiNotFoundResponse({
    description: 'Product not found.',
  })
  @ApiBadRequestResponse({
    description: 'Invalid product slug.',
  })
  findMedia(@Param() params: SlugParamDto): Promise<CatalogueMedia[]> {
    return this.productsService.findMedia(params.slug);
  }
}
