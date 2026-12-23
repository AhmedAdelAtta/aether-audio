import { createBrowserRouter } from 'react-router'

import { AdminLayout } from '@/components/layout/AdminLayout'
import { navigation } from '@/config/navigation'

import { DashboardPage } from '@/pages/dashboard/DashboardPage'
import { PlaceholderPage } from '@/pages/placeholder/PlaceholderPage'
import { NotFoundPage } from '@/pages/not-found/NotFoundPage'

const moduleRoutes = navigation
  .flatMap((group) => group.items)
  .filter((item) => item.path !== '/')
  .map((item) => ({
    path: item.path.slice(1),
    element: <PlaceholderPage />,
  }))

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AdminLayout />,
    children: [
      {
        index: true,
        element: <DashboardPage />,
      },
      ...moduleRoutes,
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
])
