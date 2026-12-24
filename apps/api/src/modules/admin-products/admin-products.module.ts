import { Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module';

import { AdminProductsController } from './admin-products.controller';
import { ProductConfigurationController } from './product-configuration.controller';
import { ProductMediaController } from './product-media.controller';
import { ModelAssetsController } from './model-assets.controller';

@Module({
  imports: [AuthModule],
  controllers: [
    AdminProductsController,
    ProductConfigurationController,
    ProductMediaController,
    ModelAssetsController,
  ],
})
export class AdminProductsModule {}
