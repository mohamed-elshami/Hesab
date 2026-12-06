import 'dotenv/config';
import { z } from 'zod';

const booleanFromEnv = z
  .union([z.boolean(), z.string()])
  .optional()
  .transform((value) => {
    if (value === undefined) return undefined;
    if (typeof value === 'boolean') return value;
    const normalized = value.trim().toLowerCase();
    if (['1', 'true', 'yes', 'on'].includes(normalized)) return true;
    if (['0', 'false', 'no', 'off'].includes(normalized)) return false;
    return undefined;
  });

/**
 * Phase 4 / hosting docs historically mention FRONTEND_URL.
 * Prefer CORS_ORIGIN; fall back to FRONTEND_URL when CORS_ORIGIN is unset.
 */
if (!process.env.CORS_ORIGIN?.trim() && process.env.FRONTEND_URL?.trim()) {
  process.env.CORS_ORIGIN = process.env.FRONTEND_URL.trim();
}

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(['development', 'test', 'production'])
      .default('development'),
    PORT: z.coerce.number().int().positive().default(4000),
    DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
    // Used by Prisma migrate/deploy against Supabase (session/direct port). Optional at runtime.
    DIRECT_URL: z.string().min(1).optional(),
    JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 characters'),
    COOKIE_NAME: z.string().min(1).default('hesab_token'),
    /**
     * Comma-separated absolute frontend origins (e.g. https://hesab.vercel.app).
     * Required in production. `*` is rejected at the CORS middleware layer.
     * Alias: FRONTEND_URL (copied into CORS_ORIGIN when CORS_ORIGIN is empty).
     */
    CORS_ORIGIN: z.string().default('http://localhost:5173'),
    /**
     * Override Secure cookie flag.
     * Default: `NODE_ENV === 'production'` (HTTPS + SameSite=None cross-origin).
     * Local HTTP must stay false so the browser accepts the cookie.
     */
    COOKIE_SECURE: booleanFromEnv,
    /**
     * Override SameSite.
     * Default: `none` in production (cross-origin HTTPS), `lax` on localhost.
     */
    COOKIE_SAMESITE: z.enum(['lax', 'strict', 'none']).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.NODE_ENV === 'production') {
      if (data.JWT_SECRET.length < 32) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['JWT_SECRET'],
          message: 'JWT_SECRET must be at least 32 characters in production',
        });
      }

      const origins = data.CORS_ORIGIN.split(',')
        .map((origin) => origin.trim())
        .filter(Boolean);

      if (origins.length === 0 || origins.every((origin) => origin === '*')) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['CORS_ORIGIN'],
          message:
            'CORS_ORIGIN must list explicit frontend origin(s) in production (wildcard * is not allowed)',
        });
      }

      if (origins.some((origin) => origin.includes('localhost'))) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['CORS_ORIGIN'],
          message:
            'CORS_ORIGIN should not use localhost in production; set your deployed frontend URL(s)',
        });
      }
    }

    const secure = data.COOKIE_SECURE ?? data.NODE_ENV === 'production';
    const sameSite =
      data.COOKIE_SAMESITE ?? (data.NODE_ENV === 'production' ? 'none' : 'lax');

    if (sameSite === 'none' && !secure) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['COOKIE_SECURE'],
        message: 'COOKIE_SECURE must be true when COOKIE_SAMESITE=none',
      });
    }
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:', parsed.error.flatten().fieldErrors);
  throw new Error('Invalid environment configuration');
}

const data = parsed.data;

export const env = {
  ...data,
  COOKIE_SECURE: data.COOKIE_SECURE ?? data.NODE_ENV === 'production',
  COOKIE_SAMESITE:
    data.COOKIE_SAMESITE ?? (data.NODE_ENV === 'production' ? 'none' : 'lax'),
} as const;

export type AppEnv = typeof env;
