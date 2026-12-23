export const categories = [
  {
    name: 'Wireless',
    slug: 'wireless',
    sortOrder: 1,
  },
  {
    name: 'Studio',
    slug: 'studio',
    sortOrder: 2,
  },
  {
    name: 'Earbuds',
    slug: 'earbuds',
    sortOrder: 3,
  },
] as const;

export const finishes = [
  {
    name: 'Obsidian',
    slug: 'obsidian',
    hexColor: '#202124',
    code: 'OBS',
    sortOrder: 1,
  },
  {
    name: 'Titanium',
    slug: 'titanium',
    hexColor: '#a4a6ab',
    code: 'TIT',
    sortOrder: 2,
  },
  {
    name: 'Porcelain',
    slug: 'porcelain',
    hexColor: '#f4f3ee',
    code: 'POR',
    sortOrder: 3,
  },
  {
    name: 'Forest',
    slug: 'forest',
    hexColor: '#34483e',
    code: 'FOR',
    sortOrder: 4,
  },
] as const;

export const materials = [
  {
    name: 'Machined aluminium',
    slug: 'aluminium',
    code: 'ALU',
    sortOrder: 1,
  },
  {
    name: 'Carbon fibre',
    slug: 'carbon-fibre',
    code: 'CF',
    sortOrder: 2,
  },
] as const;

type FinishSlug = (typeof finishes)[number]['slug'];

type MaterialSlug = (typeof materials)[number]['slug'];

type CategorySlug = (typeof categories)[number]['slug'];

interface SpecificationSeed {
  key: string;
  label: string;
  group: string;
  value: string | number | boolean;
  unit?: string;
}

interface ProductSeed {
  name: string;
  slug: string;
  code: string;
  category: CategorySlug;
  basePrice: number;
  isFeatured: boolean;
  isConfigurable: boolean;
  sortOrder: number;
  finishes: readonly FinishSlug[];
  materials: readonly {
    slug: MaterialSlug;
    price: number;
  }[];
  defaultFinish: FinishSlug;
  defaultMaterial: MaterialSlug;
  specifications: SpecificationSeed[];
}

export const products: ProductSeed[] = [
  {
    name: 'AETHER ONE',
    slug: 'aether-one',
    code: 'ONE',
    category: 'wireless',
    basePrice: 34900,
    isFeatured: true,
    isConfigurable: true,
    sortOrder: 1,

    finishes: ['obsidian', 'titanium', 'porcelain', 'forest'],

    materials: [
      {
        slug: 'aluminium',
        price: 34900,
      },
      {
        slug: 'carbon-fibre',
        price: 39900,
      },
    ],

    defaultFinish: 'obsidian',
    defaultMaterial: 'aluminium',

    specifications: [
      {
        key: 'batteryLife',
        label: 'Battery life',
        group: 'Battery',
        value: 40,
        unit: 'hours',
      },
      {
        key: 'bluetooth',
        label: 'Bluetooth',
        group: 'Connectivity',
        value: '5.3',
      },
      {
        key: 'driverSize',
        label: 'Driver size',
        group: 'Audio',
        value: 40,
        unit: 'mm',
      },
      {
        key: 'anc',
        label: 'Active noise cancellation',
        group: 'Audio',
        value: true,
      },
      {
        key: 'weight',
        label: 'Weight',
        group: 'Design',
        value: 250,
        unit: 'g',
      },
    ],
  },

  {
    name: 'AETHER PRO',
    slug: 'aether-pro',
    code: 'PRO',
    category: 'studio',
    basePrice: 49900,
    isFeatured: false,
    isConfigurable: false,
    sortOrder: 2,

    finishes: ['obsidian', 'titanium'],

    materials: [
      {
        slug: 'aluminium',
        price: 49900,
      },
    ],

    defaultFinish: 'obsidian',
    defaultMaterial: 'aluminium',

    specifications: [
      {
        key: 'connectivity',
        label: 'Connectivity',
        group: 'Connectivity',
        value: 'Wired',
      },
      {
        key: 'driverSize',
        label: 'Driver size',
        group: 'Audio',
        value: 50,
        unit: 'mm',
      },
      {
        key: 'anc',
        label: 'Active noise cancellation',
        group: 'Audio',
        value: false,
      },
      {
        key: 'weight',
        label: 'Weight',
        group: 'Design',
        value: 320,
        unit: 'g',
      },
    ],
  },

  {
    name: 'AETHER AIR',
    slug: 'aether-air',
    code: 'AIR',
    category: 'earbuds',
    basePrice: 17900,
    isFeatured: false,
    isConfigurable: false,
    sortOrder: 3,

    finishes: ['obsidian', 'porcelain'],

    materials: [
      {
        slug: 'aluminium',
        price: 17900,
      },
    ],

    defaultFinish: 'obsidian',
    defaultMaterial: 'aluminium',

    specifications: [
      {
        key: 'batteryLife',
        label: 'Battery life',
        group: 'Battery',
        value: '32 hours with charging case',
      },
      {
        key: 'bluetooth',
        label: 'Bluetooth',
        group: 'Connectivity',
        value: '5.3',
      },
      {
        key: 'driverSize',
        label: 'Driver size',
        group: 'Audio',
        value: 10,
        unit: 'mm',
      },
      {
        key: 'anc',
        label: 'Active noise cancellation',
        group: 'Audio',
        value: true,
      },
      {
        key: 'weight',
        label: 'Weight',
        group: 'Design',
        value: '5 g per earbud',
      },
    ],
  },
];

export const INITIAL_STOCK = 25;

export const LOW_STOCK_THRESHOLD = 5;
