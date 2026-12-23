import type { Finish, FinishId, Material, MaterialId, Product } from '@/types/product'

export const finishes: Record<FinishId, Finish> = {
  obsidian: {
    id: 'obsidian',
    name: 'Obsidian',
    hex: '#202124',
  },
  titanium: {
    id: 'titanium',
    name: 'Titanium',
    hex: '#a4a6ab',
  },
  porcelain: {
    id: 'porcelain',
    name: 'Porcelain',
    hex: '#f4f3ee',
  },
  forest: {
    id: 'forest',
    name: 'Forest',
    hex: '#34483e',
  },
}

export const materials: Record<MaterialId, Material> = {
  aluminium: {
    id: 'aluminium',
    name: 'Machined aluminium',
    priceAdjustment: 0,
  },
  'carbon-fibre': {
    id: 'carbon-fibre',
    name: 'Carbon fibre',
    priceAdjustment: 5000,
  },
}

export const products: Product[] = [
  {
    id: 'aether-one',
    slug: 'aether-one',
    name: 'AETHER ONE',
    category: 'wireless',
    tagline: 'Sound, without limits.',
    description:
      'An uncompromising wireless listening experience, combining precision acoustics, adaptive noise cancellation and timeless industrial design.',
    price: 34900,
    finishes: ['obsidian', 'titanium', 'porcelain', 'forest'],
    materials: ['aluminium', 'carbon-fibre'],
    defaultFinish: 'obsidian',
    defaultMaterial: 'aluminium',
    configurable: true,
    specifications: {
      batteryLife: '40 hours',
      connectivity: 'Bluetooth 5.3',
      driverSize: '40 mm',
      noiseCancellation: true,
      weight: '250 g',
    },
  },
  {
    id: 'aether-pro',
    slug: 'aether-pro',
    name: 'AETHER PRO',
    category: 'studio',
    tagline: 'Precision in every detail.',
    description:
      'Reference-grade headphones designed for critical listening, exceptional accuracy and long studio sessions.',
    price: 49900,
    finishes: ['obsidian', 'titanium'],
    materials: ['aluminium'],
    defaultFinish: 'obsidian',
    defaultMaterial: 'aluminium',
    configurable: false,
    specifications: {
      batteryLife: 'Not applicable',
      connectivity: 'Wired',
      driverSize: '50 mm',
      noiseCancellation: false,
      weight: '320 g',
    },
  },
  {
    id: 'aether-air',
    slug: 'aether-air',
    name: 'AETHER AIR',
    category: 'earbuds',
    tagline: 'Less weight. More feeling.',
    description:
      'Compact wireless earbuds engineered for immersive sound, effortless portability and everyday listening.',
    price: 17900,
    finishes: ['obsidian', 'porcelain'],
    materials: ['aluminium'],
    defaultFinish: 'obsidian',
    defaultMaterial: 'aluminium',
    configurable: false,
    specifications: {
      batteryLife: '32 hours with case',
      connectivity: 'Bluetooth 5.3',
      driverSize: '10 mm',
      noiseCancellation: true,
      weight: '5 g per earbud',
    },
  },
]

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug)
}

export function getProductById(id: string) {
  return products.find((product) => product.id === id)
}
