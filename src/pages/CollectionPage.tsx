import { Link } from 'react-router'

import { products } from '@/data/products'
import { formatPrice } from '@/lib/format'

export default function CollectionPage() {
  return (
    <section className="container shell-page">
      <h1>The collection.</h1>

      <ul>
        {products.map((product) => (
          <li key={product.id}>
            <Link to={`/product/${product.slug}`}>
              {product.name} — {formatPrice(product.price)}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
