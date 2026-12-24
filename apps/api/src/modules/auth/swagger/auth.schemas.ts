import type { ApiOkResponse } from '@nestjs/swagger';

import { ADMINISTRATOR_ROLES, ADMIN_PERMISSIONS } from '@aether/shared';

type OkResponseOptions = NonNullable<Parameters<typeof ApiOkResponse>[0]>;

type Schema = Extract<OkResponseOptions, { schema: unknown }>['schema'];

const string: Schema = {
  type: 'string',
};

const uuid: Schema = {
  type: 'string',
  format: 'uuid',
};

const dateTime: Schema = {
  type: 'string',
  format: 'date-time',
};

const boolean: Schema = {
  type: 'boolean',
};

function nullable(schema: Schema): Schema {
  return {
    ...schema,
    nullable: true,
  };
}

function object(properties: Record<string, Schema>): Schema {
  return {
    type: 'object',
    properties,
    required: Object.keys(properties),
  };
}

function array(items: Schema): Schema {
  return {
    type: 'array',
    items,
  };
}

export const administratorProfileSchema = object({
  id: uuid,

  email: {
    type: 'string',
    format: 'email',
  },

  firstName: string,

  lastName: string,

  role: {
    type: 'string',
    enum: [...ADMINISTRATOR_ROLES],
  },

  permissions: array({
    type: 'string',
    enum: [...ADMIN_PERMISSIONS],
  }),

  lastLoginAt: nullable(dateTime),

  createdAt: dateTime,
});

export const adminSessionSchema = object({
  administrator: administratorProfileSchema,

  expiresAt: dateTime,

  csrfToken: {
    type: 'string',
    minLength: 43,
    maxLength: 43,
  },
});

export const administratorSessionSummarySchema = object({
  id: uuid,

  ipAddress: nullable(string),

  userAgent: nullable(string),

  createdAt: dateTime,

  lastActivityAt: dateTime,

  expiresAt: dateTime,

  isCurrent: boolean,
});

export const adminSessionsSchema = object({
  sessions: array(administratorSessionSummarySchema),
});

export const adminSuccessSchema = object({
  success: boolean,
});

export const adminRevokeOtherSessionsSchema = object({
  success: boolean,

  revokedCount: {
    type: 'integer',
    minimum: 0,
  },
});
