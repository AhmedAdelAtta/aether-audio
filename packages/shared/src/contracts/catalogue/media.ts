export type CatalogueMediaType = 'IMAGE' | 'VIDEO'

export type CatalogueMediaPurpose = 'PRODUCT' | 'STUDIO'

export interface CatalogueMedia {
  id: string
  type: CatalogueMediaType
  purpose: CatalogueMediaPurpose

  url: string
  thumbnailUrl: string | null

  altText: string | null
  caption: string | null

  width: number | null
  height: number | null

  finishSlug: string | null

  isPrimary: boolean
  sortOrder: number
}

export interface CatalogueModelAsset {
  id: string
  name: string
  version: number

  url: string
  thumbnailUrl: string | null

  mimeType: string
  fileSize: number | null
  checksum: string | null

  configuration: Record<string, unknown> | null
}
