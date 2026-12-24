import {
  LayoutDashboard,
  Headphones,
  Layers,
  Palette,
  Boxes,
  Package,
  Image,
  Box,
  PanelsTopLeft,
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
        description: 'Catalogue and system overview.',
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
        description: 'Manage products, variants and specifications.',
      },
      {
        title: 'Categories',
        path: '/categories',
        icon: Layers,
        description: 'Manage product categories.',
      },
      {
        title: 'Finishes',
        path: '/finishes',
        icon: Palette,
        description: 'Manage product colours and finishes.',
      },
      {
        title: 'Materials',
        path: '/materials',
        icon: Boxes,
        description: 'Manage product materials.',
      },
      {
        title: 'Inventory',
        path: '/inventory',
        icon: Package,
        description: 'Manage product stock and availability.',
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
        description: 'Manage product images and media.',
      },
      {
        title: '3D assets',
        path: '/3d-assets',
        icon: Box,
        description: 'Manage product models.',
      },
      {
        title: 'Homepage',
        path: '/homepage',
        icon: PanelsTopLeft,
        description: 'Manage homepage content and featured products.',
      },
    ],
  },
  {
    title: 'System',
    items: [
      {
        title: 'Settings',
        path: '/settings',
        icon: Settings,
        description: 'Manage storefront settings.',
      },
    ],
  },
]

export const navigationGroups = navigation

export function getNavigationItem(
  pathname: string,
): { group: NavigationGroup; item: NavigationItem } | undefined {
  for (const group of navigation) {
    const item = group.items.find(
      (item) =>
        pathname === item.path || (item.path !== '/' && pathname.startsWith(`${item.path}/`)),
    )

    if (item) {
      return { group, item }
    }
  }

  return undefined
}
