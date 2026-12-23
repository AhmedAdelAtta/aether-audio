export type ApiHealthStatus = 'ok' | 'degraded' | 'error'

export type DependencyHealthStatus = 'up' | 'down'

export interface DatabaseHealth {
  status: DependencyHealthStatus
  responseTimeMs: number | null
}

export interface ApiHealth {
  status: ApiHealthStatus
  service: string
  version: string
  timestamp: string
  uptime: number

  dependencies: {
    database: DatabaseHealth
  }
}

export interface ApiLiveness {
  status: 'ok'
  timestamp: string
  uptime: number
}

export interface ApiReadiness {
  status: 'ok' | 'error'
  timestamp: string

  dependencies: {
    database: DatabaseHealth
  }
}
