import oneObsidian from '@/assets/images/aether-one-packshot.png'
import oneTitanium from '@/assets/images/aether-one-titanium.png'
import onePorcelain from '@/assets/images/aether-one-porcelain.png'
import oneForest from '@/assets/images/aether-one-forest.png'

import proObsidian from '@/assets/images/aether-pro-obsidian.png'
import proTitanium from '@/assets/images/aether-pro-packshot.png'

import airObsidian from '@/assets/images/aether-air-packshot.png'
import airPorcelain from '@/assets/images/aether-air-porcelain.png'

import type { FinishId, ProductId } from '@/types/product'

interface FinishMedia {
  src: string
  alt: string
}

type ProductFinishMedia = {
  obsidian: FinishMedia
} & Partial<Record<FinishId, FinishMedia>>

export const productFinishMedia: Record<ProductId, ProductFinishMedia> = {
  'aether-one': {
    obsidian: {
      src: oneObsidian,
      alt: 'AETHER ONE headphones in Obsidian',
    },
    titanium: {
      src: oneTitanium,
      alt: 'AETHER ONE headphones in Titanium',
    },
    porcelain: {
      src: onePorcelain,
      alt: 'AETHER ONE headphones in Porcelain',
    },
    forest: {
      src: oneForest,
      alt: 'AETHER ONE headphones in Forest',
    },
  },

  'aether-pro': {
    obsidian: {
      src: proObsidian,
      alt: 'AETHER PRO studio headphones in Obsidian',
    },
    titanium: {
      src: proTitanium,
      alt: 'AETHER PRO studio headphones in Titanium',
    },
  },

  'aether-air': {
    obsidian: {
      src: airObsidian,
      alt: 'AETHER AIR wireless earbuds in Obsidian',
    },
    porcelain: {
      src: airPorcelain,
      alt: 'AETHER AIR wireless earbuds in Porcelain',
    },
  },
}

export function getProductFinishMedia(productId: ProductId, finishId: FinishId): FinishMedia {
  const media = productFinishMedia[productId]

  return media[finishId] ?? media.obsidian
}
