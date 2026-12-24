import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

import type { AdminSession, AdminLoginRequest, AdminLogoutResponse } from '@aether/shared'

import { apiRequest, ApiError } from '@/services/api'

const SESSION_KEY = ['auth', 'session'] as const

export function useAuth() {
  const queryClient = useQueryClient()

  const session = useQuery({
    queryKey: SESSION_KEY,

    queryFn: async ({ signal }) => {
      try {
        return await apiRequest<AdminSession>('/admin/auth/session', { signal })
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          return null
        }

        throw error
      }
    },

    retry: false,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
    refetchInterval: 60_000,
  })

  const login = useMutation({
    mutationFn: (credentials: AdminLoginRequest) =>
      apiRequest<AdminSession>('/admin/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      }),

    onSuccess: async (data) => {
      await queryClient.cancelQueries({
        queryKey: SESSION_KEY,
      })

      queryClient.setQueryData(SESSION_KEY, data)
    },
  })

  const logout = useMutation({
    mutationFn: async () => {
      const currentSession = queryClient.getQueryData<AdminSession>(SESSION_KEY)

      if (!currentSession) {
        return { success: true }
      }

      try {
        return await apiRequest<AdminLogoutResponse>('/admin/auth/logout', {
          method: 'POST',
          headers: {
            'X-CSRF-Token': currentSession.csrfToken,
          },
        })
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          return { success: true }
        }

        throw error
      }
    },

    onSuccess: async () => {
      await queryClient.cancelQueries()

      queryClient.setQueryData(SESSION_KEY, null)

      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== 'auth',
      })
    },
  })

  return {
    session: session.data ?? null,
    administrator: session.data?.administrator ?? null,
    isAuthenticated: Boolean(session.data),
    isLoading: session.isPending,
    isError: session.isError,
    refetch: session.refetch,
    login,
    logout,
  }
}
