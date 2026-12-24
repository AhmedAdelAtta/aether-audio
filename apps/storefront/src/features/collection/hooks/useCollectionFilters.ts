import { useSearchParams } from 'react-router'

import { isCollectionSort, MAX_COMPARE_PRODUCTS } from '../utils/collection'

import type { CollectionSort } from '../utils/collection'

export interface DynamicCollectionFilters {
  category: string
  search: string
  sort: CollectionSort
}

function parseComparisonSlugs(value: string | null): string[] {
  if (!value) return []

  return [
    ...new Set(
      value
        .split(',')
        .map((slug) => slug.trim())
        .filter(Boolean),
    ),
  ].slice(0, MAX_COMPARE_PRODUCTS)
}

export default function useCollectionFilters() {
  const [searchParams, setSearchParams] = useSearchParams()

  const categoryParam = searchParams.get('category')
  const sortParam = searchParams.get('sort')

  const category = categoryParam || 'all'

  const sort = isCollectionSort(sortParam) ? sortParam : 'featured'

  const search = searchParams.get('search') ?? ''

  const comparisonIds = parseComparisonSlugs(searchParams.get('compare'))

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

  function setCategory(value: string) {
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

  function toggleComparison(productSlug: string) {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous)

        const current = parseComparisonSlugs(next.get('compare'))

        const updated = current.includes(productSlug)
          ? current.filter((slug) => slug !== productSlug)
          : current.length < MAX_COMPARE_PRODUCTS
            ? [...current, productSlug]
            : current

        if (updated.length) {
          next.set('compare', updated.join(','))
        } else {
          next.delete('compare')
        }

        return next
      },
      { preventScrollReset: true },
    )
  }

  function clearComparison() {
    updateParam('compare', '')
  }

  const filters: DynamicCollectionFilters = {
    category,
    sort,
    search,
  }

  const hasActiveFilters = category !== 'all' || sort !== 'featured' || search !== ''

  return {
    filters,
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
