import { useState } from 'react'
import type { FormEvent } from 'react'

import { Navigate } from 'react-router'

import { AudioLines, ArrowRight, Eye, EyeOff, LoaderCircle } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import { useAuth } from '@/features/auth/hooks/useAuth'
import { ApiError } from '@/services/api'

export function LoginPage() {
  const { isAuthenticated, isLoading, login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    login.mutate({
      email: email.trim(),
      password,
    })
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#111111]">
        <LoaderCircle className="size-6 animate-spin text-[#c5f547]" />
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  const errorMessage = login.isError
    ? login.error instanceof ApiError && login.error.status === 401
      ? 'Invalid username or password.'
      : login.error instanceof ApiError && login.error.status === 429
        ? 'Too many attempts. Please try again later.'
        : 'Unable to sign in. Please try again.'
    : null

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#111111] px-6 py-12 text-white">
      <div className="w-full max-w-sm">
        <div className="mb-10 flex flex-col items-center">
          <AudioLines className="mb-4 size-12 text-[#c5f547]" />

          <h1 className="text-3xl font-semibold tracking-[0.35em]">AETHER</h1>

          <p className="mt-3 text-[10px] tracking-[0.25em] text-neutral-500">MANAGEMENT CONSOLE</p>
        </div>

        <div className="rounded-xl border border-neutral-800 bg-[#1a1a1a] p-7">
          <h2 className="text-2xl font-semibold">Sign in</h2>

          <p className="mt-2 text-sm text-neutral-400">Access your AETHER management dashboard.</p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Username or email</Label>

              <Input
                id="email"
                type="text"
                autoComplete="username"
                placeholder="admin"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                disabled={login.isPending}
                className="h-11 border-neutral-700 bg-[#141414] text-white placeholder:text-neutral-600"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>

              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  disabled={login.isPending}
                  className="h-11 border-neutral-700 bg-[#141414] pr-12 text-white"
                />

                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute inset-y-0 right-3 flex items-center text-neutral-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="rounded-md border border-red-900/50 bg-red-950/30 p-3 text-sm text-red-400"
              >
                {errorMessage}
              </div>
            )}

            <Button
              type="submit"
              disabled={login.isPending}
              className="h-11 w-full bg-[#c5f547] font-semibold text-[#111111] hover:bg-[#b5e537]"
            >
              {login.isPending ? (
                <>
                  <LoaderCircle className="size-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight className="size-4" />
                </>
              )}
            </Button>
          </form>
        </div>

        <p className="mt-8 text-center text-xs text-neutral-600">AETHER Audio · Administration</p>
      </div>
    </main>
  )
}
