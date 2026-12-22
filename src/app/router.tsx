import { Route, Routes } from 'react-router'

import AppLayout from '@/components/layout/AppLayout/AppLayout'
import BagPage from '@/pages/BagPage'
import CollectionPage from '@/pages/CollectionPage/CollectionPage'
import HomePage from '@/pages/HomePage'
import NotFoundPage from '@/pages/NotFoundPage'
import PlaceholderPage from '@/pages/PlaceholderPage'
import ProductPage from '@/pages/ProductPage/ProductPage'
import { lazy, Suspense } from 'react'

const StudioPage = lazy(() => import('@/pages/StudioPage/StudioPage'))
const ComparePage = lazy(() => import('@/pages/ComparePage/ComparePage'))

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />

        <Route path="collection" element={<CollectionPage />} />

        <Route path="product/:slug" element={<ProductPage />} />

        <Route
          path="studio"
          element={
            <Suspense
              fallback={
                <section className="container shell-page">
                  <p role="status">Loading AETHER Studio...</p>
                </section>
              }
            >
              <StudioPage />
            </Suspense>
          }
        />

        <Route path="technology" element={<PlaceholderPage title="Engineered for clarity." />} />

        <Route path="compare" element={<ComparePage />} />

        <Route path="bag" element={<BagPage />} />

        <Route path="checkout" element={<PlaceholderPage title="Checkout." />} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
