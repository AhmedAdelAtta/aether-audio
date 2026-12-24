export interface StorefrontSettingsFields {
  brandName: string
  brandTagline: string
  seoTitle: string
  seoDescription: string
  footerText: string
}

export interface StorefrontSettings extends StorefrontSettingsFields {
  id: number
  createdAt: string
  updatedAt: string
}

export type UpdateStorefrontSettingsRequest = Partial<StorefrontSettingsFields>
