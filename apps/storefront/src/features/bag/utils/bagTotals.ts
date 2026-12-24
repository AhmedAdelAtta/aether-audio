import type { ResolvedBagItem } from '@/types/bag'

export function getBagItemUnitPrice(item: ResolvedBagItem): number {
  return item.unitPrice
}

export function getBagItemTotal(item: ResolvedBagItem): number {
  return getBagItemUnitPrice(item) * item.quantity
}

export function getBagTotals(items: ResolvedBagItem[], deliveryPrice = 0) {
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
