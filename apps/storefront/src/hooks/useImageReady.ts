import { useEffect, useState } from 'react'

interface ImageResult {
  src: string
  status: 'ready' | 'error'
}

export default function useImageReady(src: string) {
  const [result, setResult] = useState<ImageResult | null>(null)

  useEffect(() => {
    if (!src) return

    let cancelled = false
    let settled = false

    const image = new Image()

    function finish(status: ImageResult['status']) {
      if (cancelled || settled) return

      settled = true

      window.clearTimeout(timeout)

      setResult({ src, status })
    }

    async function handleLoad() {
      try {
        await image.decode()
      } catch {
        // The browser may still display a loaded image
        // even when explicit decoding is unsupported.
      }

      finish('ready')
    }

    const timeout = window.setTimeout(() => {
      finish('error')
    }, 10000)

    image.onload = () => {
      void handleLoad()
    }

    image.onerror = () => {
      finish('error')
    }

    image.fetchPriority = 'high'
    image.src = src

    if (image.complete && image.naturalWidth > 0) {
      void handleLoad()
    }

    return () => {
      cancelled = true

      window.clearTimeout(timeout)

      image.onload = null
      image.onerror = null
    }
  }, [src])

  const status = result?.src === src ? result.status : 'loading'

  return {
    isReady: status === 'ready',
    hasError: status === 'error',
    isLoading: Boolean(src) && status === 'loading',
  }
}
