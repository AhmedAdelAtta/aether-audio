import { ADMIN_PERMISSIONS } from '@aether/shared';

import type {
  AdministratorRole,
  AdministratorPermission,
} from '@aether/shared';

const ROLE_PERMISSIONS: Record<
  AdministratorRole,
  readonly AdministratorPermission[]
> = {
  SUPER_ADMIN: ADMIN_PERMISSIONS,

  CATALOGUE_MANAGER: [
    'dashboard:read',
    'catalogue:read',
    'catalogue:write',
    'inventory:read',
    'inventory:write',
    'media:read',
    'media:write',
    'storefront:read',
    'storefront:write',
  ],

  ORDER_MANAGER: [
    'dashboard:read',
    'catalogue:read',
    'inventory:read',
    'orders:read',
    'orders:write',
    'customers:read',
  ],

  VIEWER: ['dashboard:read', 'catalogue:read'],
};

export function getRolePermissions(
  role: AdministratorRole,
): AdministratorPermission[] {
  return [...ROLE_PERMISSIONS[role]];
}

export function hasPermission(
  role: AdministratorRole,
  permission: AdministratorPermission,
): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function hasAllPermissions(
  role: AdministratorRole,
  permissions: readonly AdministratorPermission[],
): boolean {
  return permissions.every((permission) => hasPermission(role, permission));
}
