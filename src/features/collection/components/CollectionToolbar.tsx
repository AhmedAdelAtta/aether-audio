import { ChevronDown, Search, X } from 'lucide-react'

import { collectionCategories, collectionSortOptions, isCollectionSort } from '../utils/collection'

import type { CollectionCategory, CollectionFilters, CollectionSort } from '../utils/collection'

import styles from './CollectionToolbar.module.css'

interface CollectionToolbarProps {
  filters: CollectionFilters
  productCount: number
  hasActiveFilters: boolean
  onCategoryChange: (value: CollectionCategory) => void
  onSearchChange: (value: string) => void
  onSortChange: (value: CollectionSort) => void
  onReset: () => void
}

export default function CollectionToolbar({
  filters,
  productCount,
  hasActiveFilters,
  onCategoryChange,
  onSearchChange,
  onSortChange,
  onReset,
}: CollectionToolbarProps) {
  return (
    <div className={styles.toolbar}>
      <div className={styles.primary}>
        <div className={styles.categories} role="group" aria-label="Filter by product category">
          {collectionCategories.map(({ value, label }) => (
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
            {productCount} {productCount === 1 ? 'product' : 'products'}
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
