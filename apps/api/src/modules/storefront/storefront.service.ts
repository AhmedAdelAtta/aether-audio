import type {} from 'multer';

import { BadRequestException, Injectable } from '@nestjs/common';

import { randomUUID } from 'node:crypto';
import { mkdir, writeFile, unlink } from 'node:fs/promises';
import { resolve } from 'node:path';

import type {
  HomepageContent,
  HomepageImageField,
  HomepageImageUploadResponse,
  StorefrontSettings,
  UpdateHomepageContentRequest,
  UpdateStorefrontSettingsRequest,
} from '@aether/shared';

import { PrismaService } from '../database/prisma.service';

const CONTENT_ID = 1;
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

const homepageInclude = {
  flagshipProduct: {
    select: {
      id: true,
      slug: true,
      status: true,
      publishedAt: true,
      category: {
        select: {
          isActive: true,
        },
      },
    },
  },
} as const;

function getImageExtension(file: Express.Multer.File): string {
  const buffer = file.buffer;

  if (!buffer || buffer.length === 0 || buffer.length > MAX_IMAGE_SIZE) {
    throw new BadRequestException('Image must be between 1 byte and 10 MB.');
  }

  const isPng =
    buffer.length >= 33 &&
    buffer
      .subarray(0, 8)
      .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) &&
    buffer.toString('ascii', 12, 16) === 'IHDR';

  if (isPng && file.mimetype === 'image/png') {
    const width = buffer.readUInt32BE(16);
    const height = buffer.readUInt32BE(20);

    if (width === 0 || height === 0 || width > 12000 || height > 12000) {
      throw new BadRequestException('Unsupported image dimensions.');
    }

    return 'png';
  }

  const isJpeg =
    buffer.length >= 4 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[buffer.length - 2] === 0xff &&
    buffer[buffer.length - 1] === 0xd9;

  if (isJpeg && file.mimetype === 'image/jpeg') {
    return 'jpg';
  }

  const isWebp =
    buffer.length >= 16 &&
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP' &&
    ['VP8 ', 'VP8L', 'VP8X'].includes(buffer.toString('ascii', 12, 16));

  if (isWebp && file.mimetype === 'image/webp') {
    return 'webp';
  }

  throw new BadRequestException(
    'Only valid PNG, JPEG and WebP images are supported.',
  );
}

@Injectable()
export class StorefrontService {
  constructor(private readonly prisma: PrismaService) {}

  private async ensureHomepage() {
    const existing = await this.prisma.homepageContent.findUnique({
      where: {
        id: CONTENT_ID,
      },
      include: homepageInclude,
    });

    if (existing) {
      return existing;
    }

    const flagship = await this.prisma.product.findFirst({
      where: {
        slug: 'aether-one',
        status: 'ACTIVE',
        publishedAt: {
          lte: new Date(),
        },
        category: {
          isActive: true,
        },
      },
      select: {
        id: true,
      },
    });

    return this.prisma.homepageContent.upsert({
      where: {
        id: CONTENT_ID,
      },
      create: {
        id: CONTENT_ID,
        flagshipProductId: flagship?.id ?? null,
      },
      update: {},
      include: homepageInclude,
    });
  }

  async getHomepage(publicOnly = false): Promise<HomepageContent> {
    const record = await this.ensureHomepage();

    const { flagshipProduct, createdAt, updatedAt, ...content } = record;

    const isPublished = Boolean(
      flagshipProduct &&
      flagshipProduct.status === 'ACTIVE' &&
      flagshipProduct.publishedAt &&
      flagshipProduct.publishedAt <= new Date() &&
      flagshipProduct.category.isActive,
    );

    const exposeFlagship = !publicOnly || isPublished;

    return {
      ...content,

      flagshipProductId: exposeFlagship ? content.flagshipProductId : null,

      flagshipProductSlug: exposeFlagship
        ? (flagshipProduct?.slug ?? null)
        : null,

      createdAt: createdAt.toISOString(),
      updatedAt: updatedAt.toISOString(),
    };
  }

  async updateHomepage(
    input: UpdateHomepageContentRequest,
  ): Promise<HomepageContent> {
    await this.ensureHomepage();

    if (
      input.flagshipProductId !== undefined &&
      input.flagshipProductId !== null
    ) {
      const product = await this.prisma.product.findFirst({
        where: {
          id: input.flagshipProductId,
          status: 'ACTIVE',
          publishedAt: {
            lte: new Date(),
          },
          category: {
            isActive: true,
          },
        },
        select: {
          id: true,
        },
      });

      if (!product) {
        throw new BadRequestException('Select an active, published product.');
      }
    }

    if (Object.keys(input).length > 0) {
      await this.prisma.homepageContent.update({
        where: {
          id: CONTENT_ID,
        },
        data: input,
      });
    }

    return this.getHomepage();
  }

  async uploadHomepageImage(
    field: HomepageImageField,
    file: Express.Multer.File | undefined,
  ): Promise<HomepageImageUploadResponse> {
    if (!file) {
      throw new BadRequestException('An image file is required.');
    }

    const extension = getImageExtension(file);

    await this.ensureHomepage();

    const filename = `${field}-${randomUUID()}.${extension}`;

    const storageDirectory = resolve(
      process.cwd(),
      'storage',
      'homepage',
      'uploads',
    );

    const destination = resolve(storageDirectory, filename);

    const url = `/assets/homepage/uploads/${filename}`;

    await mkdir(storageDirectory, {
      recursive: true,
    });

    await writeFile(destination, file.buffer, {
      flag: 'wx',
    });

    try {
      await this.prisma.homepageContent.update({
        where: {
          id: CONTENT_ID,
        },
        data: {
          [field]: url,
        },
      });
    } catch (error) {
      await unlink(destination).catch(() => undefined);

      throw error;
    }

    return {
      field,
      url,
    };
  }

  private async ensureSettings() {
    const existing = await this.prisma.storefrontSettings.findUnique({
      where: {
        id: CONTENT_ID,
      },
    });

    if (existing) {
      return existing;
    }

    return this.prisma.storefrontSettings.upsert({
      where: {
        id: CONTENT_ID,
      },
      create: {
        id: CONTENT_ID,
      },
      update: {},
    });
  }

  async getSettings(): Promise<StorefrontSettings> {
    const { createdAt, updatedAt, ...settings } = await this.ensureSettings();

    return {
      ...settings,
      createdAt: createdAt.toISOString(),
      updatedAt: updatedAt.toISOString(),
    };
  }

  async updateSettings(
    input: UpdateStorefrontSettingsRequest,
  ): Promise<StorefrontSettings> {
    await this.ensureSettings();

    if (Object.keys(input).length > 0) {
      await this.prisma.storefrontSettings.update({
        where: {
          id: CONTENT_ID,
        },
        data: input,
      });
    }

    return this.getSettings();
  }
}
