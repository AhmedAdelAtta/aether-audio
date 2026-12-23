import { useSearchParams } from 'react-router'

import { products } from '@/data/products'

import type { ProductId } from '@/types/product'

import { MAX_COMPARE_PRODUCTS, MIN_COMPARE_PRODUCTS } from '@/features/collection/utils/collection'

import { getComparisonRows, resolveComparisonIds } from '../utils/comparison'

export default function useComparison() {
  const [searchParams, setSearchParams] = useSearchParams()

  const selectedIds = resolveComparisonIds(searchParams.get('products'), products)

  const differencesOnly = searchParams.get('differences') === '1'

  const selectedProducts = selectedIds.flatMap((id) => {
    const product = products.find((item) => item.id === id)

    return product ? [product] : []
  })

  const availableProducts = products.filter((product) => !selectedIds.includes(product.id))

  const rows = getComparisonRows(selectedProducts)

  const visibleRows = differencesOnly ? rows.filter((row) => row.isDifferent) : rows

  const differenceCount = rows.filter((row) => row.isDifferent).length

  function updateProducts(update: (current: ProductId[]) => ProductId[]) {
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

  function replaceProduct(currentId: ProductId, nextId: ProductId) {
    if (!products.some((product) => product.id === nextId)) {
      return
    }

    updateProducts((current) => {
      if (!current.includes(currentId) || current.includes(nextId)) {
        return current
      }

      return current.map((id) => (id === currentId ? nextId : id))
    })
  }

  function addProduct(productId: ProductId) {
    if (!products.some((product) => product.id === productId)) {
      return
    }

    updateProducts((current) => {
      if (current.includes(productId) || current.length >= MAX_COMPARE_PRODUCTS) {
        return current
      }

      return [...current, productId]
    })
  }

  function removeProduct(productId: ProductId) {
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

  return {
    selectedProducts,
    availableProducts,
    visibleRows,
    differenceCount,
    differencesOnly,
    replaceProduct,
    addProduct,
    removeProduct,
    setDifferencesOnly,
    resetComparison,
  }
}
