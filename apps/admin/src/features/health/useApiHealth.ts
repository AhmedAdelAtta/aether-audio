import { useQuery } from '@tanstack/react-query'

import type { ApiHealth } from '@aether/shared'

import { apiRequest } from '@/services/api'

export function useApiHealth() {
  return useQuery({
    queryKey: ['api-health'],
    queryFn: () => apiRequest<ApiHealth>('/health'),
    refetchInterval: 30_000,
    retry: false,
    staleTime: 15_000,
  })
}
