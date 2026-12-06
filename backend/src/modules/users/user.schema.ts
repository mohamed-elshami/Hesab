import { z } from 'zod';
import { hasAtMostTwoDecimals, SUPPORTED_CURRENCIES } from '../../utils/money';

export const updateProfileSchema = z.object({
  body: z
    .object({
      name: z
        .string()
        .trim()
        .min(2, 'Name must be at least 2 characters')
        .max(100, 'Name must be at most 100 characters')
        .optional(),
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
        .number({ invalid_type_error: 'Monthly budget must be a number or null' })
        .nonnegative('Monthly budget must be 0 or greater')
        .max(9999999999.99, 'Monthly budget exceeds maximum allowed amount')
        .refine(hasAtMostTwoDecimals, 'Monthly budget must have at most 2 decimal places')
        .nullable()
        .optional(),
    })
    .refine(
      (data) =>
        data.name !== undefined ||
        data.currency !== undefined ||
        data.monthlyBudget !== undefined,
      {
        message: 'At least one profile field (name, currency, monthlyBudget) must be provided',
      }
    ),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>['body'];
