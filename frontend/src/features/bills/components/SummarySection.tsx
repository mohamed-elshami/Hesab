import { AlertCircle, AlertTriangle, CheckCircle2, Clock, Pencil } from "lucide-react";
import { Link } from "react-router";
import { Badge, Button } from "@/components/ui";
import { useLocale } from "@/hooks/useLocale";
import type { Bill, BillSummary } from "@/types/api";
import { formatCurrency } from "@/utils/formatters";

interface SummarySectionProps {
  summary?: BillSummary;
  bills: Bill[];
  currency: string;
  isLoading: boolean;
  isFetching?: boolean;
  isError?: boolean;
  onRetry?: () => void;
}

export function SummarySection({
  summary,
  bills,
  currency,
  isLoading,
  isFetching = false,
  isError = false,
  onRetry,
}: SummarySectionProps) {
  const { t, currentLanguage } = useLocale();

  if (isLoading && !summary) {
    return (
      <section
        aria-label={t("aria.monthlySummary")}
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
    );
  }

  if (isError && !summary) {
    return (
      <div
        role="alert"
        className="bg-error-container border border-error/30 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-on-error-container"
      >
        <div className="flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
          <p className="font-body text-body-md">{t("dashboard.summaryLoadError")}</p>
        </div>
        {onRetry && (
          <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
            {t("common.retry")}
          </Button>
        )}
      </div>
    );
  }

  const activeCurrency = summary?.currency ?? currency;
  const totalAmount = summary?.totalAmount ?? 0;
  const paidAmount = summary?.paidAmount ?? 0;
  const remainingAmount = summary?.remainingAmount ?? 0;
  const monthlyBudget = summary?.monthlyBudget ?? null;
  const isOverBudget = summary?.isOverBudget ?? false;
  const overBudgetAmount = summary?.overBudgetAmount ?? 0;
  const overdueCount = summary?.alerts.overdueCount ?? 0;
  const dueSoonCount = summary?.alerts.dueSoonCount ?? 0;

  const paidCount = bills.filter((b) => b.status === "PAID").length;
  const pendingCount = bills.filter((b) => b.status === "PENDING").length;

  const budgetPercent =
    monthlyBudget && monthlyBudget > 0
      ? Math.round((totalAmount / monthlyBudget) * 100)
      : null;

  const progressWidth =
    budgetPercent !== null ? Math.min(budgetPercent, 100) : 0;

  return (
    <div
      aria-busy={isFetching || undefined}
      className={`flex flex-col gap-4 transition-opacity duration-200 ${
        isFetching ? "opacity-60" : "opacity-100"
      }`}
    >
      {/* Conditional Over-Budget & Alert Banner */}
      {(isOverBudget || overdueCount > 0 || dueSoonCount > 0) && (
        <section aria-label={t("aria.budgetAlerts")} className="flex flex-col gap-3">
          <div
            role="alert"
            className={`rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border ${
              isOverBudget || overdueCount > 0
                ? "bg-error-container border-error/30 text-on-error-container"
                : "bg-warning-container border-warning/30 text-on-warning-container"
            }`}
          >
            <div className="flex items-start sm:items-center gap-3">
              <AlertTriangle
                className="w-5 h-5 shrink-0 mt-0.5 sm:mt-0"
                aria-hidden="true"
              />
              {isOverBudget && monthlyBudget !== null ? (
                <p className="font-body text-body-md text-balance">
                  <strong className="font-label">
                    {t("dashboard.overBudgetLead", {
                      amount: formatCurrency(
                        overBudgetAmount,
                        activeCurrency,
                        currentLanguage,
                      ),
                    })}
                  </strong>
                  <span>
                    {t("dashboard.overBudgetRest", {
                      total: formatCurrency(
                        totalAmount,
                        activeCurrency,
                        currentLanguage,
                      ),
                      budget: formatCurrency(
                        monthlyBudget,
                        activeCurrency,
                        currentLanguage,
                      ),
                    })}
                  </span>
                </p>
              ) : (
                <p className="font-body text-body-md">
                  {t("dashboard.subtitle")}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {overdueCount > 0 && (
                <Badge
                  variant="error"
                  withDot
                  className="bg-surface-container border border-error/20 tabular-nums"
                >
                  {t("dashboard.overdueCount", { count: overdueCount })}
                </Badge>
              )}
              {dueSoonCount > 0 && (
                <Badge
                  variant="warning"
                  withDot
                  className="border border-warning/30 tabular-nums"
                >
                  {t("dashboard.dueSoonCount", { count: dueSoonCount })}
                </Badge>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 4 KPI Summary Cards */}
      <section
        aria-label={t("aria.monthlySummary")}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch"
      >
        {/* KPI 1: Monthly Budget */}
        <article className="h-full bg-surface-container border border-outline-variant rounded-lg p-5 flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-on-surface-variant">
              {t("dashboard.kpiBudget")}
            </h2>
            <Link
              to="/profile"
              aria-label={t("aria.editMonthlyBudget")}
              className="w-7 h-7 rounded flex items-center justify-center text-outline hover:text-on-surface hover:bg-surface-container-low transition-colors"
            >
              <Pencil className="w-4 h-4" aria-hidden="true" />
            </Link>
          </header>
          <div className="flex flex-col gap-1">
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {monthlyBudget !== null
                ? formatCurrency(monthlyBudget, activeCurrency, currentLanguage)
                : t("common.unset")}
            </p>
            <p className="font-body text-body-sm text-on-surface-variant">
              {monthlyBudget !== null
                ? t("dashboard.kpiBudgetSub")
                : t("dashboard.kpiBudgetUnset")}
            </p>
          </div>
        </article>

        {/* KPI 2: Total Bills */}
        <article className="h-full bg-surface-container border border-outline-variant rounded-lg p-5 flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-on-surface-variant">
              {t("dashboard.kpiTotal")}
            </h2>
            {budgetPercent !== null ? (
              <Badge
                variant={isOverBudget ? "error" : "primary"}
                className="tabular-nums"
              >
                {budgetPercent}%
              </Badge>
            ) : (
              <Badge variant="neutral">
                {t("dashboard.kpiNoBudgetPercent")}
              </Badge>
            )}
          </header>
          <div className="flex flex-col gap-2">
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {formatCurrency(totalAmount, activeCurrency, currentLanguage)}
            </p>
            <div
              className="w-full h-2 rounded-full bg-surface-container-low overflow-hidden"
              role="progressbar"
              aria-valuenow={budgetPercent ?? 0}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className={`h-full rounded-full transition-all duration-state-change ${
                  isOverBudget ? "bg-error" : "bg-primary"
                }`}
                style={{ width: `${progressWidth}%` }}
              />
            </div>
          </div>
        </article>

        {/* KPI 3: Paid So Far */}
        <article className="h-full bg-surface-container border border-outline-variant rounded-lg p-5 flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-on-surface-variant">
              {t("dashboard.kpiPaid")}
            </h2>
            <span className="w-7 h-7 rounded-full bg-success-container text-on-success-container flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            </span>
          </header>
          <div className="flex flex-col gap-1">
            <p className="font-headline text-headline-lg text-on-success-container tabular-nums">
              {formatCurrency(paidAmount, activeCurrency, currentLanguage)}
            </p>
            <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
              {t("dashboard.kpiPaidSub", {
                paid: paidCount,
                total: bills.length,
              })}
            </p>
          </div>
        </article>

        {/* KPI 4: Remaining to Pay */}
        <article className="h-full bg-surface-container border border-outline-variant rounded-lg p-5 flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-on-surface-variant">
              {t("dashboard.kpiRemaining")}
            </h2>
            <span className="w-7 h-7 rounded-full bg-warning-container text-on-warning-container flex items-center justify-center">
              <Clock className="w-4 h-4" aria-hidden="true" />
            </span>
          </header>
          <div className="flex flex-col gap-1">
            <p className="font-headline text-headline-lg text-on-warning-container tabular-nums">
              {formatCurrency(remainingAmount, activeCurrency, currentLanguage)}
            </p>
            <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
              {t("dashboard.kpiRemainingSub", { count: pendingCount })}
            </p>
          </div>
        </article>
      </section>
    </div>
  );
}
