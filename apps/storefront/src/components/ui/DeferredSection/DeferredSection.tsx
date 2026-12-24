import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react'

interface DeferredSectionProps {
  children: ReactNode
  minHeight?: number
  rootMargin?: string
}

export default function DeferredSection({
  children,
  minHeight = 400,
  rootMargin = '600px 0px',
}: DeferredSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  const [visible, setVisible] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    const container = containerRef.current

    if (!container || visible) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      {
        rootMargin,
        threshold: 0,
      },
    )

    observer.observe(container)

    return () => observer.disconnect()
  }, [visible, rootMargin])

  const placeholder = <div style={{ minHeight }} aria-hidden="true" />

  return (
    <div ref={containerRef}>
      {visible ? <Suspense fallback={placeholder}>{children}</Suspense> : placeholder}
    </div>
  )
}
