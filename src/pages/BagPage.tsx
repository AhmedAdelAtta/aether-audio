import { Link } from 'react-router'

import { finishes, getProductById, materials } from '@/data/products'
import { formatPrice } from '@/lib/format'
import { getBagSubtotal, getLineTotal } from '@/lib/pricing'
import { useBagStore } from '@/stores/useBagStore'

export default function BagPage() {
  const items = useBagStore((state) => state.items)
  const removeItem = useBagStore((state) => state.removeItem)
  const setQuantity = useBagStore((state) => state.setQuantity)

  if (items.length === 0) {
    return (
      <section className="container shell-page">
        <h1>Your bag.</h1>
        <p>Your bag is currently empty.</p>
        <Link to="/collection">Explore the collection</Link>
      </section>
    )
  }

  return (
    <section className="container shell-page">
      <h1>Your bag.</h1>

      {items.map((item) => {
        const product = getProductById(item.productId)

        if (!product) return null

        return (
          <article key={item.id}>
            <h2>{product.name}</h2>

            <p>
              {finishes[item.finishId].name} / {materials[item.materialId].name}
            </p>

            <button
              type="button"
              aria-label={`Decrease quantity of ${product.name}`}
              onClick={() => setQuantity(item.id, item.quantity - 1)}
            >
              −
            </button>

            <span> {item.quantity} </span>

            <button
              type="button"
              aria-label={`Increase quantity of ${product.name}`}
              disabled={item.quantity >= 99}
              onClick={() => setQuantity(item.id, item.quantity + 1)}
            >
              +
            </button>

            <p>{formatPrice(getLineTotal(item))}</p>

            <button type="button" onClick={() => removeItem(item.id)}>
              Remove
            </button>
          </article>
        )
      })}

      <h2>Subtotal: {formatPrice(getBagSubtotal(items))}</h2>

      <Link to="/checkout">Proceed to checkout</Link>
    </section>
  )
}
