import { Link, useParams } from 'react-router'

import { getProductBySlug } from '@/data/products'
import { formatPrice } from '@/lib/format'
import { useBagStore } from '@/stores/useBagStore'

import NotFoundPage from './NotFoundPage'

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>()
  const product = slug ? getProductBySlug(slug) : undefined

  const addItem = useBagStore((state) => state.addItem)

  if (!product) {
    return <NotFoundPage />
  }

  function handleAddToBag() {
    if (!product) return

    addItem({
      productId: product.id,
      finishId: product.defaultFinish,
      materialId: product.defaultMaterial,
    })
  }

  return (
    <section className="container shell-page">
      <h1>{product.name}</h1>
      <p>{product.description}</p>
      <p>{formatPrice(product.price)}</p>

      <button type="button" onClick={handleAddToBag}>
        Add to bag
      </button>

      {product.configurable && (
        <p>
          <Link to="/studio">Customize your product</Link>
        </p>
      )}
    </section>
  )
}
