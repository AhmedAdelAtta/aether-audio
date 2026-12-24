export type CollectionSort = 'featured' | 'price-asc' | 'price-desc' | 'name-asc'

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

export function isCollectionSort(value: string | null): value is CollectionSort {
  return collectionSortOptions.some((option) => option.value === value)
}
