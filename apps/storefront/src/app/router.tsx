import { lazy } from 'react'
import { Route, Routes } from 'react-router'

import AppLayout from '@/components/layout/AppLayout/AppLayout'

const HomePage = lazy(() => import('@/pages/HomePage'))

const CollectionPage = lazy(() => import('@/pages/CollectionPage/CollectionPage'))

const ProductPage = lazy(() => import('@/pages/ProductPage/ProductPage'))

const StudioPage = lazy(() => import('@/pages/StudioPage/StudioPage'))

const TechnologyPage = lazy(() => import('@/pages/TechnologyPage/TechnologyPage'))

const ComparePage = lazy(() => import('@/pages/ComparePage/ComparePage'))

const BagPage = lazy(() => import('@/pages/BagPage/BagPage'))

const CheckoutPage = lazy(() => import('@/pages/CheckoutPage/CheckoutPage'))

const OrderConfirmationPage = lazy(
  () => import('@/pages/OrderConfirmationPage/OrderConfirmationPage'),
)

const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />

        <Route path="collection" element={<CollectionPage />} />

        <Route path="product/:slug" element={<ProductPage />} />

        <Route path="studio" element={<StudioPage />} />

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
