import { Injectable } from '@nestjs/common';

import type { CatalogueMaterial } from '@aether/shared';

import { PrismaService } from '../../database/prisma.service';

import { materialSelect } from '../queries/catalogue.select';

import { mapMaterial } from '../mappers/material.mapper';

@Injectable()
export class MaterialsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<CatalogueMaterial[]> {
    const materials = await this.prisma.material.findMany({
      where: {
        isActive: true,
      },

      select: materialSelect,

      orderBy: [
        {
          sortOrder: 'asc',
        },
        {
          name: 'asc',
        },
        {
          id: 'asc',
        },
      ],
    });

    return materials.map(mapMaterial);
  }
}
