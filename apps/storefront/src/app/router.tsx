import { Route, Routes } from 'react-router'

import AppLayout from '@/components/layout/AppLayout/AppLayout'
import BagPage from '@/pages/BagPage/BagPage'
import CollectionPage from '@/pages/CollectionPage/CollectionPage'
import HomePage from '@/pages/HomePage'
import NotFoundPage from '@/pages/NotFoundPage'
import ProductPage from '@/pages/ProductPage/ProductPage'
import { lazy, Suspense } from 'react'

const StudioPage = lazy(() => import('@/pages/StudioPage/StudioPage'))
const ComparePage = lazy(() => import('@/pages/ComparePage/ComparePage'))
const TechnologyPage = lazy(() => import('@/pages/TechnologyPage/TechnologyPage'))
import CheckoutPage from '@/pages/CheckoutPage/CheckoutPage'

import OrderConfirmationPage from '@/pages/OrderConfirmationPage/OrderConfirmationPage'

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

        <Route path="technology" element={<TechnologyPage />} />

        <Route path="compare" element={<ComparePage />} />

        <Route path="bag" element={<BagPage />} />

        <Route path="checkout" element={<CheckoutPage />} />

        <Route path="order-confirmation/:reference" element={<OrderConfirmationPage />} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
