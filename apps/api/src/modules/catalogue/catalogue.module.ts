import { Module } from '@nestjs/common';

import { CategoriesController } from './categories/categories.controller';

import { CategoriesService } from './categories/categories.service';

import { FinishesController } from './finishes/finishes.controller';

import { FinishesService } from './finishes/finishes.service';

import { MaterialsController } from './materials/materials.controller';

import { MaterialsService } from './materials/materials.service';

@Module({
  controllers: [CategoriesController, FinishesController, MaterialsController],

  providers: [CategoriesService, FinishesService, MaterialsService],

  exports: [CategoriesService, FinishesService, MaterialsService],
})
export class CatalogueModule {}
