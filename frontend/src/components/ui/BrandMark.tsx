import { Wallet } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";

interface BrandMarkProps {
  compact?: boolean;
}

export function BrandMark({ compact = false }: BrandMarkProps) {
  const { t } = useLocale();

  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`${compact ? "w-8 h-8" : "w-9 h-9"} rounded bg-primary text-on-primary flex items-center justify-center shrink-0`}
      >
        <Wallet
          className={compact ? "w-[18px] h-[18px]" : "w-5 h-5"}
          aria-hidden="true"
        />
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="font-headline text-headline-md text-on-surface">
          {t("brand.name")}
        </span>
        {!compact && (
          <span className="font-body text-body-sm text-on-surface-variant">
            {t("brand.arabicName")}
          </span>
        )}
      </div>
    </div>
  );
}
