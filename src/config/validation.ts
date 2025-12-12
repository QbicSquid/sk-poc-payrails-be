import * as Joi from 'joi';

export const validationSchema = Joi.object({
  DATABASE_URL: Joi.string().uri().required(),
  RATE_TTL_MS: Joi.number().integer().positive().required(),
  RATE_LIMIT: Joi.number().integer().positive().required(),
  S3_REGION: Joi.string().required(),
  S3_BUCKET: Joi.string().required(),
  S3_ACCESS_KEY_ID: Joi.string().required(),
  S3_SECRET_ACCESS_KEY: Joi.string().required(),
  S3_ENDPOINT: Joi.string().uri().optional(),
  S3_PRESIGN_TTL_SEC: Joi.number().integer().positive().default(900),
  STRIPE_SECRET_KEY: Joi.string().required(),
  STRIPE_PUBLISHABLE_KEY: Joi.string().required(),
  STRIPE_WEBHOOK_SECRET: Joi.string().required(),
  STRIPE_PRICE_ID: Joi.string().optional(),
  FRONTEND_URL: Joi.string().uri().optional(),
  SUCCESS_URL: Joi.string().uri().optional(),
  CANCEL_URL: Joi.string().uri().optional(),
});
