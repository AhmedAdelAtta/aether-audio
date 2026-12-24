import type { BagItem, ResolvedBagItem } from '@/types/bag'

export function getUnitPrice(item: ResolvedBagItem): number {
  return item.unitPrice
}

export function getLineTotal(item: ResolvedBagItem): number {
  return getUnitPrice(item) * item.quantity
}

export function getBagSubtotal(items: ResolvedBagItem[]): number {
  return items.reduce((total, item) => total + getLineTotal(item), 0)
}

export function getBagItemCount(items: BagItem[]): number {
  return items.reduce((total, item) => total + item.quantity, 0)
}
