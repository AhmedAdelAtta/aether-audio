import { ShoppingBag } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router'

import { getBagItemCount } from '@/lib/pricing'
import { useBagStore } from '@/stores/useBagStore'

import styles from './AppLayout.module.css'

const navigation = [
  { label: 'Collection', path: '/collection' },
  { label: 'Studio', path: '/studio' },
  { label: 'Technology', path: '/technology' },
  { label: 'Compare', path: '/compare' },
]

export default function AppLayout() {
  const itemCount = useBagStore((state) => getBagItemCount(state.items))

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <div className={`container ${styles.headerInner}`}>
          <Link to="/" className={styles.wordmark} aria-label="AETHER home">
            AETHER
          </Link>

          <nav className={styles.navigation} aria-label="Main navigation">
            {navigation.map((item) => (
              <NavLink key={item.path} to={item.path} className={styles.navLink}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <Link to="/bag" className={styles.bag} aria-label={`Shopping bag, ${itemCount} items`}>
            <ShoppingBag size={20} aria-hidden="true" />
            <span>{itemCount}</span>
          </Link>
        </div>
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>

      <footer className={styles.footer}>
        <div className={`container ${styles.footerInner}`}>
          <span className={styles.wordmark}>AETHER</span>
          <p>Sound, without limits.</p>
        </div>
      </footer>
    </div>
  )
}
