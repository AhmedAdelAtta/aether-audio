export type ApiHealthStatus = 'ok' | 'degraded' | 'error'

export interface ApiHealth {
  status: ApiHealthStatus
  service: string
  version: string
  timestamp: string
  uptime: number
}
