export interface ProductConfiguration {
  productId: string
  finishId: string
  materialId: string
}

export interface BagItem extends ProductConfiguration {
  id: string
  quantity: number
}

export interface ResolvedBagItem extends BagItem {
  variantId: string | null
  productName: string
  productSlug: string
  tagline: string
  finishName: string
  finishHex: string
  materialName: string
  imageUrl: string
  imageAlt: string
  unitPrice: number
  currency: string
  isPurchasable: boolean
}
