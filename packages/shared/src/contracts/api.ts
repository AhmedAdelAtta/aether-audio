export interface ApiErrorResponse {
  statusCode: number
  message: string | string[]
  error?: string
  timestamp?: string
  path?: string
}

export interface PaginationQuery {
  page?: number
  limit?: number
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: PaginationMeta
}

export interface ApiSuccessResponse {
  success: boolean
  message?: string
}
