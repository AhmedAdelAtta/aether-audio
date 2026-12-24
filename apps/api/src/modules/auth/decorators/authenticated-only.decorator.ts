import { SetMetadata } from '@nestjs/common';

export const AUTHENTICATED_ONLY_KEY = 'aether:authenticated-only';

export function AuthenticatedOnly() {
  return SetMetadata(AUTHENTICATED_ONLY_KEY, true);
}
