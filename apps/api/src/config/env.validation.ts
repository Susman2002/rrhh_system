import Joi from 'joi';

const environmentSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'test', 'production').default('development'),
  PORT: Joi.number().port().default(3000),
  APP_TIMEZONE: Joi.string().default('America/La_Paz'),
  DATABASE_URL: Joi.string()
    .uri({ scheme: ['postgresql', 'postgres'] })
    .required(),
  JWT_ACCESS_SECRET: Joi.string().min(32).required(),
  JWT_REFRESH_SECRET: Joi.string().min(32).required(),
  ACCESS_TOKEN_TTL: Joi.string().default('15m'),
  REFRESH_TOKEN_TTL_DAYS: Joi.number().integer().min(1).max(30).default(7),
  CORS_ORIGIN: Joi.string().default('http://localhost:5173'),
  TRUST_PROXY: Joi.boolean().truthy('true', '1').falsy('false', '0').default(false),
  WEB_DIST_PATH: Joi.string().allow('').optional(),
});

export function validateEnvironment(config: Record<string, unknown>): Record<string, unknown> {
  const { error, value } = environmentSchema.validate(config, {
    abortEarly: false,
    allowUnknown: true,
    convert: true,
  });

  if (error) {
    throw new Error(`Configuración de entorno inválida: ${error.message}`);
  }

  return value as Record<string, unknown>;
}
