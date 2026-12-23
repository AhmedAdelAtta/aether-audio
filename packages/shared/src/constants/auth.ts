export const ADMINISTRATOR_ROLES = [
  'SUPER_ADMIN',
  'CATALOGUE_MANAGER',
  'ORDER_MANAGER',
  'VIEWER',
] as const

export const ADMIN_PERMISSIONS = [
  'dashboard:read',
  'catalogue:read',
  'catalogue:write',
  'inventory:read',
  'inventory:write',
  'media:read',
  'media:write',
  'orders:read',
  'orders:write',
  'customers:read',
  'storefront:read',
  'storefront:write',
  'administrators:read',
  'administrators:write',
  'settings:read',
  'settings:write',
] as const

export const ADMIN_SESSION_COOKIE = 'aether_admin_session'

export const ADMIN_CSRF_HEADER = 'x-csrf-token'

export const ADMIN_SESSION_DURATION_SECONDS = 8 * 60 * 60

export const MIN_ADMIN_PASSWORD_LENGTH = 12

export const MAX_ADMIN_PASSWORD_LENGTH = 128

export const MAX_ADMIN_EMAIL_LENGTH = 254
