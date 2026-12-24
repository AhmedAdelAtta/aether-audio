import { ArrowLeft, FileQuestion } from 'lucide-react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  return (
    <div className="flex min-h-[65vh] flex-col items-center justify-center p-6 text-center">
      <FileQuestion className="mb-6 size-16 text-muted-foreground/50" />

      <span className="font-display text-7xl font-bold tracking-tight">404</span>

      <h1 className="mt-4 font-display text-2xl font-semibold">Page not found</h1>

      <p className="mt-3 max-w-sm text-sm text-muted-foreground">
        The requested page does not exist or may have been moved.
      </p>

      <Button asChild className="mt-8">
        <Link to="/">
          <ArrowLeft className="size-4" />
          Back to overview
        </Link>
      </Button>
    </div>
  )
}
