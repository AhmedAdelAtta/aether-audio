import type { CatalogueFinish } from './finish'

import type { CatalogueMaterial } from './material'

export type CatalogueAvailability =
  'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'BACKORDER' | 'AVAILABLE'

export interface CatalogueVariant {
  id: string
  sku: string

  finish: CatalogueFinish
  material: CatalogueMaterial

  price: number
  compareAtPrice: number | null
  currency: string

  weightGrams: number | null

  isDefault: boolean
  sortOrder: number

  availability: CatalogueAvailability
  isPurchasable: boolean
}
