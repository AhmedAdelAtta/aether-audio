import type { FinishId, MaterialId, ProductId } from '@/types/product'

export interface ProductConfiguration {
  productId: ProductId
  finishId: FinishId
  materialId: MaterialId
}

export interface BagItem extends ProductConfiguration {
  id: string
  quantity: number
}
