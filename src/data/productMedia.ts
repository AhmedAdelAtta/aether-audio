import type { ProductId } from '@/types/product'

import aetherOne from '@/assets/images/aether-one-packshot.png'
import aetherPro from '@/assets/images/aether-pro-packshot.png'
import aetherAir from '@/assets/images/aether-air-packshot.png'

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
