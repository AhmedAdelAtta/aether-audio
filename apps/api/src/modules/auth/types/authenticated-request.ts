import type { Request } from 'express';

import type { AuthenticatedSession } from './authenticated-session';

export interface AuthenticatedRequest extends Request {
  auth?: AuthenticatedSession;
}
