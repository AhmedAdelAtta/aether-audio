import type { ProductId } from '@/types/product'

import { getProductFinishMedia } from '@/data/productFinishMedia'

// AETHER ONE
import oneDetailImage from '@/assets/images/aether-one-detail.png'
import oneLifestyleImage from '@/assets/images/aether-one-lifestyle.png'

// AETHER PRO
import proDetailImage from '@/assets/images/aether-pro-detail.png'
import proLifestyleImage from '@/assets/images/aether-pro-lifestyle.png'

// AETHER AIR
import airDetailImage from '@/assets/images/aether-air-detail.png'
import airLifestyleImage from '@/assets/images/aether-air-lifestyle.png'

export interface ProductMedia {
  src: string
  alt: string
}

export const productMedia: Record<ProductId, ProductMedia> = {
  'aether-one': getProductFinishMedia('aether-one', 'obsidian'),

  'aether-pro': getProductFinishMedia('aether-pro', 'obsidian'),

  'aether-air': getProductFinishMedia('aether-air', 'obsidian'),
}

export const productGalleries: Record<ProductId, ProductMedia[]> = {
  'aether-one': [
    productMedia['aether-one'],
    {
      src: oneDetailImage,
      alt: 'Close-up of the AETHER ONE machined metal housing and leather cushion in Obsidian',
    },
    {
      src: oneLifestyleImage,
      alt: 'Listener wearing AETHER ONE Obsidian headphones in a modern interior',
    },
  ],

  'aether-pro': [
    productMedia['aether-pro'],
    {
      src: proDetailImage,
      alt: 'Close-up of the AETHER PRO open-back grille and machined metal housing in Obsidian',
    },
    {
      src: proLifestyleImage,
      alt: 'Sound engineer wearing AETHER PRO Obsidian headphones in a recording studio',
    },
  ],

  'aether-air': [
    productMedia['aether-air'],
    {
      src: airDetailImage,
      alt: 'Close-up of the AETHER AIR Obsidian earbud housing and charging case',
    },
    {
      src: airLifestyleImage,
      alt: 'Listener wearing an AETHER AIR Obsidian wireless earbud',
    },
  ],
}
