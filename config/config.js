const Joi = require('joi');

require('dotenv').config();

const envVarsSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test', 'provision')
    .default('development'),
  PORT: Joi.number().default(4040),
  MONGO_HOST: Joi.string().required().description('Mongo DB host url'),
  MONGO_PORT: Joi.number().default(27017),
  MONGOOSE_DEBUG: Joi.boolean().truthy('true').falsy('false').default(false),
  JWT_SECRET: Joi.string().min(16).required().description('JWT signing secret'),
  JWT_EXPIRATION: Joi.string().default('24h'),
  CORS_ORIGINS: Joi.string().default('http://localhost:3000'),
  RATE_LIMIT_WINDOW_MS: Joi.number().default(900000),
  RATE_LIMIT_MAX: Joi.number().default(100),
  AUTH_RATE_LIMIT_MAX: Joi.number().default(20),
  BODY_LIMIT: Joi.string().default('1mb'),
  LOG_LEVEL: Joi.string()
    .valid('fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent')
    .default('info'),
  TRUST_PROXY: Joi.boolean().truthy('true').falsy('false').default(false)
})
  .unknown()
  .required();

const { error, value: envVars } = envVarsSchema.validate(process.env, {
  abortEarly: false
});

if (error) {
  throw new Error(`Config validation error: ${error.details.map(d => d.message).join(', ')}`);
}

const config = {
  env: envVars.NODE_ENV,
  port: envVars.PORT,
  mongooseDebug: envVars.MONGOOSE_DEBUG,
  mongo: {
    host: envVars.MONGO_HOST,
    port: envVars.MONGO_PORT
  },
  jwtSecret: envVars.JWT_SECRET,
  jwtExpiration: envVars.JWT_EXPIRATION,
  corsOrigins: envVars.CORS_ORIGINS.split(',').map(origin => origin.trim()),
  rateLimit: {
    windowMs: envVars.RATE_LIMIT_WINDOW_MS,
    max: envVars.RATE_LIMIT_MAX
  },
  authRateLimit: {
    windowMs: envVars.RATE_LIMIT_WINDOW_MS,
    max: envVars.AUTH_RATE_LIMIT_MAX
  },
  bodyLimit: envVars.BODY_LIMIT,
  logLevel: envVars.LOG_LEVEL,
  trustProxy: envVars.TRUST_PROXY,
  isProduction: envVars.NODE_ENV === 'production'
};

module.exports = config;
