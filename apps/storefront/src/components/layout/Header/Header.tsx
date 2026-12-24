import { useId, useRef, useState } from 'react'
import { Menu, ShoppingBag, X } from 'lucide-react'
import { Link, NavLink, useLocation } from 'react-router'

import Wordmark from '@/components/ui/Wordmark/Wordmark'
import { navigation } from '@/data/navigation'
import { getBagItemCount } from '@/lib/pricing'
import { useBagStore } from '@/stores/useBagStore'

import styles from './Header.module.css'

interface HeaderProps {
  brandName: string
}

export default function Header({ brandName }: HeaderProps) {
  const location = useLocation()

  const menuId = useId()

  const menuButton = useRef<HTMLButtonElement>(null)

  const [openForLocation, setOpenForLocation] = useState<string | null>(null)

  const menuOpen = openForLocation === location.key

  const itemCount = useBagStore((state) => getBagItemCount(state.items))

  function closeMenu() {
    setOpenForLocation(null)
  }

  function toggleMenu() {
    setOpenForLocation(menuOpen ? null : location.key)
  }

  return (
    <header
      className={styles.header}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && menuOpen) {
          closeMenu()
          menuButton.current?.focus()
        }
      }}
    >
      <div className={`container ${styles.inner}`}>
        <Link to="/" className={styles.logo} aria-label={`${brandName} home`} onClick={closeMenu}>
          <Wordmark />
        </Link>

        <nav className={styles.desktopNav} aria-label="Main navigation">
          {navigation.map((item) => (
            <NavLink key={item.path} to={item.path} className={styles.navLink}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.actions}>
          <NavLink
            to="/bag"
            className={styles.bag}
            aria-label={`Shopping bag, ${itemCount} items`}
            onClick={closeMenu}
          >
            <ShoppingBag size={21} strokeWidth={1.6} aria-hidden="true" />

            <span className={styles.bagCount}>{itemCount}</span>
          </NavLink>

          <button
            ref={menuButton}
            type="button"
            className={styles.menuToggle}
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
            onClick={toggleMenu}
          >
            {menuOpen ? <X size={25} strokeWidth={1.5} /> : <Menu size={25} strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      <nav
        id={menuId}
        className={styles.mobileNav}
        aria-label="Mobile navigation"
        hidden={!menuOpen}
      >
        <div className={`container ${styles.mobileLinks}`}>
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={styles.mobileLink}
              onClick={closeMenu}
            >
              {item.label}
              <span aria-hidden="true">↗</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  )
}
