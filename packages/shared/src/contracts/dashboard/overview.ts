export interface DashboardOverview {
  products: {
    total: number
    published: number
    unpublished: number
    draft: number
    archived: number
    featured: number
    configurable: number
  }

  catalogue: {
    categories: number
    activeCategories: number
    finishes: number
    activeFinishes: number
    materials: number
    activeMaterials: number
  }

  variants: {
    total: number
    active: number
    inactive: number
  }

  inventory: {
    trackedVariants: number
    untrackedVariants: number
    missingInventory: number
    totalQuantity: number
    reservedQuantity: number
    availableQuantity: number
    inStock: number
    lowStock: number
    outOfStock: number
    backorderEnabled: number
  }

  media: {
    total: number
    productImages: number
    studioImages: number
    videos: number
    models: number
    activeModels: number
    studioReadyModels: number
  }

  storefront: {
    homepageConfigured: boolean
    flagshipSelected: boolean
    flagshipPublished: boolean
    flagshipName: string | null
    studioReady: boolean
    settingsConfigured: boolean
    homepageUpdatedAt: string | null
    settingsUpdatedAt: string | null
  }

  generatedAt: string
}
