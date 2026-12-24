import { useLocation } from 'react-router'

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'

import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'

import { getNavigationItem } from '@/config/navigation'

export function AdminHeader() {
  const { pathname } = useLocation()
  const current = getNavigationItem(pathname)

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b bg-background/95 px-4 backdrop-blur md:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <SidebarTrigger className="-ml-1" />

        <Separator orientation="vertical" className="data-[orientation=vertical]:h-5" />

        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem className="hidden sm:block">
              {current?.group.title ?? 'Workspace'}
            </BreadcrumbItem>

            <BreadcrumbSeparator className="hidden sm:block" />

            <BreadcrumbItem>
              <BreadcrumbPage>{current?.item.title ?? 'Page not found'}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span className="size-2 rounded-full bg-amber-500" />

        <span className="hidden text-xs text-muted-foreground sm:inline">Development</span>
      </div>
    </header>
  )
}
