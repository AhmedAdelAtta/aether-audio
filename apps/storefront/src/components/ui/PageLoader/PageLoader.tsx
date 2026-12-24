import { useLayoutEffect } from 'react'

import Wordmark from '@/components/ui/Wordmark/Wordmark'

import { setInitialLoaderVisible } from './loader'

import styles from './PageLoader.module.css'

interface PageLoaderProps {
  fullscreen?: boolean
  label?: string
}

export default function PageLoader({
  fullscreen = false,
  label = 'Loading experience',
}: PageLoaderProps) {
  useLayoutEffect(() => {
    if (fullscreen) {
      setInitialLoaderVisible(true)
    }
  }, [fullscreen])

  if (fullscreen) {
    return null
  }

  return (
    <div
      className={`${styles.loader} ${styles.inline}`}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className={styles.content}>
        <div className={styles.brand} aria-hidden="true">
          <Wordmark />
        </div>

        <div className={styles.track} aria-hidden="true">
          <span className={styles.progress} />
        </div>

        <span className={styles.label}>{label}</span>
      </div>
    </div>
  )
}
