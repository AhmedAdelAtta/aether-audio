import { useQuery } from '@tanstack/react-query'

import type { ApiHealth } from '@aether/shared'

import { apiRequest } from '@/services/api'

export function useApiHealth() {
  return useQuery({
    queryKey: ['api-health'],

    queryFn: ({ signal }) =>
      apiRequest<ApiHealth>('/health', {
        signal,
      }),

    refetchInterval: 30_000,
    staleTime: 15_000,
    retry: false,
    refetchOnReconnect: true,
  })
}
