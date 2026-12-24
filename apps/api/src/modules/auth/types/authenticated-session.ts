import type { AdministratorProfile } from '@aether/shared';

export interface AuthenticatedSession {
  id: string;
  administrator: AdministratorProfile;
  csrfTokenHash: string;
  expiresAt: Date;
}
