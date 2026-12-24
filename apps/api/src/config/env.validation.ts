import Joi from 'joi';

export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),

  PORT: Joi.number().integer().min(1).max(65535).default(3000),

  API_PREFIX: Joi.string().default('api/v1'),

  CORS_ORIGINS: Joi.string().required(),

  SWAGGER_ENABLED: Joi.boolean().default(false),

  DATABASE_URL: Joi.string()
    .uri({
      scheme: ['postgresql', 'postgres'],
    })
    .required(),
  ADMIN_ORIGINS: Joi.string().required(),
});
