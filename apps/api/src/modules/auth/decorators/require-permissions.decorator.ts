import { SetMetadata } from '@nestjs/common';

import type { AdministratorPermission } from '@aether/shared';

export const REQUIRED_PERMISSIONS_KEY = 'aether:required-permissions';

export function RequirePermissions(...permissions: AdministratorPermission[]) {
  return SetMetadata(REQUIRED_PERMISSIONS_KEY, permissions);
}
