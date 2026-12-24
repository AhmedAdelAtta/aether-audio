import { Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module';
import { DatabaseModule } from '../database/database.module';

import { StorefrontController } from './storefront.controller';
import { AdminStorefrontController } from './admin-storefront.controller';
import { StorefrontService } from './storefront.service';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [StorefrontController, AdminStorefrontController],
  providers: [StorefrontService],
})
export class StorefrontModule {}
