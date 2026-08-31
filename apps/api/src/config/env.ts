import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),
  HOST: z.string().default('0.0.0.0'),
  DATABASE_URL: z.string().default('postgresql://postgres:actual_ice_dev_2024@localhost:5432/actual_ice_minerals'),
  DIRECT_URL: z.string().optional(),
  REDIS_URL: z.string().default('redis://127.0.0.1:6379'),
  UPSTASH_REDIS_REST_URL: z.string().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
  
  // Supabase
  SUPABASE_URL: z.string().optional(),
  SUPABASE_PUBLISHABLE_KEY: z.string().optional(),
  SUPABASE_SECRET_KEY: z.string().optional(),
  
  // JWT & Security
  JWT_SECRET: z.string().default('actual_ice_mineral_company_dev_jwt_secret_key_32_characters_long'),
  JWT_REFRESH_SECRET: z.string().default('actual_ice_mineral_company_dev_refresh_secret_key_32_characters_long'),
  ACCESS_TOKEN_EXPIRES_IN: z.string().default('15m'),
  REFRESH_TOKEN_EXPIRES_IN: z.string().default('30d'),
  
  // AI APIs
  OPENAI_API_KEY: z.string().default('mock-openai-key'),
  
  // Free Email OTP Provider (Brevo / Resend / SMTP / MOCK)
  EMAIL_PROVIDER: z.enum(['BREVO', 'RESEND', 'SMTP', 'MOCK']).default('BREVO'),
  BREVO_API_KEY: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  FROM_EMAIL: z.string().default('Actual Ice Mineral Water <junior0247860585@gmail.com>'),
  FROM_NAME: z.string().default('Actual Ice Mineral Water'),
  FROM_EMAIL_ADDRESS: z.string().default('junior0247860585@gmail.com'),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  
  // Payment Gateways
  PAYSTACK_SECRET_KEY: z.string().optional(),
  STRIPE_SECRET_KEY: z.string().optional(),
  
  // Storage
  S3_BUCKET_NAME: z.string().optional(),
  AWS_REGION: z.string().default('us-east-1'),
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
});

export const env = envSchema.parse(process.env);
export type EnvConfig = z.infer<typeof envSchema>;
