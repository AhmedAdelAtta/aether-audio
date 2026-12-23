import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiBody,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';

import type { CatalogueComparison } from '@aether/shared';

import { ComparisonService } from './comparison.service';

import { comparisonSchema } from '../swagger/catalogue.schemas';

import { CompareProductsDto } from '../dto/compare-products.dto';

@ApiTags('Catalogue - Comparison')
@Controller('catalogue/compare')
export class ComparisonController {
  constructor(private readonly comparisonService: ComparisonService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Compare catalogue products',

    description:
      'Compares two or three published products using pricing, availability and comparable technical specifications.',
  })
  @ApiBody({
    type: CompareProductsDto,
  })
  @ApiOkResponse({
    description: 'Returns products in the requested comparison order.',
    schema: comparisonSchema,
  })
  @ApiBadRequestResponse({
    description:
      'Invalid number of products, duplicate slugs or invalid slug format.',
  })
  @ApiNotFoundResponse({
    description: 'One or more requested products are not publicly available.',
  })
  compare(@Body() request: CompareProductsDto): Promise<CatalogueComparison> {
    return this.comparisonService.compare(request);
  }
}
