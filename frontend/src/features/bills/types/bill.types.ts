import { z } from "zod";
import type { BillCategory, BillFrequency, BillStatus } from "@/types/api";
import { isMoneyString } from "@/utils/currencies";
import { normalizeNumericInput, parseMoneyInput } from "@/utils/numericInput";

export const BILL_CATEGORIES: readonly BillCategory[] = [
  "HOUSING",
  "UTILITIES",
  "SUBSCRIPTIONS",
  "LOANS",
  "OTHER",
] as const;

export const BILL_FREQUENCIES: readonly BillFrequency[] = [
  "ONE_TIME",
  "MONTHLY",
  "YEARLY",
] as const;

export type BillStatusFilter =
  | "ALL"
  | "PENDING"
  | "PAID"
  | "OVERDUE"
  | "DUE_SOON";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type TranslateFn = (key: any) => string;

export function createBillFormSchema(t: TranslateFn) {
  return z.object({
    title: z
      .string()
      .trim()
      .min(1, t("validation.billTitleRequired"))
      .max(120, t("validation.billTitleMax")),
    amount: z
      .string()
      .trim()
      .min(1, t("validation.amountRequired"))
      .refine((val) => {
        const normalized = normalizeNumericInput(val);
        const amount = parseMoneyInput(normalized);
        return (
          isMoneyString(normalized) &&
          amount !== null &&
          amount > 0 &&
          amount <= 9999999999.99
        );
      }, t("validation.amountPositive")),
    category: z.enum(
      ["HOUSING", "UTILITIES", "SUBSCRIPTIONS", "LOANS", "OTHER"],
      {
        message: t("validation.categoryRequired"),
      },
    ),
    dueDate: z.string().min(1, t("validation.dueDateRequired")),
    frequency: z.enum(["ONE_TIME", "MONTHLY", "YEARLY"], {
      message: t("validation.frequencyRequired"),
    }),
    notes: z.string().max(1000, t("validation.notesMax")),
  });
}

export type BillFormValues = z.infer<ReturnType<typeof createBillFormSchema>>;

export interface ListBillsParams {
  month?: number;
  year?: number;
  status?: BillStatus | "OVERDUE";
  category?: BillCategory;
}

export interface CreateBillPayload {
  title: string;
  amount: number;
  dueDate: string;
  frequency: BillFrequency;
  category: BillCategory;
  notes?: string | null;
}

export type UpdateBillPayload = Partial<CreateBillPayload>;
