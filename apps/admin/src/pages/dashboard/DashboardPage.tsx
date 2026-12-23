import {
  DollarSign,
  ShoppingBag,
  Headphones,
  Users,
  Server,
  Activity,
  ChartNoAxesCombined,
  RefreshCw,
} from 'lucide-react'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/shared/PageHeader'
import { useApiHealth } from '@/features/health/useApiHealth'

const metrics = [
  {
    title: 'Total revenue',
    icon: DollarSign,
    description: 'Revenue from completed orders',
  },
  {
    title: 'Total orders',
    icon: ShoppingBag,
    description: 'Orders across all channels',
  },
  {
    title: 'Products',
    icon: Headphones,
    description: 'Products in your catalogue',
  },
  {
    title: 'Customers',
    icon: Users,
    description: 'Registered store customers',
  },
]

export function DashboardPage() {
  const health = useApiHealth()

  const isOnline = !health.isError && health.data?.status === 'ok'

  const status = health.isPending ? 'Checking' : isOnline ? 'Operational' : 'Unavailable'

  return (
    <div className="space-y-6">
      <PageHeader
        title="Overview"
        description="Monitor and manage your AETHER store."
        actions={
          <Button
            variant="outline"
            disabled={health.isFetching}
            onClick={() => void health.refetch()}
          >
            <RefreshCw className={health.isFetching ? 'size-4 animate-spin' : 'size-4'} />
            Refresh
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <Card key={metric.title}>
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
              <CardTitle className="text-sm font-medium">{metric.title}</CardTitle>

              <metric.icon className="size-4 text-muted-foreground" />
            </CardHeader>

            <CardContent>
              <div className="font-display text-3xl font-semibold">—</div>

              <p className="mt-2 text-xs text-muted-foreground">{metric.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Sales overview</CardTitle>
            <CardDescription>Revenue and store performance over time.</CardDescription>
          </CardHeader>

          <CardContent>
            <div className="flex min-h-64 flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center">
              <ChartNoAxesCombined className="mb-4 size-10 text-muted-foreground/50" />

              <h3 className="text-sm font-medium">No sales data available</h3>

              <p className="mt-2 max-w-xs text-sm text-muted-foreground">
                Sales analytics will appear here once order management is connected.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System status</CardTitle>
            <CardDescription>Platform availability and services.</CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Server className="size-5 text-muted-foreground" />

                <div>
                  <p className="text-sm font-medium">Backend API</p>

                  <p className="text-xs text-muted-foreground">NestJS REST API</p>
                </div>
              </div>

              <Badge
                variant="outline"
                className={
                  health.isPending
                    ? 'border-amber-200 bg-amber-50 text-amber-700'
                    : isOnline
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-red-200 bg-red-50 text-red-700'
                }
              >
                {status}
              </Badge>
            </div>

            <div className="space-y-3 border-t pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">API version</span>

                <span>{isOnline ? health.data?.version : '—'}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-muted-foreground">Last checked</span>

                <span>
                  {health.dataUpdatedAt ? new Date(health.dataUpdatedAt).toLocaleTimeString() : '—'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-lg bg-muted p-3 text-xs text-muted-foreground">
              <Activity className="size-4 shrink-0" />
              Automatically checks every 30 seconds.
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent orders</CardTitle>
          <CardDescription>Latest customer orders and fulfillment activity.</CardDescription>
        </CardHeader>

        <CardContent>
          <div className="flex min-h-48 flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center">
            <ShoppingBag className="mb-4 size-9 text-muted-foreground/50" />

            <h3 className="text-sm font-medium">Order data not available</h3>

            <p className="mt-2 text-sm text-muted-foreground">
              Customer orders will appear here when commerce management is connected.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
