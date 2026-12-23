import type { CatalogueProductSort } from '../contracts/catalogue/query'

export const CATALOGUE_PRODUCT_SORTS = [
  'featured',
  'newest',
  'price-asc',
  'price-desc',
  'name-asc',
  'name-desc',
] as const satisfies readonly CatalogueProductSort[]

export const DEFAULT_CATALOGUE_SORT = 'featured'

export const MAX_CATALOGUE_SEARCH_LENGTH = 120

export const MAX_CATALOGUE_SLUG_LENGTH = 160

export const CATALOGUE_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export const MIN_COMPARE_PRODUCTS = 2

export const MAX_COMPARE_PRODUCTS = 3

export const MIN_PURCHASE_QUANTITY = 1

export const MAX_PURCHASE_QUANTITY = 99

export const MAX_CATALOGUE_PRICE = 2_147_483_647
