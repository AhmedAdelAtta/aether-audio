import { finishes, materials } from '@/data/products'
import { formatPrice } from '@/lib/format'

import type { Product, ProductId, ProductCategory } from '@/types/product'

import { parseComparisonIds, MIN_COMPARE_PRODUCTS } from '@/features/collection/utils/collection'

export interface ComparisonRow {
  id: string
  label: string
  values: string[]
  isDifferent: boolean
}

interface ComparisonDefinition {
  id: string
  label: string
  getValue: (product: Product) => string
}

const categoryLabels: Record<ProductCategory, string> = {
  wireless: 'Wireless headphones',
  studio: 'Studio headphones',
  earbuds: 'Wireless earbuds',
}

const comparisonDefinitions: ComparisonDefinition[] = [
  {
    id: 'price',
    label: 'Starting price',
    getValue: (product) => formatPrice(product.price),
  },
  {
    id: 'category',
    label: 'Product type',
    getValue: (product) => categoryLabels[product.category],
  },
  {
    id: 'battery',
    label: 'Battery life',
    getValue: (product) => product.specifications.batteryLife,
  },
  {
    id: 'connectivity',
    label: 'Connectivity',
    getValue: (product) => product.specifications.connectivity,
  },
  {
    id: 'drivers',
    label: 'Audio drivers',
    getValue: (product) => product.specifications.driverSize,
  },
  {
    id: 'noise-cancellation',
    label: 'Noise cancellation',
    getValue: (product) => (product.specifications.noiseCancellation ? 'Yes' : 'No'),
  },
  {
    id: 'weight',
    label: 'Weight',
    getValue: (product) => product.specifications.weight,
  },
  {
    id: 'finishes',
    label: 'Available finishes',
    getValue: (product) => product.finishes.map((id) => finishes[id].name).join(', '),
  },
  {
    id: 'materials',
    label: 'Materials',
    getValue: (product) => product.materials.map((id) => materials[id].name).join(', '),
  },
  {
    id: 'customizable',
    label: '3D customization',
    getValue: (product) => (product.configurable ? 'Available' : 'Unavailable'),
  },
]

export function resolveComparisonIds(value: string | null, products: Product[]): ProductId[] {
  const validIds = parseComparisonIds(value, products)

  if (validIds.length === 0) {
    return products.map((product) => product.id)
  }

  if (validIds.length < MIN_COMPARE_PRODUCTS) {
    const additionalIds = products
      .map((product) => product.id)
      .filter((id) => !validIds.includes(id))

    return [...validIds, ...additionalIds.slice(0, MIN_COMPARE_PRODUCTS - validIds.length)]
  }

  return validIds
}

export function getComparisonRows(products: Product[]): ComparisonRow[] {
  return comparisonDefinitions.map(({ id, label, getValue }) => {
    const values = products.map(getValue)

    return {
      id,
      label,
      values,
      isDifferent: new Set(values).size > 1,
    }
  })
}
