import { Suspense, useEffect, useLayoutEffect } from 'react'

import { Outlet, useLocation } from 'react-router'

import Header from '@/components/layout/Header/Header'
import Footer from '@/components/layout/Footer/Footer'

import PageLoader from '@/components/ui/PageLoader/PageLoader'
import { setInitialLoaderVisible } from '@/components/ui/PageLoader/loader'

import useCatalogueQuery from '@/hooks/useCatalogueQuery'
import { storefrontApi } from '@/services/storefront'

import styles from './AppLayout.module.css'

async function loadSettings(signal: AbortSignal) {
  return storefrontApi.getSettings(signal)
}

function updateMeta(attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)

  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }

  element.content = content
}

export default function AppLayout() {
  const { pathname } = useLocation()

  const settingsQuery = useCatalogueQuery('storefront:settings', loadSettings)

  const settings = settingsQuery.data

  const brandName = settings?.brandName ?? 'AETHER Audio'

  const brandTagline = settings?.brandTagline ?? 'Sound, without limits.'

  const footerText = settings?.footerText ?? 'Fictional brand · Interactive concept project'

  useEffect(() => {
    if (!settings) return

    document.title = settings.seoTitle

    updateMeta('name', 'description', settings.seoDescription)

    updateMeta('property', 'og:title', settings.seoTitle)

    updateMeta('property', 'og:description', settings.seoDescription)

    updateMeta('property', 'og:site_name', settings.brandName)

    updateMeta('name', 'twitter:title', settings.seoTitle)

    updateMeta('name', 'twitter:description', settings.seoDescription)
  }, [settings])

  useLayoutEffect(() => {
    if (pathname !== '/') {
      setInitialLoaderVisible(false)
    }
  }, [pathname])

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

      <Header brandName={brandName} />

      <main id="main-content" className={styles.main} tabIndex={-1}>
        <Suspense
          fallback={<PageLoader fullscreen={pathname === '/'} label="Loading experience" />}
        >
          <Outlet />
        </Suspense>
      </main>

      <Footer brandName={brandName} brandTagline={brandTagline} footerText={footerText} />
    </div>
  )
}
