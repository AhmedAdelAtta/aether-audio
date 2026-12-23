import { ChartNoAxesCombined, DollarSign, Headphones, ShoppingBag, Users } from 'lucide-react'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

import { PageHeader } from '@/components/shared/PageHeader'

import { SystemHealthCard } from '@/features/health/components/SystemHealthCard'

const metrics = [
  {
    title: 'Total revenue',
    value: '—',
    description: 'Revenue from completed orders',
    icon: DollarSign,
  },
  {
    title: 'Total orders',
    value: '—',
    description: 'Orders across all statuses',
    icon: ShoppingBag,
  },
  {
    title: 'Products',
    value: '—',
    description: 'Products in the catalogue',
    icon: Headphones,
  },
  {
    title: 'Customers',
    value: '—',
    description: 'Registered customers',
    icon: Users,
  },
]

export function DashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Overview"
        description="Monitor your AETHER storefront, catalogue and business performance."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon

          return (
            <Card key={metric.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{metric.title}</CardTitle>

                <Icon className="size-4 text-muted-foreground" />
              </CardHeader>

              <CardContent>
                <div className="font-display text-3xl font-semibold tracking-tight">
                  {metric.value}
                </div>

                <p className="mt-1 text-xs text-muted-foreground">{metric.description}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Sales overview</CardTitle>

            <CardDescription>Revenue and order performance over time</CardDescription>
          </CardHeader>

          <CardContent>
            <div className="flex min-h-72 flex-col items-center justify-center gap-3 rounded-lg border border-dashed p-6 text-center">
              <ChartNoAxesCombined className="size-9 text-muted-foreground" />

              <div>
                <p className="text-sm font-medium">No sales data yet</p>

                <p className="mt-1 text-xs text-muted-foreground">
                  Sales analytics will appear once order management is connected.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <SystemHealthCard />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent orders</CardTitle>

          <CardDescription>Latest orders from your storefront</CardDescription>
        </CardHeader>

        <CardContent>
          <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-lg border border-dashed p-6 text-center">
            <ShoppingBag className="size-8 text-muted-foreground" />

            <div>
              <p className="text-sm font-medium">No orders to display</p>

              <p className="mt-1 text-xs text-muted-foreground">
                Orders will appear here once the commerce module is connected.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
