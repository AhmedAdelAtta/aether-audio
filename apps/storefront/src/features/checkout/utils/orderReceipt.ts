import type { ResolvedBagItem } from '@/types/bag'

import { getBagItemUnitPrice, getBagTotals } from '@/features/bag/utils/bagTotals'

import type { DeliveryMethod, OrderReceipt, OrderReceiptItem } from '../types/checkout'

const STORAGE_KEY = 'aether-last-order'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

function isPositiveInteger(value: unknown): value is number {
  return isNonNegativeInteger(value) && value > 0
}

function isReceiptItem(value: unknown): value is OrderReceiptItem {
  if (!isRecord(value)) return false

  return (
    typeof value.id === 'string' &&
    typeof value.productName === 'string' &&
    typeof value.finishName === 'string' &&
    typeof value.materialName === 'string' &&
    isPositiveInteger(value.quantity) &&
    isNonNegativeInteger(value.unitPrice) &&
    isNonNegativeInteger(value.lineTotal) &&
    value.lineTotal === value.unitPrice * value.quantity
  )
}

export function isOrderReceipt(value: unknown): value is OrderReceipt {
  if (!isRecord(value)) return false

  if (
    value.version !== 1 ||
    typeof value.reference !== 'string' ||
    !/^AET-[A-F0-9]{8}$/.test(value.reference) ||
    typeof value.createdAt !== 'string' ||
    Number.isNaN(Date.parse(value.createdAt)) ||
    !Array.isArray(value.items) ||
    value.items.length === 0 ||
    !value.items.every(isReceiptItem) ||
    !isPositiveInteger(value.quantity) ||
    !isNonNegativeInteger(value.subtotal) ||
    !isNonNegativeInteger(value.shipping) ||
    !isNonNegativeInteger(value.total) ||
    (value.deliveryMethod !== 'standard' && value.deliveryMethod !== 'express') ||
    typeof value.deliveryName !== 'string' ||
    typeof value.deliveryEstimate !== 'string'
  ) {
    return false
  }

  const quantity = value.items.reduce(
    (sum: number, item: OrderReceiptItem) => sum + item.quantity,
    0,
  )

  const subtotal = value.items.reduce(
    (sum: number, item: OrderReceiptItem) => sum + item.lineTotal,
    0,
  )

  return (
    value.quantity === quantity &&
    value.subtotal === subtotal &&
    value.total === value.subtotal + value.shipping
  )
}

export function createOrderReceipt(
  items: ResolvedBagItem[],
  deliveryMethod: DeliveryMethod,
): OrderReceipt | null {
  if (items.length === 0) return null

  const receiptItems: OrderReceiptItem[] = []

  for (const item of items) {
    if (
      !item.variantId ||
      !item.isPurchasable ||
      item.currency !== 'USD' ||
      !isPositiveInteger(item.quantity) ||
      !isNonNegativeInteger(item.unitPrice)
    ) {
      return null
    }

    const unitPrice = getBagItemUnitPrice(item)

    receiptItems.push({
      id: item.id,
      productName: item.productName,
      finishName: item.finishName,
      materialName: item.materialName,
      quantity: item.quantity,
      unitPrice,
      lineTotal: unitPrice * item.quantity,
    })
  }

  const totals = getBagTotals(items, deliveryMethod.price)

  const receipt: OrderReceipt = {
    version: 1,
    reference: `AET-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
    createdAt: new Date().toISOString(),
    items: receiptItems,
    quantity: totals.quantity,
    subtotal: totals.subtotal,
    shipping: totals.shipping,
    total: totals.total,
    deliveryMethod: deliveryMethod.id,
    deliveryName: deliveryMethod.name,
    deliveryEstimate: deliveryMethod.estimate,
  }

  return isOrderReceipt(receipt) ? receipt : null
}

export function saveOrderReceipt(receipt: OrderReceipt): boolean {
  if (!isOrderReceipt(receipt)) return false

  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(receipt))

    return true
  } catch {
    return false
  }
}

export function getOrderReceipt(reference: string): OrderReceipt | null {
  try {
    const storedReceipt = sessionStorage.getItem(STORAGE_KEY)

    if (!storedReceipt) return null

    const parsed: unknown = JSON.parse(storedReceipt)

    if (!isOrderReceipt(parsed) || parsed.reference !== reference) {
      return null
    }

    return parsed
  } catch {
    return null
  }
}
