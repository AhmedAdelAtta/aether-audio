import { Injectable } from '@nestjs/common';

import type { CatalogueFinish } from '@aether/shared';

import { PrismaService } from '../../database/prisma.service';

import { finishSelect } from '../queries/catalogue.select';

import { mapFinish } from '../mappers/finish.mapper';

@Injectable()
export class FinishesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<CatalogueFinish[]> {
    const finishes = await this.prisma.finish.findMany({
      where: {
        isActive: true,
      },

      select: finishSelect,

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

    return finishes.map(mapFinish);
  }
}
