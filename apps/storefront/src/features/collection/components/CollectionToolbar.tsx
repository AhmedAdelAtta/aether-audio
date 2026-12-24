import { ChevronDown, Search, X } from 'lucide-react'

import type { CatalogueCategory } from '@aether/shared'

import { collectionSortOptions, isCollectionSort } from '../utils/collection'

import type { CollectionSort } from '../utils/collection'

import type { DynamicCollectionFilters } from '../hooks/useCollectionFilters'

import styles from './CollectionToolbar.module.css'

interface CollectionToolbarProps {
  categories: CatalogueCategory[]
  filters: DynamicCollectionFilters
  productCount: number
  isLoading: boolean
  hasActiveFilters: boolean
  onCategoryChange: (value: string) => void
  onSearchChange: (value: string) => void
  onSortChange: (value: CollectionSort) => void
  onReset: () => void
}

export default function CollectionToolbar({
  categories,
  filters,
  productCount,
  isLoading,
  hasActiveFilters,
  onCategoryChange,
  onSearchChange,
  onSortChange,
  onReset,
}: CollectionToolbarProps) {
  const categoryOptions = [
    { value: 'all', label: 'All products' },
    ...categories.map((category) => ({
      value: category.slug,
      label: category.name,
    })),
  ]

  return (
    <div className={styles.toolbar}>
      <div className={styles.primary}>
        <div className={styles.categories} role="group" aria-label="Filter by product category">
          {categoryOptions.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={filters.category === value}
              className={`${styles.category} ${filters.category === value ? styles.active : ''}`}
              onClick={() => onCategoryChange(value)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className={styles.search}>
          <Search size={18} strokeWidth={1.5} aria-hidden="true" />

          <input
            type="search"
            aria-label="Search products"
            placeholder="Search products"
            value={filters.search}
            onChange={(event) => onSearchChange(event.target.value)}
          />

          {filters.search && (
            <button
              type="button"
              className={styles.clearSearch}
              aria-label="Clear search"
              onClick={() => onSearchChange('')}
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className={styles.secondary}>
        <div className={styles.results}>
          <p role="status">
            {isLoading
              ? 'Loading products...'
              : `${productCount} ${productCount === 1 ? 'product' : 'products'}`}
          </p>

          {hasActiveFilters && (
            <button type="button" className={styles.reset} onClick={onReset}>
              Reset filters
            </button>
          )}
        </div>

        <div className={styles.sort}>
          <label htmlFor="collection-sort">Sort by</label>

          <div className={styles.selectWrapper}>
            <select
              id="collection-sort"
              value={filters.sort}
              onChange={(event) => {
                const value = event.target.value

                if (isCollectionSort(value)) {
                  onSortChange(value)
                }
              }}
            >
              {collectionSortOptions.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>

            <ChevronDown size={16} aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  )
}
