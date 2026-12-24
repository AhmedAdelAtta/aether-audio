import { useEffect, useState } from 'react'

interface QueryResult<T> {
  key: string
  data: T | null
  error: string | null
}

export default function useCatalogueQuery<T>(
  key: string,
  loader: (signal: AbortSignal, key: string) => Promise<T>,
) {
  const [attempt, setAttempt] = useState(0)

  const [result, setResult] = useState<QueryResult<T> | null>(null)

  const requestKey = `${key}:${attempt}`

  useEffect(() => {
    const controller = new AbortController()

    loader(controller.signal, key)
      .then((data) => {
        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,
            data,
            error: null,
          })
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,
            data: null,
            error: error instanceof Error ? error.message : 'Unable to load catalogue data.',
          })
        }
      })

    return () => controller.abort()
  }, [key, requestKey, loader])

  const current = result?.key === requestKey ? result : null

  return {
    data: current?.data ?? null,
    error: current?.error ?? null,
    isLoading: current === null,
    retry: () => setAttempt((previous) => previous + 1),
  }
}
