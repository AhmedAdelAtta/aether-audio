import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import helmet from 'helmet';

import { existsSync } from 'node:fs';
import { extname, resolve } from 'node:path';

import { AppModule } from './app.module';

import type { NestExpressApplication } from '@nestjs/platform-express';
import type { Request, Response, NextFunction } from 'express';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const config = app.get(ConfigService);
  const logger = new Logger('Bootstrap');

  const port = config.getOrThrow<number>('PORT');
  const apiPrefix = config.getOrThrow<string>('API_PREFIX');

  const isProduction = config.get<string>('NODE_ENV') === 'production';

  const corsOrigins = config
    .getOrThrow<string>('CORS_ORIGINS')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          imgSrc: ["'self'", 'data:', 'blob:'],
        },
      },
    }),
  );

  app.enableCors({
    origin: corsOrigins,
    credentials: true,
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
  });

  // Public catalogue media and 3D assets.
  app.useStaticAssets(resolve(process.cwd(), 'storage'), {
    prefix: '/assets/',
    index: false,
    dotfiles: 'deny',

    setHeaders: (response) => {
      response.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');

      response.setHeader('X-Content-Type-Options', 'nosniff');
    },
  });

  // Serve the compiled administration dashboard in production.
  if (isProduction) {
    const adminDirectory = resolve(process.cwd(), '../admin/dist');

    const adminIndex = resolve(adminDirectory, 'index.html');

    if (!existsSync(adminIndex)) {
      throw new Error('Production admin build is missing.');
    }

    app.useStaticAssets(adminDirectory, {
      index: false,
      dotfiles: 'deny',
    });

    const reservedPaths = [
      `/${apiPrefix.replace(/^\/+|\/+$/g, '')}`,
      '/assets',
      '/admin-assets',
      '/docs',
      '/docs-json',
      '/docs-yaml',
    ];

    // React Router fallback for direct navigation and refreshes.
    app.use((request: Request, response: Response, next: NextFunction) => {
      const pathname = request.path;

      const isReserved = reservedPaths.some(
        (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
      );

      const isPageRequest =
        request.method === 'GET' || request.method === 'HEAD';

      const acceptsHtml = Boolean(request.accepts('html'));

      if (!isPageRequest || isReserved || extname(pathname) || !acceptsHtml) {
        next();
        return;
      }

      response.setHeader('Cache-Control', 'no-cache');

      response.sendFile(adminIndex);
    });

    logger.log('Production admin dashboard enabled.');
  }

  app.setGlobalPrefix(apiPrefix);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.enableShutdownHooks();

  if (config.get<boolean>('SWAGGER_ENABLED')) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('AETHER Audio API')
      .setDescription('REST API for the AETHER Audio e-commerce platform.')
      .setVersion('1.0.0')
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);

    SwaggerModule.setup('docs', app, document);

    logger.log(`Swagger documentation: http://localhost:${port}/docs`);
  }

  await app.listen(port, '0.0.0.0');

  logger.log(`AETHER API running at http://localhost:${port}/${apiPrefix}`);
}

bootstrap().catch((error: unknown) => {
  const logger = new Logger('Bootstrap');

  logger.error('Failed to start AETHER API', error);

  process.exit(1);
});
