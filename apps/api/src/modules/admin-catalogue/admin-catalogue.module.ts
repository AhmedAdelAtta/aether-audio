import { Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module';
import { AdminCatalogueController } from './admin-catalogue.controller';

@Module({
  imports: [AuthModule],
  controllers: [AdminCatalogueController],
})
export class AdminCatalogueModule {}
