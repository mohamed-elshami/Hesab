export type AppLang = "en" | "ar";

function localeFor(lang: AppLang): string {
  return lang === "ar" ? "ar-EG" : "en-US";
}

export function formatCurrency(
  amount: number,
  currency = "EGP",
  lang: AppLang = "en",
): string {
  const formatted = new Intl.NumberFormat(localeFor(lang), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);

  return `${formatted} ${currency}`;
}

function toUtcNoonProxy(isoDate: string): Date | null {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return new Date(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    12,
    0,
    0,
    0,
  );
}

export function formatUtcDate(
  isoDate: string,
  lang: AppLang = "en",
): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }

  return new Intl.DateTimeFormat(localeFor(lang), {
    year: "numeric",
    month: "short",
    day: "2-digit",
    timeZone: "UTC",
  }).format(date);
}

export function toDateInputValue(isoDate: string): string {
  const proxy = toUtcNoonProxy(isoDate);
  if (!proxy) {
    return "";
  }

  const year = proxy.getFullYear();
  const month = String(proxy.getMonth() + 1).padStart(2, "0");
  const day = String(proxy.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatMonthYear(
  month: number,
  year: number,
  lang: AppLang = "en",
): string {
  const date = new Date(Date.UTC(year, month - 1, 15));
  return new Intl.DateTimeFormat(localeFor(lang), {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
