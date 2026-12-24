import { useSearchParams } from 'react-router'

import type { CatalogueProductSummary } from '@aether/shared'

import { catalogueApi } from '@/services/catalogue'

import useCatalogueQuery from '@/hooks/useCatalogueQuery'

import { MAX_COMPARE_PRODUCTS, MIN_COMPARE_PRODUCTS } from '@/features/collection/utils/collection'

import { getComparisonRows, resolveComparisonIds } from '../utils/comparison'

const COMPARISON_QUERY_PREFIX = 'comparison:products:'

async function loadAvailableProducts(signal: AbortSignal) {
  const products: CatalogueProductSummary[] = []

  let page = 1

  while (true) {
    const response = await catalogueApi.getProducts(
      {
        page,
        limit: 100,
        sort: 'featured',
      },
      signal,
    )

    products.push(...response.data)

    if (!response.meta.hasNextPage) {
      break
    }

    page += 1
  }

  return products
}

async function loadSelectedProducts(signal: AbortSignal, key: string) {
  const selectionKey = key.slice(COMPARISON_QUERY_PREFIX.length)

  if (!selectionKey) return []

  const slugs = selectionKey.split(',')

  if (slugs.length < MIN_COMPARE_PRODUCTS) {
    return []
  }

  return Promise.all(slugs.map((slug) => catalogueApi.getProduct(slug, signal)))
}

export default function useComparison() {
  const [searchParams, setSearchParams] = useSearchParams()

  const catalogueQuery = useCatalogueQuery('comparison:catalogue', loadAvailableProducts)

  const products = catalogueQuery.data ?? []

  const selectedIds = resolveComparisonIds(searchParams.get('products'), products)

  const selectionKey = selectedIds.join(',')

  const comparisonQuery = useCatalogueQuery(
    `${COMPARISON_QUERY_PREFIX}${selectionKey}`,
    loadSelectedProducts,
  )

  const differencesOnly = searchParams.get('differences') === '1'

  const selectedProducts = comparisonQuery.data ?? []

  const availableProducts = products.filter((product) => !selectedIds.includes(product.slug))

  const rows = getComparisonRows(selectedProducts)

  const visibleRows = differencesOnly ? rows.filter((row) => row.isDifferent) : rows

  const differenceCount = rows.filter((row) => row.isDifferent).length

  const isLoading = catalogueQuery.isLoading || comparisonQuery.isLoading

  const error = catalogueQuery.error ?? comparisonQuery.error

  function updateProducts(update: (current: string[]) => string[]) {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous)

        const current = resolveComparisonIds(next.get('products'), products)

        const updated = update(current)

        next.set('products', updated.join(','))

        return next
      },
      {
        preventScrollReset: true,
      },
    )
  }

  function replaceProduct(currentId: string, nextId: string) {
    if (!products.some((product) => product.slug === nextId)) {
      return
    }

    updateProducts((current) => {
      if (!current.includes(currentId) || current.includes(nextId)) {
        return current
      }

      return current.map((id) => (id === currentId ? nextId : id))
    })
  }

  function addProduct(productId: string) {
    if (!products.some((product) => product.slug === productId)) {
      return
    }

    updateProducts((current) => {
      if (current.includes(productId) || current.length >= MAX_COMPARE_PRODUCTS) {
        return current
      }

      return [...current, productId]
    })
  }

  function removeProduct(productId: string) {
    updateProducts((current) => {
      if (current.length <= MIN_COMPARE_PRODUCTS) {
        return current
      }

      return current.filter((id) => id !== productId)
    })
  }

  function setDifferencesOnly(value: boolean) {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous)

        if (value) {
          next.set('differences', '1')
        } else {
          next.delete('differences')
        }

        return next
      },
      {
        preventScrollReset: true,
      },
    )
  }

  function resetComparison() {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous)

        next.delete('products')
        next.delete('differences')

        return next
      },
      {
        preventScrollReset: true,
      },
    )
  }

  function retry() {
    catalogueQuery.retry()
    comparisonQuery.retry()
  }

  return {
    selectedProducts,
    availableProducts,
    visibleRows,
    differenceCount,
    differencesOnly,

    catalogueCount: products.length,
    selectedCount: selectedIds.length,

    canAddProduct: selectedIds.length < MAX_COMPARE_PRODUCTS && availableProducts.length > 0,

    isLoading,
    error,
    retry,

    replaceProduct,
    addProduct,
    removeProduct,
    setDifferencesOnly,
    resetComparison,
  }
}
