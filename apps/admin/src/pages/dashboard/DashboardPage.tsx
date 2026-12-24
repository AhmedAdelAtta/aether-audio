import {
  AlertCircle,
  ArrowUpRight,
  Box,
  CheckCircle2,
  Circle,
  Headphones,
  Image,
  Layers,
  LoaderCircle,
  Package,
  PanelsTopLeft,
  RefreshCw,
  Settings,
} from 'lucide-react'

import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'

import type { DashboardOverview } from '@aether/shared'

import { Button } from '@/components/ui/button'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

import { PageHeader } from '@/components/shared/PageHeader'
import { SystemHealthCard } from '@/features/health/components/SystemHealthCard'

import { useAuth } from '@/features/auth/hooks/useAuth'
import { apiRequest } from '@/services/api'

const numberFormatter = new Intl.NumberFormat('en-US')

function formatNumber(value: number) {
  return numberFormatter.format(value)
}

function formatDate(value: string | null) {
  if (!value) return 'Not configured'

  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

interface StatusRowProps {
  label: string
  value: number
  total: number
  color: string
}

function StatusRow({ label, value, total, color }: StatusRowProps) {
  const percentage = total > 0 ? Math.min(100, (value / total) * 100) : 0

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-sm">
        <div className="flex items-center gap-2">
          <span className={`size-2.5 shrink-0 rounded-full ${color}`} />

          <span>{label}</span>
        </div>

        <span className="font-medium tabular-nums">{formatNumber(value)}</span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

interface DetailRowProps {
  label: string
  value: string | number
}

function DetailRow({ label, value }: DetailRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 border-b py-3 text-sm last:border-b-0">
      <span className="text-muted-foreground">{label}</span>

      <span className="text-right font-medium tabular-nums">
        {typeof value === 'number' ? formatNumber(value) : value}
      </span>
    </div>
  )
}

interface ReadinessRowProps {
  label: string
  ready: boolean
  description: string
}

function ReadinessRow({ label, ready, description }: ReadinessRowProps) {
  const Icon = ready ? CheckCircle2 : Circle

  return (
    <div className="flex items-start gap-3 border-b py-3 last:border-b-0">
      <Icon
        className={`mt-0.5 size-4 shrink-0 ${
          ready ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted-foreground'
        }`}
      />

      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{label}</p>

        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
      </div>

      <span
        className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-medium ${
          ready
            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
            : 'bg-muted text-muted-foreground'
        }`}
      >
        {ready ? 'Ready' : 'Pending'}
      </span>
    </div>
  )
}

function DashboardMetrics({ data }: { data: DashboardOverview }) {
  const metrics = [
    {
      title: 'Total products',
      value: data.products.total,
      description: `${data.products.published} published · ${data.products.draft} drafts`,
      icon: Headphones,
    },
    {
      title: 'Product variants',
      value: data.variants.total,
      description: `${data.variants.active} active · ${data.variants.inactive} inactive`,
      icon: Layers,
    },
    {
      title: 'Available inventory',
      value: data.inventory.availableQuantity,
      description: `Across ${data.inventory.trackedVariants} tracked storefront variants`,
      icon: Package,
    },
    {
      title: 'Media assets',
      value: data.media.total,
      description: `${data.media.productImages} product · ${data.media.studioImages} Studio images`,
      icon: Image,
    },
  ]

  return (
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
              <div className="font-display text-3xl font-semibold tracking-tight tabular-nums">
                {formatNumber(metric.value)}
              </div>

              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {metric.description}
              </p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

function CatalogueStatus({ data }: { data: DashboardOverview }) {
  const statuses = [
    {
      label: 'Published',
      value: data.products.published,
      color: 'bg-emerald-500',
    },
    {
      label: 'Unpublished active',
      value: data.products.unpublished,
      color: 'bg-blue-500',
    },
    {
      label: 'Draft',
      value: data.products.draft,
      color: 'bg-amber-500',
    },
    {
      label: 'Archived',
      value: data.products.archived,
      color: 'bg-zinc-400',
    },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Catalogue status</CardTitle>

        <CardDescription>Publication status of all products</CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        {statuses.map((status) => (
          <StatusRow key={status.label} {...status} total={data.products.total} />
        ))}

        <div className="grid grid-cols-2 gap-3 border-t pt-4">
          <div className="rounded-lg bg-muted/50 p-3">
            <p className="text-xs text-muted-foreground">Featured products</p>

            <p className="mt-1 font-display text-xl font-semibold">{data.products.featured}</p>
          </div>

          <div className="rounded-lg bg-muted/50 p-3">
            <p className="text-xs text-muted-foreground">Configurable products</p>

            <p className="mt-1 font-display text-xl font-semibold">{data.products.configurable}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function InventoryHealth({ data }: { data: DashboardOverview }) {
  const inventory = data.inventory

  return (
    <Card>
      <CardHeader>
        <CardTitle>Inventory health</CardTitle>

        <CardDescription>Stock levels for published product configurations</CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        <StatusRow
          label="In stock"
          value={inventory.inStock}
          total={inventory.trackedVariants}
          color="bg-emerald-500"
        />

        <StatusRow
          label="Low stock"
          value={inventory.lowStock}
          total={inventory.trackedVariants}
          color="bg-amber-500"
        />

        <StatusRow
          label="Out of stock"
          value={inventory.outOfStock}
          total={inventory.trackedVariants}
          color="bg-red-500"
        />

        <div className="grid grid-cols-3 gap-2 border-t pt-4">
          {[
            {
              label: 'Physical',
              value: inventory.totalQuantity,
            },
            {
              label: 'Reserved',
              value: inventory.reservedQuantity,
            },
            {
              label: 'Available',
              value: inventory.availableQuantity,
            },
          ].map((item) => (
            <div key={item.label} className="rounded-lg bg-muted/50 p-3">
              <p className="text-xs text-muted-foreground">{item.label}</p>

              <p className="mt-1 font-display text-lg font-semibold tabular-nums">
                {formatNumber(item.value)}
              </p>
            </div>
          ))}
        </div>

        <div>
          <DetailRow label="Untracked variants" value={inventory.untrackedVariants} />

          <DetailRow label="Missing inventory records" value={inventory.missingInventory} />

          <DetailRow
            label="Tracked variants allowing backorders"
            value={inventory.backorderEnabled}
          />
        </div>

        {(inventory.lowStock > 0 || inventory.outOfStock > 0 || inventory.missingInventory > 0) && (
          <div className="flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-600" />

            <p className="text-xs leading-relaxed text-muted-foreground">
              Some storefront configurations require inventory attention.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function CatalogueDetails({ data }: { data: DashboardOverview }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Catalogue configuration</CardTitle>

        <CardDescription>Product classifications and available options</CardDescription>
      </CardHeader>

      <CardContent>
        <DetailRow
          label="Categories"
          value={`${data.catalogue.activeCategories} / ${data.catalogue.categories} active`}
        />

        <DetailRow
          label="Finishes"
          value={`${data.catalogue.activeFinishes} / ${data.catalogue.finishes} active`}
        />

        <DetailRow
          label="Materials"
          value={`${data.catalogue.activeMaterials} / ${data.catalogue.materials} active`}
        />

        <DetailRow label="Product variants" value={data.variants.total} />

        <DetailRow label="Active variants" value={data.variants.active} />

        <DetailRow label="Inactive variants" value={data.variants.inactive} />
      </CardContent>
    </Card>
  )
}

function MediaOverview({ data }: { data: DashboardOverview }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Media and 3D assets</CardTitle>

        <CardDescription>Registered product imagery and interactive models</CardDescription>
      </CardHeader>

      <CardContent>
        <DetailRow label="Product images" value={data.media.productImages} />

        <DetailRow label="Studio images" value={data.media.studioImages} />

        <DetailRow label="Videos" value={data.media.videos} />

        <DetailRow label="3D models" value={data.media.models} />

        <DetailRow label="Active models" value={data.media.activeModels} />

        <DetailRow label="Storefront-ready models" value={data.media.studioReadyModels} />
      </CardContent>
    </Card>
  )
}

function StorefrontReadiness({ data }: { data: DashboardOverview }) {
  const storefront = data.storefront

  return (
    <Card>
      <CardHeader>
        <CardTitle>Storefront readiness</CardTitle>

        <CardDescription>Homepage, branding and interactive experience</CardDescription>
      </CardHeader>

      <CardContent>
        <ReadinessRow
          label="Homepage configured"
          ready={storefront.homepageConfigured}
          description={
            storefront.homepageConfigured
              ? `Updated ${formatDate(storefront.homepageUpdatedAt)}`
              : 'Homepage configuration has not been initialized.'
          }
        />

        <ReadinessRow
          label="Flagship product"
          ready={storefront.flagshipPublished}
          description={
            storefront.flagshipPublished
              ? (storefront.flagshipName ?? 'Published product selected')
              : storefront.flagshipSelected
                ? `${storefront.flagshipName ?? 'Selected product'} is not published.`
                : 'No flagship product selected.'
          }
        />

        <ReadinessRow
          label="3D Studio configured"
          ready={storefront.studioReady}
          description={
            storefront.studioReady
              ? `${data.media.studioReadyModels} active storefront-ready model(s)`
              : 'No active storefront-ready model.'
          }
        />

        <ReadinessRow
          label="Storefront settings"
          ready={storefront.settingsConfigured}
          description={
            storefront.settingsConfigured
              ? `Updated ${formatDate(storefront.settingsUpdatedAt)}`
              : 'Storefront settings have not been initialized.'
          }
        />
      </CardContent>
    </Card>
  )
}

const quickActions = [
  {
    label: 'Manage products',
    description: 'Create and update catalogue products',
    path: '/products',
    permission: 'catalogue:read',
    icon: Headphones,
  },
  {
    label: 'Manage inventory',
    description: 'Update variants, stock and specifications',
    path: '/inventory',
    permission: 'inventory:read',
    icon: Package,
  },
  {
    label: 'Media library',
    description: 'Upload and organize product imagery',
    path: '/media',
    permission: 'media:read',
    icon: Image,
  },
  {
    label: 'Manage 3D assets',
    description: 'Upload and activate interactive models',
    path: '/3d-assets',
    permission: 'media:read',
    icon: Box,
  },
  {
    label: 'Edit homepage',
    description: 'Manage storefront content and imagery',
    path: '/homepage',
    permission: 'storefront:read',
    icon: PanelsTopLeft,
  },
  {
    label: 'Storefront settings',
    description: 'Manage branding and SEO metadata',
    path: '/settings',
    permission: 'settings:read',
    icon: Settings,
  },
] as const

function QuickActions() {
  const { session } = useAuth()

  const permissions = session?.administrator.permissions ?? []

  const actions = quickActions.filter((action) => permissions.includes(action.permission))

  if (actions.length === 0) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick actions</CardTitle>

        <CardDescription>Jump directly to your management tools</CardDescription>
      </CardHeader>

      <CardContent>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {actions.map((action) => {
            const Icon = action.icon

            return (
              <Link
                key={action.path}
                to={action.path}
                className="group flex items-center gap-3 rounded-lg border p-4 transition-colors hover:border-foreground/20 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <Icon className="size-5 text-muted-foreground" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{action.label}</p>

                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {action.description}
                  </p>
                </div>

                <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

export function DashboardPage() {
  const { session } = useAuth()

  const canRead = session?.administrator.permissions.includes('dashboard:read') ?? false

  const overviewQuery = useQuery({
    queryKey: ['admin', 'dashboard', 'overview'],

    queryFn: ({ signal }) => apiRequest<DashboardOverview>('/admin/dashboard/overview', { signal }),

    enabled: canRead,

    staleTime: 0,

    refetchOnMount: 'always',
  })

  const data = overviewQuery.data

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader
          title="Overview"
          description="Monitor your catalogue, inventory and storefront content."
        />

        {canRead && (
          <Button
            variant="outline"
            onClick={() => void overviewQuery.refetch()}
            disabled={overviewQuery.isFetching}
          >
            <RefreshCw className={`size-4 ${overviewQuery.isFetching ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        )}
      </div>

      {!canRead ? (
        <Card>
          <CardContent className="flex min-h-48 flex-col items-center justify-center gap-3 p-6 text-center">
            <AlertCircle className="size-8 text-muted-foreground" />

            <p className="text-sm font-medium">Dashboard access unavailable</p>

            <p className="text-xs text-muted-foreground">
              Your administrator account does not have permission to view these statistics.
            </p>
          </CardContent>
        </Card>
      ) : overviewQuery.isPending ? (
        <Card>
          <CardContent
            className="flex min-h-48 items-center justify-center gap-3 p-6"
            role="status"
          >
            <LoaderCircle className="size-5 animate-spin text-muted-foreground" />

            <p className="text-sm text-muted-foreground">Loading dashboard statistics...</p>
          </CardContent>
        </Card>
      ) : overviewQuery.isError && !data ? (
        <Card>
          <CardContent
            className="flex min-h-48 flex-col items-center justify-center gap-3 p-6 text-center"
            role="alert"
          >
            <AlertCircle className="size-8 text-destructive" />

            <p className="text-sm font-medium">Unable to load dashboard statistics</p>

            <p className="text-xs text-muted-foreground">
              {overviewQuery.error instanceof Error
                ? overviewQuery.error.message
                : 'An unexpected error occurred.'}
            </p>

            <Button variant="outline" onClick={() => void overviewQuery.refetch()}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : data ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              Last updated: {formatDate(data.generatedAt)}
            </p>

            {overviewQuery.isError && (
              <p className="text-xs text-amber-600" role="alert">
                Refresh failed. Showing last available data.
              </p>
            )}
          </div>

          <DashboardMetrics data={data} />

          <div className="grid items-start gap-4 xl:grid-cols-2">
            <CatalogueStatus data={data} />

            <InventoryHealth data={data} />
          </div>

          <div className="grid items-start gap-4 lg:grid-cols-2">
            <CatalogueDetails data={data} />

            <MediaOverview data={data} />
          </div>

          <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <StorefrontReadiness data={data} />

            <SystemHealthCard />
          </div>
        </>
      ) : null}

      <QuickActions />
    </div>
  )
}
