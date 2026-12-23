import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiBody,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';

import type { CatalogueConfigurationResponse } from '@aether/shared';

import { ConfigurationService } from './configuration.service';

import { SlugParamDto } from '../dto/slug-param.dto';

import { ConfigureProductDto } from '../dto/configure-product.dto';

import { configurationSchema } from '../swagger/catalogue.schemas';

@ApiTags('Catalogue - Configuration')
@Controller('catalogue/products')
export class ConfigurationController {
  constructor(private readonly configurationService: ConfigurationService) {}

  @Post(':slug/configure')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Validate a product configuration',

    description:
      'Resolves an active product variant and calculates authoritative pricing and quantity-based purchase eligibility.',
  })
  @ApiParam({
    name: 'slug',
    example: 'aether-one',
  })
  @ApiBody({
    type: ConfigureProductDto,
  })
  @ApiOkResponse({
    description:
      'Returns the selected variant, pricing and purchase eligibility.',
    schema: configurationSchema,
  })
  @ApiBadRequestResponse({
    description: 'Invalid product slug or configuration request.',
  })
  @ApiNotFoundResponse({
    description: 'Product is not publicly available.',
  })
  @ApiUnprocessableEntityResponse({
    description:
      'The requested finish and material combination does not exist or is inactive.',
  })
  configure(
    @Param() params: SlugParamDto,
    @Body() request: ConfigureProductDto,
  ): Promise<CatalogueConfigurationResponse> {
    return this.configurationService.configure(params.slug, request);
  }
}
