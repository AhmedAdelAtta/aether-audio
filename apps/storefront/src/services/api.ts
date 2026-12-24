const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1').replace(/\/+$/, '')

export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)

    this.name = 'ApiError'
    this.status = status
  }
}

export async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`

  const headers = new Headers(options.headers)

  headers.set('Accept', 'application/json')

  if (typeof options.body === 'string') {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    credentials: 'omit',
  })

  if (!response.ok) {
    const error = await response.json().catch(() => null)

    const message = Array.isArray(error?.message)
      ? error.message.join(', ')
      : typeof error?.message === 'string'
        ? error.message
        : 'Unable to complete the request.'

    throw new ApiError(message, response.status)
  }

  return response.json() as Promise<T>
}

export function resolveAssetUrl(url: string | null | undefined): string {
  if (!url) return ''

  return new URL(url, `${API_URL}/`).href
}
