import { Search } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";
import type { Bill, BillCategory } from "@/types/api";
import { BILL_CATEGORIES, type BillStatusFilter } from "../types/bill.types";

interface BillsFilterBarProps {
  bills: Bill[];
  statusFilter: BillStatusFilter;
  onStatusChange: (status: BillStatusFilter) => void;
  categoryFilter: BillCategory | "ALL";
  onCategoryChange: (category: BillCategory | "ALL") => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export function BillsFilterBar({
  bills,
  statusFilter,
  onStatusChange,
  categoryFilter,
  onCategoryChange,
  searchQuery,
  onSearchChange,
}: BillsFilterBarProps) {
  const { t } = useLocale();

  const counts: Record<BillStatusFilter, number> = {
    ALL: bills.length,
    PENDING: bills.filter((b) => b.status === "PENDING").length,
    PAID: bills.filter((b) => b.status === "PAID").length,
    OVERDUE: bills.filter((b) => b.isOverdue).length,
    DUE_SOON: bills.filter((b) => b.isDueSoon).length,
  };

  const tabs: { key: BillStatusFilter; label: string }[] = [
    { key: "ALL", label: `${t("dashboard.allBills")} (${counts.ALL})` },
    { key: "PENDING", label: `${t("dashboard.pending")} (${counts.PENDING})` },
    { key: "PAID", label: `${t("dashboard.paid")} (${counts.PAID})` },
    { key: "OVERDUE", label: `${t("dashboard.overdue")} (${counts.OVERDUE})` },
    { key: "DUE_SOON", label: `${t("dashboard.dueSoon")} (${counts.DUE_SOON})` },
  ];

  return (
    <section
      aria-label={t("aria.billFilters")}
      className="bg-surface-container border border-outline-variant rounded-lg p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
    >
      <div
        className="flex flex-wrap items-center gap-1.5"
        role="tablist"
        aria-label={t("aria.billStatusFilter")}
      >
        {tabs.map((tab) => {
          const isActive = statusFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onStatusChange(tab.key)}
              className={`px-3 py-1.5 rounded font-label text-label-md transition-colors duration-state-change cursor-pointer tabular-nums ${
                isActive
                  ? "bg-primary-container text-on-primary-container"
                  : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <select
          value={categoryFilter}
          onChange={(e) =>
            onCategoryChange(e.target.value as BillCategory | "ALL")
          }
          aria-label={t("aria.categoryFilter")}
          className="px-3 py-2 rounded bg-surface border border-outline-variant text-body-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
        >
          <option value="ALL">{t("dashboard.allCategories")}</option>
          {BILL_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {t(`categories.${category}`)}
            </option>
          ))}
        </select>

        <div className="relative flex items-center">
          <Search
            className="w-[18px] h-[18px] text-outline absolute start-3 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t("dashboard.searchPlaceholder")}
            aria-label={t("dashboard.searchPlaceholder")}
            className="w-full sm:w-56 ps-9 pe-3 py-2 rounded bg-surface border border-outline-variant text-body-sm text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </div>
      </div>
    </section>
  );
}
