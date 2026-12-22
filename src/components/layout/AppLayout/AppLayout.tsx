import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'

import Header from '@/components/layout/Header/Header'
import Footer from '@/components/layout/Footer/Footer'

import styles from './AppLayout.module.css'

export default function AppLayout() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant',
    })
  }, [pathname])

  return (
    <div className={styles.layout}>
      <a href="#main-content" className={styles.skipLink}>
        Skip to main content
      </a>

      <Header />

      <main id="main-content" className={styles.main} tabIndex={-1}>
        <Outlet />
      </main>

      <Footer />
    </div>
  )
}
