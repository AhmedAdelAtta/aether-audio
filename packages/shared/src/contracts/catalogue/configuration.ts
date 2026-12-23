import type { CatalogueVariant } from './variant'

export interface CatalogueConfigurationRequest {
  finishSlug: string
  materialSlug: string
  quantity?: number
}

export interface CatalogueConfigurationResponse {
  productId: string
  productSlug: string
  productName: string

  variant: CatalogueVariant

  quantity: number

  unitPrice: number
  subtotal: number
  currency: string

  canPurchase: boolean
}
