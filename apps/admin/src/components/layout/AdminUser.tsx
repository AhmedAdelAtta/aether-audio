import { ShieldCheck } from 'lucide-react'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'

export function AdminUser() {
  return (
    <div className="flex items-center gap-3 overflow-hidden rounded-lg p-2">
      <Avatar className="size-8 shrink-0 rounded-lg">
        <AvatarFallback className="rounded-lg bg-white/10 text-white">
          <ShieldCheck className="size-4" />
        </AvatarFallback>
      </Avatar>

      <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
        <span className="truncate font-medium">Administrator</span>

        <span className="truncate text-xs text-sidebar-foreground/50">Development mode</span>
      </div>
    </div>
  )
}
