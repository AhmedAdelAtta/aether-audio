export interface HomepageContentFields {
  flagshipProductId: string | null

  // Hero
  heroEyebrow: string
  heroHeadlineLine1: string
  heroHeadlineLine2: string
  heroHeadlineLine3: string
  heroDescription: string
  heroImageUrl: string
  heroImageAlt: string
  heroPrimaryCta: string
  heroSecondaryCta: string

  // Performance
  performanceHeading: string
  performanceCta: string

  // Craftsmanship
  craftsmanshipLabel: string
  craftsmanshipHeading: string
  craftsmanshipDescription: string
  craftsmanshipImageUrl: string
  craftsmanshipImageAlt: string
  craftsmanshipCta: string

  // Immersion
  immersionLabel: string
  immersionHeading: string
  immersionDescription: string
  immersionImageUrl: string
  immersionImageAlt: string
  immersionCta: string

  // Listening experience
  listeningEyebrow: string
  listeningHeading: string
  listeningHighlight: string
  listeningDescription: string

  // Studio
  studioEyebrow: string
  studioHeading: string
  studioHighlight: string
  studioCta: string

  // Collection
  collectionEyebrow: string
  collectionHeading: string
  collectionDescription: string
  collectionCta: string

  // Closing
  closingHeading: string
  closingHighlight: string
  closingDescription: string
  closingCta: string
}

export interface HomepageContent extends HomepageContentFields {
  id: number
  flagshipProductSlug: string | null
  createdAt: string
  updatedAt: string
}

export type HomepageImageField = 'heroImageUrl' | 'craftsmanshipImageUrl' | 'immersionImageUrl'

export type UpdateHomepageContentRequest = Partial<Omit<HomepageContentFields, HomepageImageField>>

export interface HomepageImageUploadResponse {
  field: HomepageImageField
  url: string
}
