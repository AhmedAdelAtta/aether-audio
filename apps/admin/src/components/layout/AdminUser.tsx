import { LogOut, ChevronsUpDown } from 'lucide-react'
import { toast } from 'sonner'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

import { SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar'

import { useAuth } from '@/features/auth/hooks/useAuth'

export function AdminUser() {
  const { administrator, logout } = useAuth()

  if (!administrator) {
    return null
  }

  const fullName = `${administrator.firstName} ${administrator.lastName}`

  const initials =
    `${administrator.firstName.charAt(0)}${administrator.lastName.charAt(0)}`.toUpperCase()

  const role = administrator.role
    .toLowerCase()
    .replaceAll('_', ' ')
    .replace(/^./, (character) => character.toUpperCase())

  function handleLogout() {
    logout.mutate(undefined, {
      onError: () => {
        toast.error('Unable to sign out. Please try again.')
      },
    })
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton size="lg" className="data-[state=open]:bg-sidebar-accent">
              <Avatar className="size-8 rounded-lg">
                <AvatarFallback className="rounded-lg bg-[#303923] text-[#c5f547]">
                  {initials}
                </AvatarFallback>
              </Avatar>

              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{fullName}</span>

                <span className="truncate text-xs text-muted-foreground">{role}</span>
              </div>

              <ChevronsUpDown className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>

          <DropdownMenuContent className="min-w-56" side="top" align="end">
            <DropdownMenuLabel>
              <div className="flex flex-col gap-1">
                <span>{fullName}</span>

                <span className="text-xs font-normal text-muted-foreground">
                  {administrator.email}
                </span>
              </div>
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            <DropdownMenuItem disabled={logout.isPending} onSelect={handleLogout}>
              <LogOut className="size-4" />

              {logout.isPending ? 'Signing out...' : 'Sign out'}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
