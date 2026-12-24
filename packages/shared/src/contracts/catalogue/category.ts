export interface CatalogueCategory {
  id: string
  name: string
  slug: string
  description: string | null
  imageUrl: string | null
  sortOrder: number
}

export interface CatalogueCategorySummary {
  id: string
  name: string
  slug: string
}

export interface CatalogueCategoryDetail extends CatalogueCategory {
  productCount: number
}
