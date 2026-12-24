import type {
  PaginatedResponse,
  CatalogueCategory,
  CatalogueCategoryDetail,
  CatalogueFinish,
  CatalogueMaterial,
  CatalogueProductSummary,
  CatalogueProductDetail,
  CatalogueProductQuery,
  CatalogueVariant,
  CatalogueSpecification,
  CatalogueMedia,
  CatalogueCompareRequest,
  CatalogueComparison,
  CatalogueConfigurationRequest,
  CatalogueConfigurationResponse,
} from '@aether/shared'

import { apiRequest } from './api'

function buildQuery(query: CatalogueProductQuery): string {
  const params = new URLSearchParams()

  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value))
    }
  }

  const result = params.toString()

  return result ? `?${result}` : ''
}

function productPath(slug: string): string {
  return `/catalogue/products/${encodeURIComponent(slug)}`
}

export const catalogueApi = {
  getCategories(signal?: AbortSignal) {
    return apiRequest<CatalogueCategory[]>('/catalogue/categories', { signal })
  },

  getCategory(slug: string, signal?: AbortSignal) {
    return apiRequest<CatalogueCategoryDetail>(
      `/catalogue/categories/${encodeURIComponent(slug)}`,
      { signal },
    )
  },

  getFinishes(signal?: AbortSignal) {
    return apiRequest<CatalogueFinish[]>('/catalogue/finishes', { signal })
  },

  getMaterials(signal?: AbortSignal) {
    return apiRequest<CatalogueMaterial[]>('/catalogue/materials', { signal })
  },

  getProducts(query: CatalogueProductQuery = {}, signal?: AbortSignal) {
    return apiRequest<PaginatedResponse<CatalogueProductSummary>>(
      `/catalogue/products${buildQuery(query)}`,
      { signal },
    )
  },

  getProduct(slug: string, signal?: AbortSignal) {
    return apiRequest<CatalogueProductDetail>(productPath(slug), { signal })
  },

  getVariants(slug: string, signal?: AbortSignal) {
    return apiRequest<CatalogueVariant[]>(`${productPath(slug)}/variants`, { signal })
  },

  getSpecifications(slug: string, signal?: AbortSignal) {
    return apiRequest<CatalogueSpecification[]>(`${productPath(slug)}/specifications`, { signal })
  },

  getMedia(slug: string, signal?: AbortSignal) {
    return apiRequest<CatalogueMedia[]>(`${productPath(slug)}/media`, { signal })
  },

  compare(productSlugs: string[], signal?: AbortSignal) {
    const body: CatalogueCompareRequest = {
      productSlugs,
    }

    return apiRequest<CatalogueComparison>('/catalogue/compare', {
      method: 'POST',
      body: JSON.stringify(body),
      signal,
    })
  },

  configure(slug: string, configuration: CatalogueConfigurationRequest, signal?: AbortSignal) {
    return apiRequest<CatalogueConfigurationResponse>(`${productPath(slug)}/configure`, {
      method: 'POST',
      body: JSON.stringify(configuration),
      signal,
    })
  },
}
