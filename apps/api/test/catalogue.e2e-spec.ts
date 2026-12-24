import 'dotenv/config';

import { ValidationPipe } from '@nestjs/common';

import type { INestApplication } from '@nestjs/common';

import { Test } from '@nestjs/testing';

import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import request from 'supertest';

import type { App } from 'supertest/types';

import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/database/prisma.service';

const prefix = '/api/v1/catalogue';

describe('Catalogue API (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  beforeAll(async () => {
    const databaseUrl = process.env.DATABASE_URL;

    if (!databaseUrl) {
      throw new Error('DATABASE_URL is required for catalogue tests.');
    }

    const database = new URL(databaseUrl);

    const localHosts = ['localhost', '127.0.0.1', '[::1]'];

    if (
      !localHosts.includes(database.hostname) ||
      database.pathname !== '/aether_audio'
    ) {
      throw new Error(
        'Catalogue tests must use the local AETHER development database.',
      );
    }

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();

    app.setGlobalPrefix('api/v1');

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();
    prisma = app.get(PrismaService);
  }, 30000);

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  describe('Reference catalogue', () => {
    it('returns active categories', async () => {
      const response = await request(app.getHttpServer())
        .get(`${prefix}/categories`)
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            slug: 'wireless',
          }),
          expect.objectContaining({
            slug: 'studio',
          }),
          expect.objectContaining({
            slug: 'earbuds',
          }),
        ]),
      );
    });

    it('returns category details', async () => {
      const response = await request(app.getHttpServer())
        .get(`${prefix}/categories/wireless`)
        .expect(200);

      expect(response.body).toMatchObject({
        slug: 'wireless',
        productCount: 1,
      });
    });

    it('rejects a nonexistent category', async () => {
      await request(app.getHttpServer())
        .get(`${prefix}/categories/nonexistent`)
        .expect(404);
    });

    it('returns catalogue finishes', async () => {
      const response = await request(app.getHttpServer())
        .get(`${prefix}/finishes`)
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            slug: 'obsidian',
            hexColor: '#202124',
          }),
          expect.objectContaining({
            slug: 'forest',
          }),
        ]),
      );
    });

    it('returns catalogue materials', async () => {
      const response = await request(app.getHttpServer())
        .get(`${prefix}/materials`)
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            slug: 'aluminium',
          }),
          expect.objectContaining({
            slug: 'carbon-fibre',
          }),
        ]),
      );
    });
  });

  describe('Product listing', () => {
    it('returns paginated products', async () => {
      const response = await request(app.getHttpServer())
        .get(`${prefix}/products`)
        .expect(200);

      expect(response.body.data).toHaveLength(3);

      expect(response.body.meta).toMatchObject({
        page: 1,
        limit: 20,
        total: 3,
        totalPages: 1,
        hasNextPage: false,
      });
    });

    it('supports pagination', async () => {
      const response = await request(app.getHttpServer())
        .get(`${prefix}/products`)
        .query({
          page: 1,
          limit: 2,
        })
        .expect(200);

      expect(response.body.data).toHaveLength(2);

      expect(response.body.meta).toMatchObject({
        total: 3,
        totalPages: 2,
        hasNextPage: true,
      });
    });

    it('supports case-insensitive search', async () => {
      const response = await request(app.getHttpServer())
        .get(`${prefix}/products`)
        .query({ search: 'aether pro' })
        .expect(200);

      expect(response.body.data).toHaveLength(1);

      expect(response.body.data[0].slug).toBe('aether-pro');
    });

    it('filters products by category', async () => {
      const response = await request(app.getHttpServer())
        .get(`${prefix}/products`)
        .query({ category: 'earbuds' })
        .expect(200);

      expect(response.body.data).toHaveLength(1);

      expect(response.body.data[0].slug).toBe('aether-air');
    });

    it('filters by finish and material', async () => {
      const response = await request(app.getHttpServer())
        .get(`${prefix}/products`)
        .query({
          finish: 'forest',
          material: 'carbon-fibre',
        })
        .expect(200);

      expect(response.body.data).toHaveLength(1);

      expect(response.body.data[0].slug).toBe('aether-one');
    });

    it('sorts by ascending price', async () => {
      const response = await request(app.getHttpServer())
        .get(`${prefix}/products`)
        .query({ sort: 'price-asc' })
        .expect(200);

      const slugs = response.body.data.map(
        (product: { slug: string }) => product.slug,
      );

      expect(slugs).toEqual(['aether-air', 'aether-one', 'aether-pro']);
    });

    it('filters featured products', async () => {
      const expected = await prisma.product.findMany({
        where: {
          status: 'ACTIVE',
          publishedAt: { lte: new Date() },
          category: { isActive: true },
          isFeatured: true,
        },
        select: { slug: true },
      });

      const slugs: string[] = [];
      const limit = 100;
      const pages = Math.max(1, Math.ceil(expected.length / limit));

      for (let page = 1; page <= pages; page += 1) {
        const response = await request(app.getHttpServer())
          .get(`${prefix}/products`)
          .query({ featured: true, page, limit })
          .expect(200);

        expect(response.body.meta.total).toBe(expected.length);
        slugs.push(
          ...response.body.data.map(
            (product: { slug: string }) => product.slug,
          ),
        );
      }

      expect(slugs.sort()).toEqual(
        expected.map((product) => product.slug).sort(),
      );
    });

    it('filters products by immediate availability', async () => {
      const response = await request(app.getHttpServer())
        .get(`${prefix}/products`)
        .query({ inStock: true })
        .expect(200);

      expect(response.body.data).toHaveLength(3);
    });

    it.each([
      { page: 0 },
      { limit: 101 },
      { sort: 'invalid' },
      { featured: 'yes' },
      { minPrice: -1 },
      { minPrice: 50000, maxPrice: 10000 },
      { unexpected: 'value' },
    ])('rejects invalid query %j', async (query) => {
      await request(app.getHttpServer())
        .get(`${prefix}/products`)
        .query(query)
        .expect(400);
    });
  });

  describe('Product details', () => {
    it('returns complete product details', async () => {
      const response = await request(app.getHttpServer())
        .get(`${prefix}/products/aether-one`)
        .expect(200);

      expect(response.body).toMatchObject({
        slug: 'aether-one',
        isConfigurable: true,
        basePrice: 34900,
        currency: 'USD',
        priceRange: {
          min: 34900,
          max: 39900,
          currency: 'USD',
        },
      });

      expect(response.body.variants).toHaveLength(8);
      expect(response.body.finishes).toHaveLength(4);
      expect(response.body.materials).toHaveLength(2);
      expect(response.body.specifications).toHaveLength(5);
      expect(response.body.media).toHaveLength(11);

      expect(response.body.defaultVariant).toMatchObject({
        isDefault: true,
        finish: {
          slug: 'obsidian',
        },
        material: {
          slug: 'aluminium',
        },
      });

      expect(response.body.primaryImage).toMatchObject({
        isPrimary: true,
        type: 'IMAGE',
      });

      const model = await prisma.modelAsset.findFirst({
        where: {
          product: { slug: 'aether-one' },
          isActive: true,
          isConfiguratorReady: true,
        },
        select: {
          id: true,
          name: true,
          version: true,
          url: true,
          mimeType: true,
          fileSize: true,
          checksum: true,
          thumbnailUrl: true,
        },
      });

      if (model) {
        expect(response.body.modelAsset).toMatchObject(model);
      } else {
        expect(response.body.modelAsset).toBeNull();
      }
    });

    it('returns product variants', async () => {
      const response = await request(app.getHttpServer())
        .get(`${prefix}/products/aether-one/variants`)
        .expect(200);

      expect(response.body).toHaveLength(8);
    });

    it('returns typed specifications', async () => {
      const response = await request(app.getHttpServer())
        .get(`${prefix}/products/aether-one/specifications`)
        .expect(200);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            valueType: 'NUMBER',
            value: 40,
          }),
          expect.objectContaining({
            valueType: 'BOOLEAN',
            value: true,
          }),
          expect.objectContaining({
            valueType: 'TEXT',
            value: '5.3',
          }),
        ]),
      );
    });

    it('returns product and Studio media', async () => {
      const response = await request(app.getHttpServer())
        .get(`${prefix}/products/aether-one/media`)
        .expect(200);

      expect(response.body).toHaveLength(11);

      expect(
        response.body.filter(
          (media: { purpose: string }) => media.purpose === 'PRODUCT',
        ),
      ).toHaveLength(7);

      expect(
        response.body.filter(
          (media: { purpose: string }) => media.purpose === 'STUDIO',
        ),
      ).toHaveLength(4);
    });

    it('rejects nonexistent products', async () => {
      await request(app.getHttpServer())
        .get(`${prefix}/products/nonexistent`)
        .expect(404);
    });

    it('rejects invalid product slugs', async () => {
      await request(app.getHttpServer())
        .get(`${prefix}/products/INVALID_SLUG`)
        .expect(400);
    });

    it.each(['variants', 'specifications', 'media'])(
      'rejects missing product subresource %s',
      async (resource) => {
        await request(app.getHttpServer())
          .get(`${prefix}/products/nonexistent/${resource}`)
          .expect(404);
      },
    );
  });

  describe('Product comparison', () => {
    it('preserves requested product order', async () => {
      const response = await request(app.getHttpServer())
        .post(`${prefix}/compare`)
        .send({
          productSlugs: ['aether-air', 'aether-one', 'aether-pro'],
        })
        .expect(200);

      expect(
        response.body.products.map((product: { slug: string }) => product.slug),
      ).toEqual(['aether-air', 'aether-one', 'aether-pro']);
    });

    it('supports comparing two products', async () => {
      const response = await request(app.getHttpServer())
        .post(`${prefix}/compare`)
        .send({
          productSlugs: ['aether-one', 'aether-pro'],
        })
        .expect(200);

      expect(response.body.products).toHaveLength(2);
    });

    it.each([
      [],
      ['aether-one'],
      ['aether-one', 'aether-one'],
      ['aether-one', 'INVALID_SLUG'],
      ['aether-one', 'aether-pro', 'aether-air', 'extra'],
    ])('rejects invalid comparison %j', async (...args) => {
      await request(app.getHttpServer())
        .post(`${prefix}/compare`)
        .send({
          productSlugs: args,
        })
        .expect(400);
    });

    it('rejects missing comparison products', async () => {
      await request(app.getHttpServer())
        .post(`${prefix}/compare`)
        .send({
          productSlugs: ['aether-one', 'nonexistent'],
        })
        .expect(404);
    });
  });

  describe('Product configuration', () => {
    const validConfiguration = {
      finishSlug: 'forest',
      materialSlug: 'carbon-fibre',
      quantity: 2,
    };

    it('calculates authoritative pricing', async () => {
      const variant = await prisma.productVariant.findFirstOrThrow({
        where: {
          product: { slug: 'aether-one' },
          finish: { slug: validConfiguration.finishSlug },
          material: { slug: validConfiguration.materialSlug },
        },
        select: { price: true, product: { select: { currency: true } } },
      });

      const response = await request(app.getHttpServer())
        .post(`${prefix}/products/aether-one/configure`)
        .send(validConfiguration)
        .expect(200);

      expect(response.body).toMatchObject({
        productSlug: 'aether-one',
        quantity: 2,
        unitPrice: variant.price,
        subtotal: variant.price * validConfiguration.quantity,
        currency: variant.product.currency,
        canPurchase: true,
      });
    });

    it('defaults to a quantity of one', async () => {
      const variant = await prisma.productVariant.findFirstOrThrow({
        where: {
          product: { slug: 'aether-one' },
          finish: { slug: 'obsidian' },
          material: { slug: 'aluminium' },
        },
        select: { price: true },
      });

      const response = await request(app.getHttpServer())
        .post(`${prefix}/products/aether-one/configure`)
        .send({
          finishSlug: 'obsidian',
          materialSlug: 'aluminium',
        })
        .expect(200);

      expect(response.body).toMatchObject({
        quantity: 1,
        unitPrice: variant.price,
        subtotal: variant.price,
      });
    });

    it('rejects insufficient purchase quantities', async () => {
      const response = await request(app.getHttpServer())
        .post(`${prefix}/products/aether-one/configure`)
        .send({
          ...validConfiguration,
          quantity: 26,
        })
        .expect(200);

      expect(response.body.canPurchase).toBe(false);
    });

    it('rejects unsupported variant combinations', async () => {
      await request(app.getHttpServer())
        .post(`${prefix}/products/aether-pro/configure`)
        .send(validConfiguration)
        .expect(422);
    });

    it('rejects missing products', async () => {
      await request(app.getHttpServer())
        .post(`${prefix}/products/nonexistent/configure`)
        .send(validConfiguration)
        .expect(404);
    });

    it.each([0, -1, 100, 1.5, null, '2'])(
      'rejects invalid quantity %s',
      async (quantity) => {
        await request(app.getHttpServer())
          .post(`${prefix}/products/aether-one/configure`)
          .send({
            ...validConfiguration,
            quantity,
          })
          .expect(400);
      },
    );

    it('rejects client-supplied prices', async () => {
      await request(app.getHttpServer())
        .post(`${prefix}/products/aether-one/configure`)
        .send({
          ...validConfiguration,
          unitPrice: 1,
          subtotal: 2,
        })
        .expect(400);
    });
  });

  describe('OpenAPI documentation', () => {
    it('documents all catalogue endpoints', () => {
      const config = new DocumentBuilder()
        .setTitle('AETHER Audio API')
        .setVersion('1.0.0')
        .build();

      const document = SwaggerModule.createDocument(app, config);

      const endpoints = [
        ['/categories', 'get'],
        ['/categories/{slug}', 'get'],
        ['/finishes', 'get'],
        ['/materials', 'get'],
        ['/products', 'get'],
        ['/products/{slug}', 'get'],
        ['/products/{slug}/variants', 'get'],
        ['/products/{slug}/specifications', 'get'],
        ['/products/{slug}/media', 'get'],
        ['/compare', 'post'],
        ['/products/{slug}/configure', 'post'],
      ] as const;

      const missingSchemas: string[] = [];

      for (const [path, method] of endpoints) {
        const endpoint = `${prefix}${path}`;
        const operation = document.paths[endpoint]?.[method];

        const response = operation?.responses['200'];

        if (
          !response ||
          !('content' in response) ||
          !response.content?.['application/json']?.schema
        ) {
          missingSchemas.push(`${method.toUpperCase()} ${endpoint}`);
        }
      }

      expect(
        missingSchemas,
        'Endpoints missing OpenAPI response schemas',
      ).toEqual([]);
    });
  });
});
