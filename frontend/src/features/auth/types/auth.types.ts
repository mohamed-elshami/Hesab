import { z } from "zod";
import {
  isMoneyString,
  SUPPORTED_CURRENCY_CODES,
  type SupportedCurrencyCode,
} from "@/utils/currencies";
import { normalizeNumericInput, parseMoneyInput } from "@/utils/numericInput";

export { SUPPORTED_CURRENCY_CODES, type SupportedCurrencyCode };

// Accept i18next TFunction without fighting strict key unions.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type TranslateFn = (key: any) => string;

export function createLoginSchema(t: TranslateFn) {
  return z.object({
    email: z.string().trim().email(t("validation.emailInvalid")),
    password: z.string().min(1, t("validation.passwordRequired")),
  });
}

export function createRegisterSchema(t: TranslateFn) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(2, t("validation.nameMin"))
      .max(100, t("validation.nameMax")),
    email: z.string().trim().email(t("validation.emailInvalid")),
    password: z
      .string()
      .min(8, t("validation.passwordMin"))
      .max(128, t("validation.passwordMax")),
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

export type LoginFormValues = z.infer<ReturnType<typeof createLoginSchema>>;
export type RegisterFormValues = z.infer<
  ReturnType<typeof createRegisterSchema>
>;

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  currency?: string;
  monthlyBudget?: number | null;
}
