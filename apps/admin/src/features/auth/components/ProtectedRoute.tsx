import { Navigate, Outlet } from 'react-router'
import { LoaderCircle, ServerOff } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { useAuth } from '../hooks/useAuth'

export function ProtectedRoute() {
  const { isAuthenticated, isLoading, isError, refetch } = useAuth()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6">
        <ServerOff className="size-10 text-muted-foreground" />

        <h1 className="text-xl font-semibold">Unable to connect</h1>

        <p className="text-sm text-muted-foreground">The authentication service is unavailable.</p>

        <Button variant="outline" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}
