import {
  LayoutDashboard,
  ChartNoAxesCombined,
  Headphones,
  Layers,
  Palette,
  Boxes,
  Package,
  ShoppingBag,
  Users,
  Image,
  Box,
  PanelsTopLeft,
  ShieldCheck,
  Settings,
} from 'lucide-react'

import type { LucideIcon } from 'lucide-react'

export interface NavigationItem {
  title: string
  path: string
  icon: LucideIcon
  description: string
}

export interface NavigationGroup {
  title: string
  items: NavigationItem[]
}

export const navigation: NavigationGroup[] = [
  {
    title: 'Workspace',
    items: [
      {
        title: 'Overview',
        path: '/',
        icon: LayoutDashboard,
        description: 'Monitor and manage your AETHER store.',
      },
      {
        title: 'Analytics',
        path: '/analytics',
        icon: ChartNoAxesCombined,
        description: 'Track store performance and sales insights.',
      },
    ],
  },
  {
    title: 'Catalogue',
    items: [
      {
        title: 'Products',
        path: '/products',
        icon: Headphones,
        description: 'Manage your product catalogue.',
      },
      {
        title: 'Categories',
        path: '/categories',
        icon: Layers,
        description: 'Organize products into categories.',
      },
      {
        title: 'Finishes',
        path: '/finishes',
        icon: Palette,
        description: 'Manage available product finishes.',
      },
      {
        title: 'Materials',
        path: '/materials',
        icon: Boxes,
        description: 'Manage product materials and pricing.',
      },
      {
        title: 'Inventory',
        path: '/inventory',
        icon: Package,
        description: 'Track stock levels and product variants.',
      },
    ],
  },
  {
    title: 'Commerce',
    items: [
      {
        title: 'Orders',
        path: '/orders',
        icon: ShoppingBag,
        description: 'Manage customer orders and fulfillment.',
      },
      {
        title: 'Customers',
        path: '/customers',
        icon: Users,
        description: 'View and manage customer information.',
      },
    ],
  },
  {
    title: 'Content',
    items: [
      {
        title: 'Media library',
        path: '/media',
        icon: Image,
        description: 'Manage product images and digital assets.',
      },
      {
        title: '3D assets',
        path: '/3d-assets',
        icon: Box,
        description: 'Manage compatible 3D product models.',
      },
      {
        title: 'Storefront',
        path: '/storefront',
        icon: PanelsTopLeft,
        description: 'Manage storefront content and presentation.',
      },
    ],
  },
  {
    title: 'System',
    items: [
      {
        title: 'Administrators',
        path: '/administrators',
        icon: ShieldCheck,
        description: 'Manage administrative access and permissions.',
      },
      {
        title: 'Settings',
        path: '/settings',
        icon: Settings,
        description: 'Configure platform settings.',
      },
    ],
  },
]

export function getNavigationItem(pathname: string) {
  for (const group of navigation) {
    const item = group.items.find(
      (entry) =>
        entry.path === pathname || (entry.path !== '/' && pathname.startsWith(`${entry.path}/`)),
    )

    if (item) {
      return { group, item }
    }
  }

  return undefined
}
