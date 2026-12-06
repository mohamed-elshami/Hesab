/**
 * Normalize user-entered numeric strings so Arabic-Indic / Eastern Arabic-Indic
 * digits and locale decimal separators validate and parse like Western numerals.
 *
 * Supports:
 * - Arabic-Indic digits: ٠١٢٣٤٥٦٧٨٩
 * - Eastern Arabic-Indic (Persian/Urdu): ۰۱۲۳۴۵۶۷۸۹
 * - Decimal separators: `.` `,` `٫` (Arabic decimal separator)
 * - Thousands separators / spaces are stripped
 */

const ARABIC_INDIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const EASTERN_ARABIC_INDIC_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export function normalizeNumericInput(raw: string): string {
  let value = raw.trim();

  let normalized = "";
  for (const char of value) {
    const arabicIndex = ARABIC_INDIC_DIGITS.indexOf(char);
    if (arabicIndex !== -1) {
      normalized += String(arabicIndex);
      continue;
    }

    const easternIndex = EASTERN_ARABIC_INDIC_DIGITS.indexOf(char);
    if (easternIndex !== -1) {
      normalized += String(easternIndex);
      continue;
    }

    if (char === "٫" || char === "," || char === ".") {
      normalized += ".";
      continue;
    }

    // Strip common thousands separators and whitespace variants
    if (char === "٬" || char === " " || char === "\u00A0" || char === "_") {
      continue;
    }

    normalized += char;
  }

  // Keep only the first decimal point if multiple separators were entered
  const firstDot = normalized.indexOf(".");
  if (firstDot !== -1) {
    normalized =
      normalized.slice(0, firstDot + 1) +
      normalized.slice(firstDot + 1).replace(/\./g, "");
  }

  return normalized;
}

/** True when the value is empty after trim (optional money fields). */
export function isBlankNumericInput(raw: string): boolean {
  return raw.trim() === "";
}

/**
 * Parse a money input after digit/separator normalization.
 * Returns null when empty or not a finite number.
 */
export function parseMoneyInput(raw: string): number | null {
  const normalized = normalizeNumericInput(raw);
  if (normalized === "") {
    return null;
  }

  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}
