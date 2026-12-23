import type { PaginationQuery } from '../api'

export type CatalogueProductSort =
  'featured' | 'newest' | 'price-asc' | 'price-desc' | 'name-asc' | 'name-desc'

export interface CatalogueProductQuery extends PaginationQuery {
  search?: string

  category?: string
  finish?: string
  material?: string

  minPrice?: number
  maxPrice?: number

  featured?: boolean
  configurable?: boolean
  inStock?: boolean

  sort?: CatalogueProductSort
}

export interface CatalogueCompareRequest {
  productSlugs: string[]
}
