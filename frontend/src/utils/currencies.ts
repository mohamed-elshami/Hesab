import { normalizeNumericInput } from "./numericInput";

export const SUPPORTED_CURRENCY_CODES = ["EGP", "USD", "SAR", "EUR"] as const;

export type SupportedCurrencyCode = (typeof SUPPORTED_CURRENCY_CODES)[number];

export function isSupportedCurrency(
  value: string,
): value is SupportedCurrencyCode {
  return (SUPPORTED_CURRENCY_CODES as readonly string[]).includes(value);
}

/** Accepts Western or Arabic-Indic digits with up to 2 decimal places. */
export function isMoneyString(value: string): boolean {
  return /^\d+(\.\d{1,2})?$/.test(normalizeNumericInput(value));
}
