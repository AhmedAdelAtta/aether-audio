import type { CheckoutInformation, CheckoutStep, DeliveryMethod } from '../types/checkout'

export const checkoutSteps: {
  id: CheckoutStep
  label: string
}[] = [
  {
    id: 'information',
    label: 'Information',
  },
  {
    id: 'delivery',
    label: 'Delivery',
  },
  {
    id: 'review',
    label: 'Review',
  },
]

export const deliveryMethods: DeliveryMethod[] = [
  {
    id: 'standard',
    name: 'Standard delivery',
    description: 'Complimentary delivery on all orders.',
    estimate: '3–5 business days',
    price: 0,
  },
  {
    id: 'express',
    name: 'Express delivery',
    description: 'Priority processing and faster delivery.',
    estimate: '1–2 business days',
    price: 1500,
  },
]

export const initialCheckoutInformation: CheckoutInformation = {
  email: '',
  firstName: '',
  lastName: '',
  address: '',
  apartment: '',
  city: '',
  region: '',
  postalCode: '',
  country: '',
}

export const demoCheckoutInformation: CheckoutInformation = {
  email: 'alex@example.com',
  firstName: 'Alex',
  lastName: 'Morgan',
  address: '123 Example Avenue',
  apartment: 'Apartment 4',
  city: 'New York',
  region: 'New York',
  postalCode: '10001',
  country: 'United States',
}

export const countries = [
  'United States',
  'United Kingdom',
  'Canada',
  'Germany',
  'France',
  'Netherlands',
  'United Arab Emirates',
  'Saudi Arabia',
  'Egypt',
  'Australia',
]
