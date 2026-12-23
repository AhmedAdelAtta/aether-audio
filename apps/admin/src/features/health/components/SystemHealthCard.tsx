import { Activity, Clock3, Database, RefreshCw, Server } from 'lucide-react'

import { Button } from '@/components/ui/button'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

import { Separator } from '@/components/ui/separator'

import { useApiHealth } from '../useApiHealth'

type IndicatorStatus = 'healthy' | 'warning' | 'error' | 'unknown'

const statusClasses: Record<IndicatorStatus, string> = {
  healthy: 'bg-emerald-500',
  warning: 'bg-amber-500',
  error: 'bg-red-500',
  unknown: 'bg-muted-foreground',
}

const textClasses: Record<IndicatorStatus, string> = {
  healthy: 'text-emerald-600 dark:text-emerald-400',

  warning: 'text-amber-600 dark:text-amber-400',

  error: 'text-red-600 dark:text-red-400',

  unknown: 'text-muted-foreground',
}

interface StatusIndicatorProps {
  status: IndicatorStatus
  label: string
}

function StatusIndicator({ status, label }: StatusIndicatorProps) {
  return (
    <div className={`flex items-center gap-2 text-xs font-medium ${textClasses[status]}`}>
      <span className={`size-2 shrink-0 rounded-full ${statusClasses[status]}`} />

      {label}
    </div>
  )
}

function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400)

  const hours = Math.floor((seconds % 86400) / 3600)

  const minutes = Math.floor((seconds % 3600) / 60)

  const remainingSeconds = seconds % 60

  return [
    days > 0 ? `${days}d` : '',
    hours > 0 ? `${hours}h` : '',
    minutes > 0 ? `${minutes}m` : '',
    `${remainingSeconds}s`,
  ]
    .filter(Boolean)
    .join(' ')
}

export function SystemHealthCard() {
  const health = useApiHealth()

  const isChecking = health.isPending

  const isApiOnline = !health.isError && Boolean(health.data)

  const database = isApiOnline ? health.data?.dependencies.database : undefined

  const isDatabaseOnline = database?.status === 'up'

  const apiStatus: IndicatorStatus = isChecking ? 'unknown' : isApiOnline ? 'healthy' : 'error'

  const databaseStatus: IndicatorStatus = !database
    ? 'unknown'
    : isDatabaseOnline
      ? 'healthy'
      : 'error'

  const systemStatus: IndicatorStatus = isChecking
    ? 'unknown'
    : !isApiOnline
      ? 'error'
      : health.data?.status === 'ok'
        ? 'healthy'
        : health.data?.status === 'error'
          ? 'error'
          : 'warning'

  const systemLabel = isChecking
    ? 'Checking'
    : !isApiOnline
      ? 'Unavailable'
      : health.data?.status === 'ok'
        ? 'Operational'
        : health.data?.status === 'error'
          ? 'Unavailable'
          : 'Degraded'

  const lastChecked = Math.max(health.dataUpdatedAt, health.errorUpdatedAt)

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2">
              <Activity className="size-4" />
              System health
            </CardTitle>

            <CardDescription>Infrastructure and service availability</CardDescription>
          </div>

          <Button
            variant="ghost"
            size="icon"
            disabled={health.isFetching}
            aria-label="Refresh system health"
            onClick={() => void health.refetch()}
          >
            <RefreshCw className={`size-4 ${health.isFetching ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Server className="size-5 shrink-0 text-muted-foreground" />

            <div>
              <p className="text-sm font-medium">REST API</p>

              <p className="text-xs text-muted-foreground">
                {isApiOnline
                  ? `Version ${health.data?.version}`
                  : isChecking
                    ? 'Checking connection'
                    : 'Connection unavailable'}
              </p>
            </div>
          </div>

          <StatusIndicator
            status={apiStatus}
            label={isChecking ? 'Checking' : isApiOnline ? 'Operational' : 'Offline'}
          />
        </div>

        <Separator />

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Database className="size-5 shrink-0 text-muted-foreground" />

            <div>
              <p className="text-sm font-medium">PostgreSQL</p>

              <p className="text-xs text-muted-foreground">
                {isDatabaseOnline
                  ? `Response time: ${database.responseTimeMs ?? '—'} ms`
                  : database
                    ? 'Connection unavailable'
                    : 'Status unknown'}
              </p>
            </div>
          </div>

          <StatusIndicator
            status={databaseStatus}
            label={!database ? 'Unknown' : isDatabaseOnline ? 'Connected' : 'Disconnected'}
          />
        </div>

        <Separator />

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">System status</p>

            <p className={`text-sm font-medium ${textClasses[systemStatus]}`}>{systemLabel}</p>
          </div>

          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">API uptime</p>

            <p className="text-sm font-medium">
              {isApiOnline && health.data ? formatUptime(health.data.uptime) : '—'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-md bg-muted/50 p-3">
          <Clock3 className="size-4 shrink-0 text-muted-foreground" />

          <div className="space-y-0.5">
            <p className="text-xs text-muted-foreground">
              Last checked: {lastChecked ? new Date(lastChecked).toLocaleTimeString() : '—'}
            </p>

            <p className="text-xs text-muted-foreground">
              Automatically refreshed every 30 seconds
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
