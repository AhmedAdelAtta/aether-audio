import type { CatalogueCategorySummary } from './category'

import type { CatalogueFinish } from './finish'

import type { CatalogueMaterial } from './material'

import type { CatalogueMedia, CatalogueModelAsset } from './media'

import type { CatalogueSpecification } from './specification'

import type { CatalogueVariant, CatalogueAvailability } from './variant'

export interface CataloguePriceRange {
  min: number
  max: number
  currency: string
}

export interface CatalogueProductSummary {
  id: string
  name: string
  slug: string

  tagline: string | null
  shortDescription: string | null

  category: CatalogueCategorySummary

  basePrice: number
  defaultVariantPrice: number
  currency: string
  priceRange: CataloguePriceRange

  isFeatured: boolean
  isConfigurable: boolean

  primaryImage: CatalogueMedia | null

  finishes: CatalogueFinish[]

  availability: CatalogueAvailability
  isPurchasable: boolean
}

export interface CatalogueProductDetail extends CatalogueProductSummary {
  description: string | null

  materials: CatalogueMaterial[]

  variants: CatalogueVariant[]
  defaultVariant: CatalogueVariant | null

  specifications: CatalogueSpecification[]

  media: CatalogueMedia[]

  modelAsset: CatalogueModelAsset | null

  seoTitle: string | null
  seoDescription: string | null
}

export interface CatalogueComparisonProduct {
  id: string
  name: string
  slug: string

  tagline: string | null

  basePrice: number
  currency: string

  primaryImage: CatalogueMedia | null

  specifications: CatalogueSpecification[]

  isPurchasable: boolean
}

export interface CatalogueComparison {
  products: CatalogueComparisonProduct[]
}
