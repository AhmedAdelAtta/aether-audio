import type { Product, ProductCategory, ProductId } from '@/types/product'

export type CollectionCategory = 'all' | ProductCategory

export type CollectionSort = 'featured' | 'price-asc' | 'price-desc' | 'name-asc'

export interface CollectionFilters {
  category: CollectionCategory
  search: string
  sort: CollectionSort
}

export const collectionCategories: {
  value: CollectionCategory
  label: string
}[] = [
  { value: 'all', label: 'All products' },
  { value: 'wireless', label: 'Wireless' },
  { value: 'studio', label: 'Studio' },
  { value: 'earbuds', label: 'Earbuds' },
]

export const collectionSortOptions: {
  value: CollectionSort
  label: string
}[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to high' },
  { value: 'price-desc', label: 'Price: High to low' },
  { value: 'name-asc', label: 'Name: A–Z' },
]

export const MAX_COMPARE_PRODUCTS = 3
export const MIN_COMPARE_PRODUCTS = 2

export function isCollectionCategory(value: string | null): value is CollectionCategory {
  return collectionCategories.some((category) => category.value === value)
}

export function isCollectionSort(value: string | null): value is CollectionSort {
  return collectionSortOptions.some((option) => option.value === value)
}

export function filterProducts(products: Product[], filters: CollectionFilters): Product[] {
  const query = filters.search.trim().toLowerCase()

  const filtered = products.filter((product) => {
    const matchesCategory = filters.category === 'all' || product.category === filters.category

    const searchableContent = [product.name, product.category, product.tagline, product.description]
      .join(' ')
      .toLowerCase()

    const matchesSearch = searchableContent.includes(query)

    return matchesCategory && matchesSearch
  })

  switch (filters.sort) {
    case 'price-asc':
      return filtered.sort((a, b) => a.price - b.price)

    case 'price-desc':
      return filtered.sort((a, b) => b.price - a.price)

    case 'name-asc':
      return filtered.sort((a, b) => a.name.localeCompare(b.name))

    default:
      return filtered
  }
}

export function parseComparisonIds(value: string | null, products: Product[]): ProductId[] {
  if (!value) return []

  const validIds = new Set(products.map((product) => product.id))

  const ids = [...new Set(value.split(','))]

  return ids
    .filter((id): id is ProductId => validIds.has(id as ProductId))
    .slice(0, MAX_COMPARE_PRODUCTS)
}
