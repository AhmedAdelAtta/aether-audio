import { Controller, Get, Param, Query } from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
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
    summary: 'Retrieve paginated catalogue products',
  })
  @ApiOkResponse({
    description: 'Returns paginated products.',
    schema: paginatedProductsSchema,
  })
  @ApiBadRequestResponse({
    description: 'Invalid product query parameters.',
  })
  findAll(
    @Query() query: ProductQueryDto,
  ): Promise<PaginatedResponse<CatalogueProductSummary>> {
    return this.productsService.findAll(query);
  }

  @Get(':slug')
  @ApiOperation({
    summary: 'Retrieve product details by slug',
  })
  @ApiOkResponse({
    description: 'Returns complete product details.',
    schema: productDetailSchema,
  })
  @ApiBadRequestResponse({
    description: 'Invalid product slug.',
  })
  @ApiNotFoundResponse({
    description: 'Product not found.',
  })
  findBySlug(@Param() params: SlugParamDto): Promise<CatalogueProductDetail> {
    return this.productsService.findBySlug(params.slug);
  }

  @Get(':slug/variants')
  @ApiOperation({
    summary: 'Retrieve available product variants',
  })
  @ApiOkResponse({
    description: 'Returns product variants.',
    schema: variantsSchema,
  })
  @ApiBadRequestResponse({
    description: 'Invalid product slug.',
  })
  @ApiNotFoundResponse({
    description: 'Product not found.',
  })
  findVariants(@Param() params: SlugParamDto): Promise<CatalogueVariant[]> {
    return this.productsService.findVariants(params.slug);
  }

  @Get(':slug/specifications')
  @ApiOperation({
    summary: 'Retrieve product specifications',
  })
  @ApiOkResponse({
    description: 'Returns typed product specifications.',
    schema: specificationsSchema,
  })
  @ApiBadRequestResponse({
    description: 'Invalid product slug.',
  })
  @ApiNotFoundResponse({
    description: 'Product not found.',
  })
  findSpecifications(
    @Param() params: SlugParamDto,
  ): Promise<CatalogueSpecification[]> {
    return this.productsService.findSpecifications(params.slug);
  }

  @Get(':slug/media')
  @ApiOperation({
    summary: 'Retrieve product media',
  })
  @ApiOkResponse({
    description: 'Returns product and Studio media.',
    schema: mediaListSchema,
  })
  @ApiBadRequestResponse({
    description: 'Invalid product slug.',
  })
  @ApiNotFoundResponse({
    description: 'Product not found.',
  })
  findMedia(@Param() params: SlugParamDto): Promise<CatalogueMedia[]> {
    return this.productsService.findMedia(params.slug);
  }
}
