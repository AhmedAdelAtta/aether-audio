import { createBrowserRouter } from 'react-router'

import { AdminLayout } from '@/components/layout/AdminLayout'
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute'

import { DashboardPage } from '@/pages/dashboard/DashboardPage'
import { NotFoundPage } from '@/pages/not-found/NotFoundPage'
import { LoginPage } from '@/pages/login/LoginPage'
import { ProductsPage } from '@/pages/products/ProductsPage'
import { CataloguePage } from '@/pages/catalogue/CataloguePage'
import { InventoryPage } from '@/pages/inventory/InventoryPage'
import { MediaPage } from '@/pages/media/MediaPage'
import { ModelAssetsPage } from '@/pages/model-assets/ModelAssetsPage'
import { HomepagePage } from '@/pages/homepage/HomepagePage'
import { SettingsPage } from '@/pages/settings/SettingsPage'

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/',
        element: <AdminLayout />,
        children: [
          {
            index: true,
            element: <DashboardPage />,
          },
          {
            path: 'products',
            element: <ProductsPage />,
          },
          {
            path: 'categories',
            element: <CataloguePage key="categories" kind="categories" />,
          },
          {
            path: 'finishes',
            element: <CataloguePage key="finishes" kind="finishes" />,
          },
          {
            path: 'materials',
            element: <CataloguePage key="materials" kind="materials" />,
          },
          {
            path: 'inventory',
            element: <InventoryPage />,
          },
          {
            path: 'media',
            element: <MediaPage />,
          },
          {
            path: '3d-assets',
            element: <ModelAssetsPage />,
          },
          {
            path: 'homepage',
            element: <HomepagePage />,
          },
          {
            path: 'settings',
            element: <SettingsPage />,
          },
          {
            path: '*',
            element: <NotFoundPage />,
          },
        ],
      },
    ],
  },
])
