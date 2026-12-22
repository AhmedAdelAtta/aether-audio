import type { ProductId } from '@/types/product'

import aetherOne from '@/assets/images/aether-one-packshot.png'
import aetherPro from '@/assets/images/aether-pro-packshot.png'
import aetherAir from '@/assets/images/aether-air-packshot.png'
import aetherOneDetail from '@/assets/images/aether-one-detail.png'
import aetherOneLifestyle from '@/assets/images/aether-one-lifestyle.png'

export const productMedia: Record<ProductId, { src: string; alt: string }> = {
  'aether-one': {
    src: aetherOne,
    alt: 'AETHER ONE wireless over-ear headphones',
  },
  'aether-pro': {
    src: aetherPro,
    alt: 'AETHER PRO wired studio headphones',
  },
  'aether-air': {
    src: aetherAir,
    alt: 'AETHER AIR wireless earbuds and charging case',
  },
}

export interface ProductGalleryImage {
  id: string
  src: string
  alt: string
  label: string
}

export const productGalleries: Record<ProductId, ProductGalleryImage[]> = {
  'aether-one': [
    {
      id: 'product',
      ...productMedia['aether-one'],
      label: 'Product view',
    },
    {
      id: 'detail',
      src: aetherOneDetail,
      alt: 'Close-up of AETHER ONE materials and ear cushions',
      label: 'Craftsmanship',
    },
    {
      id: 'lifestyle',
      src: aetherOneLifestyle,
      alt: 'A listener wearing AETHER ONE headphones',
      label: 'Lifestyle',
    },
  ],

  'aether-pro': [
    {
      id: 'product',
      ...productMedia['aether-pro'],
      label: 'Product view',
    },
  ],

  'aether-air': [
    {
      id: 'product',
      ...productMedia['aether-air'],
      label: 'Product view',
    },
  ],
}
