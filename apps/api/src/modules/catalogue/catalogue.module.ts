import { Module } from '@nestjs/common';

import { CategoriesController } from './categories/categories.controller';

import { CategoriesService } from './categories/categories.service';

import { FinishesController } from './finishes/finishes.controller';

import { FinishesService } from './finishes/finishes.service';

import { MaterialsController } from './materials/materials.controller';

import { MaterialsService } from './materials/materials.service';

import { ProductsController } from './products/products.controller';

import { ProductsService } from './products/products.service';

import { ComparisonController } from './comparison/comparison.controller';

import { ComparisonService } from './comparison/comparison.service';

import { ConfigurationController } from './configuration/configuration.controller';

import { ConfigurationService } from './configuration/configuration.service';

@Module({
  controllers: [
    CategoriesController,
    FinishesController,
    MaterialsController,
    ProductsController,
    ComparisonController,
    ConfigurationController,
  ],

  providers: [
    CategoriesService,
    FinishesService,
    MaterialsService,
    ProductsService,
    ComparisonService,
    ConfigurationService,
  ],

  exports: [
    CategoriesService,
    FinishesService,
    MaterialsService,
    ProductsService,
    ComparisonService,
    ConfigurationService,
  ],
})
export class CatalogueModule {}
