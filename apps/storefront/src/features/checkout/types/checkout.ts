export type CheckoutStep = 'information' | 'delivery' | 'review'

export type DeliveryMethodId = 'standard' | 'express'

export interface CheckoutInformation {
  email: string
  firstName: string
  lastName: string
  address: string
  apartment: string
  city: string
  region: string
  postalCode: string
  country: string
}

export interface DeliveryMethod {
  id: DeliveryMethodId
  name: string
  description: string
  estimate: string
  price: number
}

export interface OrderReceiptItem {
  id: string
  productName: string
  finishName: string
  materialName: string
  quantity: number
  unitPrice: number
  lineTotal: number
}

export interface OrderReceipt {
  version: 1
  reference: string
  createdAt: string
  items: OrderReceiptItem[]
  quantity: number
  subtotal: number
  shipping: number
  total: number
  deliveryMethod: DeliveryMethodId
  deliveryName: string
  deliveryEstimate: string
}
