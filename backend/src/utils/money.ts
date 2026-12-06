/** True when a number fits Decimal(12,2) fractional scale. */
export function hasAtMostTwoDecimals(value: number): boolean {
  if (!Number.isFinite(value)) return false;
  return Math.abs(value * 100 - Math.round(value * 100)) < 1e-8;
}

export const SUPPORTED_CURRENCIES = ['EGP', 'USD', 'SAR', 'EUR'] as const;

export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number];
