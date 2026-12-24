import { Link } from 'react-router'

import type { CatalogueProductSummary } from '@aether/shared'

import Wordmark from '@/components/ui/Wordmark/Wordmark'

import { navigation } from '@/data/navigation'
import { catalogueApi } from '@/services/catalogue'

import useCatalogueQuery from '@/hooks/useCatalogueQuery'

import styles from './Footer.module.css'

interface FooterProps {
  brandName: string
  brandTagline: string
  footerText: string
}

async function loadFooterProducts(signal: AbortSignal) {
  const products: CatalogueProductSummary[] = []

  let page = 1

  while (true) {
    const response = await catalogueApi.getProducts(
      {
        page,
        limit: 100,
        sort: 'featured',
      },
      signal,
    )

    products.push(...response.data)

    if (!response.meta.hasNextPage) {
      break
    }

    page += 1
  }

  return products
}

export default function Footer({ brandName, brandTagline, footerText }: FooterProps) {
  const productsQuery = useCatalogueQuery('footer:products', loadFooterProducts)

  const products = productsQuery.data ?? []

  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.content}>
          <div className={styles.brand}>
            <Link to="/" aria-label={`${brandName} home`}>
              <Wordmark />
            </Link>

            {brandTagline && <p>{brandTagline}</p>}
          </div>

          <nav className={styles.linkGroup} aria-label={`Explore ${brandName}`}>
            <h2>Explore</h2>

            {navigation.map((item) => (
              <Link key={item.path} to={item.path}>
                {item.label}
              </Link>
            ))}
          </nav>

          <nav
            className={styles.linkGroup}
            aria-label={`${brandName} products`}
            aria-busy={productsQuery.isLoading}
          >
            <h2>Products</h2>

            {products.map((product) => (
              <Link key={product.id} to={`/product/${encodeURIComponent(product.slug)}`}>
                {product.name}
              </Link>
            ))}

            {!productsQuery.isLoading && (productsQuery.error || products.length === 0) && (
              <Link to="/collection">View collection</Link>
            )}

            <Link to="/bag">Shopping bag</Link>
          </nav>
        </div>

        <div className={styles.bottom}>
          <span>
            © {new Date().getFullYear()} {brandName}
          </span>

          {footerText && <span>{footerText}</span>}
        </div>
      </div>
    </footer>
  )
}
