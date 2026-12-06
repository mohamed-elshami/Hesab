import { z } from "zod";
import {
  isMoneyString,
  SUPPORTED_CURRENCY_CODES,
} from "@/utils/currencies";
import { normalizeNumericInput, parseMoneyInput } from "@/utils/numericInput";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type TranslateFn = (key: any) => string;

export function createUpdateProfileSchema(t: TranslateFn) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(2, t("validation.nameMin"))
      .max(100, t("validation.nameMax")),
    currency: z.enum(SUPPORTED_CURRENCY_CODES, {
      message: t("validation.currencyRequired"),
    }),
    monthlyBudget: z
      .string()
      .trim()
      .refine((val) => {
        if (val === "") return true;
        const normalized = normalizeNumericInput(val);
        const amount = parseMoneyInput(normalized);
        return (
          isMoneyString(normalized) &&
          amount !== null &&
          amount >= 0 &&
          amount <= 9999999999.99
        );
      }, t("validation.budgetNonNegative")),
  });
}

export type UpdateProfileFormValues = z.infer<
  ReturnType<typeof createUpdateProfileSchema>
>;

export interface UpdateProfilePayload {
  name?: string;
  currency?: string;
  monthlyBudget?: number | null;
}
