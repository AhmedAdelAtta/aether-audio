import { Link } from 'react-router'

import Wordmark from '@/components/ui/Wordmark/Wordmark'
import { navigation } from '@/data/navigation'
import { products } from '@/data/products'

import styles from './Footer.module.css'

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.content}>
          <div className={styles.brand}>
            <Link to="/" aria-label="AETHER home">
              <Wordmark />
            </Link>

            <p>Sound, without limits.</p>
          </div>

          <nav className={styles.linkGroup} aria-label="Explore AETHER">
            <h2>Explore</h2>

            {navigation.map((item) => (
              <Link key={item.path} to={item.path}>
                {item.label}
              </Link>
            ))}
          </nav>

          <nav className={styles.linkGroup} aria-label="AETHER products">
            <h2>Products</h2>

            {products.map((product) => (
              <Link key={product.id} to={`/product/${product.slug}`}>
                {product.name}
              </Link>
            ))}

            <Link to="/bag">Shopping bag</Link>
          </nav>
        </div>

        <div className={styles.bottom}>
          <span>© {new Date().getFullYear()} AETHER Audio</span>

          <span>Fictional brand · Interactive concept project</span>
        </div>
      </div>
    </footer>
  )
}
