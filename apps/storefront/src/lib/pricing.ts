import { getProductById, materials } from '@/data/products'
import type { BagItem } from '@/types/bag'

export function getUnitPrice(item: BagItem): number {
  const product = getProductById(item.productId)
  const material = materials[item.materialId]

  if (!product || !material) return 0

  return product.price + material.priceAdjustment
}

export function getLineTotal(item: BagItem): number {
  return getUnitPrice(item) * item.quantity
}

export function getBagSubtotal(items: BagItem[]): number {
  return items.reduce((total, item) => total + getLineTotal(item), 0)
}

export function getBagItemCount(items: BagItem[]): number {
  return items.reduce((total, item) => total + item.quantity, 0)
}
