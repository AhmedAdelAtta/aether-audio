import type {
  CatalogueProductSummary,
  CatalogueProductDetail,
  CatalogueSpecification,
} from '@aether/shared'

import { formatPrice } from '@/lib/format'

import { MAX_COMPARE_PRODUCTS, MIN_COMPARE_PRODUCTS } from '@/features/collection/utils/collection'

export interface ComparisonRow {
  id: string
  label: string
  values: string[]
  isDifferent: boolean
}

const EMPTY_VALUE = '—'

export function resolveComparisonIds(
  value: string | null,
  products: CatalogueProductSummary[],
): string[] {
  const availableSlugs = products.map((product) => product.slug)
  const available = new Set(availableSlugs)

  const requested = (value ?? '')
    .split(',')
    .map((slug) => slug.trim())
    .filter((slug) => available.has(slug))

  const selected = [...new Set(requested)].slice(0, MAX_COMPARE_PRODUCTS)

  if (selected.length === 0) {
    return availableSlugs.slice(0, MAX_COMPARE_PRODUCTS)
  }

  if (selected.length < MIN_COMPARE_PRODUCTS) {
    const additional = availableSlugs.filter((slug) => !selected.includes(slug))

    return [...selected, ...additional.slice(0, MIN_COMPARE_PRODUCTS - selected.length)]
  }

  return selected
}

function createRow(id: string, label: string, values: string[]): ComparisonRow {
  return {
    id,
    label,
    values,
    isDifferent: new Set(values).size > 1,
  }
}

function formatSpecification(specification: CatalogueSpecification): string {
  if (specification.valueType === 'BOOLEAN') {
    return specification.value ? 'Yes' : 'No'
  }

  const value = String(specification.value).trim()

  if (!value) return EMPTY_VALUE

  const unit = specification.unit?.trim()

  if (!unit) return value

  if (value.toLowerCase().endsWith(unit.toLowerCase())) {
    return value
  }

  return `${value} ${unit}`
}

function formatNames(items: { name: string }[]): string {
  const names = [...new Set(items.map((item) => item.name))].sort((a, b) => a.localeCompare(b))

  return names.join(', ') || EMPTY_VALUE
}

export function getComparisonRows(products: CatalogueProductDetail[]): ComparisonRow[] {
  if (products.length === 0) return []

  const specificationDefinitions = new Map<string, CatalogueSpecification>()

  for (const product of products) {
    for (const specification of product.specifications) {
      if (!specification.isComparable) continue

      if (!specificationDefinitions.has(specification.key)) {
        specificationDefinitions.set(specification.key, specification)
      }
    }
  }

  const definitions = [...specificationDefinitions.values()].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.label.localeCompare(b.label),
  )

  const specificationRows = definitions.map((definition) =>
    createRow(
      `spec:${definition.key}`,
      definition.label,
      products.map((product) => {
        const specification = product.specifications.find(
          (item) => item.key === definition.key && item.isComparable,
        )

        return specification ? formatSpecification(specification) : EMPTY_VALUE
      }),
    ),
  )

  return [
    createRow(
      'price',
      'Default configuration price',
      products.map((product) => formatPrice(product.defaultVariantPrice, product.currency)),
    ),

    createRow(
      'category',
      'Product type',
      products.map((product) => product.category.name),
    ),

    ...specificationRows,

    createRow(
      'finishes',
      'Available finishes',
      products.map((product) => formatNames(product.finishes)),
    ),

    createRow(
      'materials',
      'Materials',
      products.map((product) => formatNames(product.materials)),
    ),

    createRow(
      'customizable',
      '3D customization',
      products.map((product) =>
        product.isConfigurable && product.modelAsset ? 'Available' : 'Unavailable',
      ),
    ),

    createRow(
      'availability',
      'Availability',
      products.map((product) => (product.isPurchasable ? 'Available to order' : 'Unavailable')),
    ),
  ]
}
