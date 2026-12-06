import i18n from "@/i18n";

interface BrandLoaderProps {
  size?: "sm" | "md" | "lg" | "xl";
  label?: string;
}

const sizeClasses = {
  sm: "w-14 h-14",
  md: "w-24 h-24",
  lg: "w-32 h-32",
  xl: "w-40 h-40 sm:w-48 sm:h-48",
} as const;

export function BrandLoader({
  size = "lg",
  label,
}: BrandLoaderProps) {
  const resolvedLabel = label ?? i18n.t("common.loading");

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={resolvedLabel}
      className="inline-flex items-center justify-center"
    >
      <img
        src="/icon-512.png"
        alt=""
        width={512}
        height={512}
        aria-hidden="true"
        className={`${sizeClasses[size]} rounded-[28%] object-cover brand-loader-pulse shadow-lg`}
      />
      <span className="sr-only">{resolvedLabel}</span>
    </div>
  );
}

export function PageLoader({ label }: { label?: string }) {
  return (
    <div className="min-h-screen bg-surface flex items-center justify-center">
      <BrandLoader size="xl" label={label} />
    </div>
  );
}
