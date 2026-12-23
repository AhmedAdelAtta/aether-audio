import { Module } from '@nestjs/common';

import { ConfigModule } from '@nestjs/config';

import { envValidationSchema } from './config/env.validation';

import { DatabaseModule } from './modules/database/database.module';

import { HealthModule } from './modules/health/health.module';

import { CatalogueModule } from './modules/catalogue/catalogue.module';

import { AuthModule } from './modules/auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,

      validate: (config: Record<string, unknown>) => {
        const { error, value } = envValidationSchema.validate(config, {
          abortEarly: false,
          allowUnknown: true,
        });

        if (error) {
          throw new Error(
            `Environment configuration validation failed: ${error.message}`,
          );
        }

        return value;
      },
    }),

    DatabaseModule,

    HealthModule,

    CatalogueModule,

    AuthModule,
  ],
})
export class AppModule {}
