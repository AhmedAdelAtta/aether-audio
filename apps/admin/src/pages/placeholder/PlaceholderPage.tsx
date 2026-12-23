import { useLocation } from 'react-router'
import { Construction } from 'lucide-react'

import { getNavigationItem } from '@/config/navigation'
import { PageHeader } from '@/components/shared/PageHeader'

import { Card, CardContent } from '@/components/ui/card'

import { Badge } from '@/components/ui/badge'

export function PlaceholderPage() {
  const { pathname } = useLocation()
  const current = getNavigationItem(pathname)

  const Icon = current?.item.icon ?? Construction

  return (
    <div>
      <PageHeader title={current?.item.title ?? 'Module'} description={current?.item.description} />

      <Card>
        <CardContent className="flex min-h-96 flex-col items-center justify-center p-8 text-center">
          <div className="mb-6 flex size-20 items-center justify-center rounded-2xl bg-muted">
            <Icon className="size-9 text-muted-foreground" />
          </div>

          <Badge variant="secondary" className="mb-4">
            Planned module
          </Badge>

          <h2 className="font-display text-xl font-semibold">{current?.item.title ?? 'Module'}</h2>

          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
            This management module will be implemented in an upcoming development stage.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
