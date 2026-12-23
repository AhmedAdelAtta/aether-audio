export type ProductId = 'aether-one' | 'aether-pro' | 'aether-air'

export type ProductCategory = 'wireless' | 'studio' | 'earbuds'

export type FinishId = 'obsidian' | 'titanium' | 'porcelain' | 'forest'

export type MaterialId = 'aluminium' | 'carbon-fibre'

export interface Finish {
  id: FinishId
  name: string
  hex: string
}

export interface Material {
  id: MaterialId
  name: string
  priceAdjustment: number
}

export interface ProductSpecifications {
  batteryLife: string
  connectivity: string
  driverSize: string
  noiseCancellation: boolean
  weight: string
}

export interface Product {
  id: ProductId
  slug: string
  name: string
  category: ProductCategory
  tagline: string
  description: string
  price: number
  finishes: FinishId[]
  materials: MaterialId[]
  defaultFinish: FinishId
  defaultMaterial: MaterialId
  configurable: boolean
  specifications: ProductSpecifications
}
