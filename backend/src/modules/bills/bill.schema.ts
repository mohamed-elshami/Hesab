import { BillCategory, BillFrequency } from '@prisma/client';
import { z } from 'zod';
import { hasAtMostTwoDecimals } from '../../utils/money';

const moneyAmountSchema = z
  .number({ invalid_type_error: 'Amount must be a number' })
  .positive('Amount must be greater than 0')
  .max(9999999999.99, 'Amount exceeds maximum allowed value')
  .refine(hasAtMostTwoDecimals, 'Amount must have at most 2 decimal places');

const dateInputSchema = z.preprocess((val) => {
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return new Date(`${trimmed}T00:00:00.000Z`);
    }
    return new Date(trimmed);
  }
  return val;
}, z.date({ invalid_type_error: 'dueDate must be a valid ISO date string' }));

export const billIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid bill ID format'),
  }),
});

export const getBillsQuerySchema = z.object({
  query: z.object({
    month: z.coerce.number().int().min(1).max(12).optional(),
    year: z.coerce.number().int().min(1970).max(2100).optional(),
    status: z.enum(['PENDING', 'PAID', 'OVERDUE']).optional(),
    category: z.nativeEnum(BillCategory).optional(),
  }),
});

export const billSummaryQuerySchema = z.object({
  query: z.object({
    month: z.coerce.number().int().min(1).max(12).optional(),
    year: z.coerce.number().int().min(1970).max(2100).optional(),
  }),
});

export const createBillSchema = z.object({
  body: z.object({
    title: z
      .string()
      .trim()
      .min(1, 'Title is required')
      .max(120, 'Title must be at most 120 characters'),
    amount: moneyAmountSchema,
    dueDate: dateInputSchema,
    frequency: z.nativeEnum(BillFrequency, {
      errorMap: () => ({ message: 'Frequency must be ONE_TIME, MONTHLY, or YEARLY' }),
    }),
    category: z.nativeEnum(BillCategory, {
      errorMap: () => ({
        message: 'Category must be HOUSING, UTILITIES, SUBSCRIPTIONS, LOANS, or OTHER',
      }),
    }),
    notes: z.string().trim().max(1000, 'Notes must be at most 1000 characters').nullable().optional(),
    receiptUrl: z.string().trim().url('receiptUrl must be a valid URL').nullable().optional(),
  }),
});

export const updateBillSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid bill ID format'),
  }),
  body: z
    .object({
      title: z
        .string()
        .trim()
        .min(1, 'Title cannot be empty')
        .max(120, 'Title must be at most 120 characters')
        .optional(),
      amount: moneyAmountSchema.optional(),
      dueDate: dateInputSchema.optional(),
      frequency: z
        .nativeEnum(BillFrequency, {
          errorMap: () => ({ message: 'Frequency must be ONE_TIME, MONTHLY, or YEARLY' }),
        })
        .optional(),
      category: z
        .nativeEnum(BillCategory, {
          errorMap: () => ({
            message: 'Category must be HOUSING, UTILITIES, SUBSCRIPTIONS, LOANS, or OTHER',
          }),
        })
        .optional(),
      notes: z
        .string()
        .trim()
        .max(1000, 'Notes must be at most 1000 characters')
        .nullable()
        .optional(),
      receiptUrl: z.string().trim().url('receiptUrl must be a valid URL').nullable().optional(),
    })
    .refine(
      (data) =>
        data.title !== undefined ||
        data.amount !== undefined ||
        data.dueDate !== undefined ||
        data.frequency !== undefined ||
        data.category !== undefined ||
        data.notes !== undefined ||
        data.receiptUrl !== undefined,
      {
        message: 'At least one bill field must be provided for update',
      }
    ),
});

export type GetBillsQuery = z.infer<typeof getBillsQuerySchema>['query'];
export type BillSummaryQuery = z.infer<typeof billSummaryQuerySchema>['query'];
export type CreateBillInput = z.infer<typeof createBillSchema>['body'];
export type UpdateBillInput = z.infer<typeof updateBillSchema>['body'];
