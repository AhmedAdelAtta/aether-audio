import type { HomepageImageField, UpdateHomepageContentRequest } from '@aether/shared'

export type HomepageTextField = Exclude<keyof UpdateHomepageContentRequest, 'flagshipProductId'>

export interface TextFieldDefinition {
  key: HomepageTextField
  label: string
  multiline?: boolean
  maxLength: number
  placeholder?: string
}

export interface ImageFieldDefinition {
  key: HomepageImageField
  label: string
}

export interface HomepageSection {
  id: string
  label: string
  description: string
  fields: TextFieldDefinition[]
  image?: ImageFieldDefinition
}

export const homepageSections: HomepageSection[] = [
  {
    id: 'hero',
    label: 'Hero',
    description: 'Manage the main storefront introduction.',
    fields: [
      { key: 'heroEyebrow', label: 'Eyebrow', maxLength: 120, placeholder: 'Use product name' },
      { key: 'heroHeadlineLine1', label: 'Headline — line 1', maxLength: 80 },
      { key: 'heroHeadlineLine2', label: 'Headline — line 2', maxLength: 80 },
      { key: 'heroHeadlineLine3', label: 'Headline — highlighted line', maxLength: 80 },
      { key: 'heroDescription', label: 'Description', multiline: true, maxLength: 2000 },
      { key: 'heroImageAlt', label: 'Image alternative text', maxLength: 500 },
      {
        key: 'heroPrimaryCta',
        label: 'Primary button',
        maxLength: 120,
        placeholder: 'Use product name',
      },
      { key: 'heroSecondaryCta', label: 'Secondary button', maxLength: 120 },
    ],
    image: {
      key: 'heroImageUrl',
      label: 'Hero artwork',
    },
  },
  {
    id: 'performance',
    label: 'Performance',
    description: 'Edit the performance section heading and button.',
    fields: [
      { key: 'performanceHeading', label: 'Heading', maxLength: 200 },
      { key: 'performanceCta', label: 'Button label', maxLength: 120 },
    ],
  },
  {
    id: 'craftsmanship',
    label: 'Craftsmanship',
    description: 'Manage the first product story chapter.',
    fields: [
      { key: 'craftsmanshipLabel', label: 'Chapter label', maxLength: 120 },
      { key: 'craftsmanshipHeading', label: 'Heading', maxLength: 200 },
      { key: 'craftsmanshipDescription', label: 'Description', multiline: true, maxLength: 3000 },
      { key: 'craftsmanshipImageAlt', label: 'Image alternative text', maxLength: 500 },
      { key: 'craftsmanshipCta', label: 'Button label', maxLength: 120 },
    ],
    image: {
      key: 'craftsmanshipImageUrl',
      label: 'Detail photograph',
    },
  },
  {
    id: 'immersion',
    label: 'Immersion',
    description: 'Manage the second product story chapter.',
    fields: [
      { key: 'immersionLabel', label: 'Chapter label', maxLength: 120 },
      { key: 'immersionHeading', label: 'Heading', maxLength: 200 },
      { key: 'immersionDescription', label: 'Description', multiline: true, maxLength: 3000 },
      { key: 'immersionImageAlt', label: 'Image alternative text', maxLength: 500 },
      {
        key: 'immersionCta',
        label: 'Button label',
        maxLength: 120,
        placeholder: 'Use product name',
      },
    ],
    image: {
      key: 'immersionImageUrl',
      label: 'Lifestyle photograph',
    },
  },
  {
    id: 'listening',
    label: 'Listening',
    description: 'Edit the interactive listening experience introduction.',
    fields: [
      { key: 'listeningEyebrow', label: 'Eyebrow', maxLength: 120 },
      { key: 'listeningHeading', label: 'Heading', maxLength: 200 },
      { key: 'listeningHighlight', label: 'Highlighted text', maxLength: 200 },
      { key: 'listeningDescription', label: 'Description', multiline: true, maxLength: 2000 },
    ],
  },
  {
    id: 'studio',
    label: 'Studio',
    description: 'Manage the configurator preview introduction.',
    fields: [
      { key: 'studioEyebrow', label: 'Eyebrow', maxLength: 120 },
      { key: 'studioHeading', label: 'Heading', maxLength: 200 },
      { key: 'studioHighlight', label: 'Highlighted text', maxLength: 200 },
      { key: 'studioCta', label: 'Button label', maxLength: 120 },
    ],
  },
  {
    id: 'collection',
    label: 'Collection',
    description: 'Manage the featured collection introduction.',
    fields: [
      { key: 'collectionEyebrow', label: 'Eyebrow', maxLength: 120 },
      { key: 'collectionHeading', label: 'Heading', maxLength: 200 },
      { key: 'collectionDescription', label: 'Description', multiline: true, maxLength: 2000 },
      { key: 'collectionCta', label: 'Button label', maxLength: 120 },
    ],
  },
  {
    id: 'closing',
    label: 'Closing',
    description: 'Manage the final homepage call to action.',
    fields: [
      { key: 'closingHeading', label: 'Heading', maxLength: 200 },
      { key: 'closingHighlight', label: 'Highlighted text', maxLength: 200 },
      { key: 'closingDescription', label: 'Description', multiline: true, maxLength: 2000 },
      { key: 'closingCta', label: 'Button label', maxLength: 120 },
    ],
  },
]
