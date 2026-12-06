import { z } from 'zod';
import { hasAtMostTwoDecimals, SUPPORTED_CURRENCIES } from '../../utils/money';

export const registerSchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(100, 'Name must be at most 100 characters'),
    email: z.string().trim().email('Valid email is required').toLowerCase(),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password must be at most 128 characters'),
    currency: z
      .string()
      .trim()
      .toUpperCase()
      .refine(
        (value): value is (typeof SUPPORTED_CURRENCIES)[number] =>
          (SUPPORTED_CURRENCIES as readonly string[]).includes(value),
        'Currency must be EGP, USD, SAR, or EUR'
      )
      .optional(),
    monthlyBudget: z
      .number()
      .nonnegative('Monthly budget must be 0 or greater')
      .max(9999999999.99)
      .refine(hasAtMostTwoDecimals, 'Monthly budget must have at most 2 decimal places')
      .nullable()
      .optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email('Valid email is required').toLowerCase(),
    password: z.string().min(1, 'Password is required'),
  }),
});

export type RegisterInput = z.infer<typeof registerSchema>['body'];
export type LoginInput = z.infer<typeof loginSchema>['body'];
