import { Module } from '@nestjs/common';

import { CategoriesController } from './categories/categories.controller';

import { CategoriesService } from './categories/categories.service';

import { FinishesController } from './finishes/finishes.controller';

import { FinishesService } from './finishes/finishes.service';

import { MaterialsController } from './materials/materials.controller';

import { MaterialsService } from './materials/materials.service';

import { ProductsController } from './products/products.controller';

import { ProductsService } from './products/products.service';

@Module({
  controllers: [
    CategoriesController,
    FinishesController,
    MaterialsController,
    ProductsController,
  ],

  providers: [
    CategoriesService,
    FinishesService,
    MaterialsService,
    ProductsService,
  ],

  exports: [
    CategoriesService,
    FinishesService,
    MaterialsService,
    ProductsService,
  ],
})
export class CatalogueModule {}
