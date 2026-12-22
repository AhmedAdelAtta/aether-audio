import { getProductById, materials } from '@/data/products'
import type { BagItem } from '@/types/bag'

export function getBagItemUnitPrice(item: BagItem): number {
  const product = getProductById(item.productId)

  if (
    !product ||
    !product.finishes.includes(item.finishId) ||
    !product.materials.includes(item.materialId)
  ) {
    return 0
  }

  return product.price + materials[item.materialId].priceAdjustment
}

export function getBagItemTotal(item: BagItem): number {
  return getBagItemUnitPrice(item) * item.quantity
}

export function getBagTotals(items: BagItem[], deliveryPrice = 0) {
  const quantity = items.reduce((total, item) => total + item.quantity, 0)

  const subtotal = items.reduce((total, item) => total + getBagItemTotal(item), 0)

  const shipping = quantity > 0 ? deliveryPrice : 0

  return {
    quantity,
    subtotal,
    shipping,
    total: subtotal + shipping,
  }
}
