import type { ADMINISTRATOR_ROLES, ADMIN_PERMISSIONS } from '../constants/auth'

export type AdministratorRole = (typeof ADMINISTRATOR_ROLES)[number]

export type AdministratorPermission = (typeof ADMIN_PERMISSIONS)[number]

export interface AdministratorProfile {
  id: string
  email: string
  firstName: string
  lastName: string
  role: AdministratorRole
  permissions: AdministratorPermission[]
  lastLoginAt: string | null
  createdAt: string
}

export interface AdminLoginRequest {
  email: string
  password: string
}

export interface AdminSession {
  administrator: AdministratorProfile
  expiresAt: string
  csrfToken: string
}

export type AdminLoginResponse = AdminSession

export type AdminSessionResponse = AdminSession

export interface AdminLogoutResponse {
  success: boolean
}

export interface AdminChangePasswordRequest {
  currentPassword: string
  newPassword: string
}

export interface AdminChangePasswordResponse {
  success: boolean
}

export interface AdministratorSessionSummary {
  id: string
  ipAddress: string | null
  userAgent: string | null
  createdAt: string
  lastActivityAt: string
  expiresAt: string
  isCurrent: boolean
}

export interface AdminSessionsResponse {
  sessions: AdministratorSessionSummary[]
}

export interface AdminRevokeSessionResponse {
  success: boolean
}

export interface AdminRevokeOtherSessionsResponse {
  success: boolean
  revokedCount: number
}
