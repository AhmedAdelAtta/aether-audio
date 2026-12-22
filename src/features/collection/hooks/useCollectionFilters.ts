import { useSearchParams } from 'react-router'

import { products } from '@/data/products'
import type { ProductId } from '@/types/product'

import {
  isCollectionCategory,
  isCollectionSort,
  parseComparisonIds,
  MAX_COMPARE_PRODUCTS,
} from '../utils/collection'

import type { CollectionCategory, CollectionSort } from '../utils/collection'

export default function useCollectionFilters() {
  const [searchParams, setSearchParams] = useSearchParams()

  const categoryParam = searchParams.get('category')
  const sortParam = searchParams.get('sort')

  const category = isCollectionCategory(categoryParam) ? categoryParam : 'all'

  const sort = isCollectionSort(sortParam) ? sortParam : 'featured'

  const search = searchParams.get('search') ?? ''

  const comparisonIds = parseComparisonIds(searchParams.get('compare'), products)

  function updateParam(key: string, value: string, defaultValue = '', replace = false) {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous)

        if (value === defaultValue) {
          next.delete(key)
        } else {
          next.set(key, value)
        }

        return next
      },
      {
        replace,
        preventScrollReset: true,
      },
    )
  }

  function setCategory(value: CollectionCategory) {
    updateParam('category', value, 'all')
  }

  function setSort(value: CollectionSort) {
    updateParam('sort', value, 'featured')
  }

  function setSearch(value: string) {
    updateParam('search', value, '', true)
  }

  function resetFilters() {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous)

        next.delete('category')
        next.delete('sort')
        next.delete('search')

        return next
      },
      { preventScrollReset: true },
    )
  }

  function toggleComparison(productId: ProductId) {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous)

        const current = parseComparisonIds(next.get('compare'), products)

        if (current.includes(productId)) {
          const remaining = current.filter((id) => id !== productId)

          if (remaining.length) {
            next.set('compare', remaining.join(','))
          } else {
            next.delete('compare')
          }
        } else if (
          current.length < MAX_COMPARE_PRODUCTS &&
          products.some((product) => product.id === productId)
        ) {
          next.set('compare', [...current, productId].join(','))
        }

        return next
      },
      { preventScrollReset: true },
    )
  }

  function clearComparison() {
    updateParam('compare', '')
  }

  const hasActiveFilters = category !== 'all' || sort !== 'featured' || search !== ''

  return {
    filters: {
      category,
      sort,
      search,
    },
    comparisonIds,
    hasActiveFilters,
    setCategory,
    setSort,
    setSearch,
    resetFilters,
    toggleComparison,
    clearComparison,
  }
}
