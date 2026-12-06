import { BrandLoader } from "@/components/ui";
import { useLocale } from "@/hooks/useLocale";

interface DashboardLoadingScreenProps {
  monthLabel: string;
  showSummary?: boolean;
}

export function DashboardLoadingScreen({
  monthLabel,
  showSummary = true,
}: DashboardLoadingScreenProps) {
  const { t } = useLocale();

  return (
    <div
      className="max-w-6xl mx-auto flex flex-col gap-6"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <BrandLoader size="md" label={t("dashboard.loadingTitle")} />
          <div className="flex flex-col gap-0.5">
            <h1 className="font-headline text-headline-lg text-on-surface">
              {t("dashboard.loadingTitle")}
            </h1>
            <p className="font-body text-body-sm text-on-surface-variant">
              {t("dashboard.loadingSub", { month: monthLabel })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-40 h-10 rounded bg-surface-container border border-outline-variant animate-pulse" />
          <div className="w-14 h-10 rounded bg-surface-container border border-outline-variant animate-pulse" />
          <div className="w-28 h-10 rounded bg-primary-container animate-pulse" />
        </div>
      </div>

      {showSummary && (
        <section
          aria-label={t("dashboard.loadingSummaryAria")}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="bg-surface-container border border-outline-variant rounded-lg p-5 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between">
                <div className="h-4 w-24 rounded bg-surface-container-low animate-pulse" />
                <div className="h-6 w-6 rounded bg-surface-container-low animate-pulse" />
              </div>
              <div className="h-7 w-36 rounded bg-surface-container-low animate-pulse" />
              <div className="h-3.5 w-28 rounded bg-surface-container-low animate-pulse" />
            </div>
          ))}
        </section>
      )}

      <section
        aria-label={t("dashboard.loadingFiltersAria")}
        className="bg-surface-container border border-outline-variant rounded-lg p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
      >
        <div className="flex flex-wrap items-center gap-2">
          <div className="h-8 w-16 rounded bg-primary-container animate-pulse" />
          <div className="h-8 w-20 rounded bg-surface-container-low animate-pulse" />
          <div className="h-8 w-16 rounded bg-surface-container-low animate-pulse" />
          <div className="h-8 w-20 rounded bg-surface-container-low animate-pulse" />
          <div className="h-8 w-24 rounded bg-surface-container-low animate-pulse" />
        </div>
        <div className="flex items-center gap-3">
          <div className="h-9 w-36 rounded bg-surface-container-low animate-pulse" />
          <div className="h-9 w-48 rounded bg-surface-container-low animate-pulse" />
        </div>
      </section>

      <section
        aria-label={t("dashboard.loadingTableAria")}
        className="bg-surface-container border border-outline-variant rounded-lg overflow-hidden"
      >
        <div className="hidden md:grid bg-surface border-b border-outline-variant px-4 py-3 grid-cols-6 gap-4">
          {[0, 1, 2, 3, 4, 5].map((idx) => (
            <div
              key={idx}
              className={`h-4 w-16 rounded bg-surface-container-low animate-pulse ${
                idx >= 4 ? "ms-auto" : ""
              }`}
            />
          ))}
        </div>

        <div className="divide-y divide-outline-variant">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="px-4 py-4 grid grid-cols-1 md:grid-cols-6 items-center gap-4"
            >
              <div className="flex flex-col gap-1.5">
                <div className="h-4 w-36 rounded bg-surface-container-low animate-pulse" />
                <div className="h-3 w-24 rounded bg-surface-container-low animate-pulse" />
              </div>
              <div className="hidden md:block h-6 w-20 rounded-full bg-surface-container-low animate-pulse" />
              <div className="hidden md:block h-4 w-24 rounded bg-surface-container-low animate-pulse" />
              <div className="hidden md:block h-4 w-20 rounded bg-surface-container-low animate-pulse" />
              <div className="hidden md:block h-4 w-24 rounded bg-surface-container-low animate-pulse ms-auto" />
              <div className="h-8 w-28 rounded bg-surface-container-low animate-pulse md:ms-auto" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
