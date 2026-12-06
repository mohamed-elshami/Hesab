import { AlertCircle, Plus, ReceiptText } from "lucide-react";
import { Button } from "@/components/ui";
import { useLocale } from "@/hooks/useLocale";
import type { Bill } from "@/types/api";
import { BillRow } from "./BillRow";

interface BillsTableProps {
  bills: Bill[];
  currency: string;
  isLoading: boolean;
  isFetching?: boolean;
  isError: boolean;
  onRetry: () => void;
  payingId: string | null;
  unpayingId: string | null;
  onPay: (id: string) => void;
  onUnpay: (id: string) => void;
  onEdit: (bill: Bill) => void;
  onDelete: (bill: Bill) => void;
  onAddClick: () => void;
}

function BillsTableSkeleton() {
  return (
    <section className="bg-surface-container border border-outline-variant rounded-lg overflow-hidden">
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
  );
}

export function BillsTable({
  bills,
  currency,
  isLoading,
  isFetching = false,
  isError,
  onRetry,
  payingId,
  unpayingId,
  onPay,
  onUnpay,
  onEdit,
  onDelete,
  onAddClick,
}: BillsTableProps) {
  const { t } = useLocale();

  if (isError) {
    return (
      <div
        role="alert"
        className="bg-error-container border border-error/30 rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-on-error-container"
      >
        <div className="flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
          <p className="font-body text-body-md">{t("dashboard.loadError")}</p>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
          {t("common.retry")}
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return <BillsTableSkeleton />;
  }

  if (bills.length === 0) {
    return (
      <div
        className={`bg-surface-container border border-outline-variant rounded-lg p-10 flex flex-col items-center justify-center text-center gap-3 transition-opacity duration-200 ${
          isFetching ? "opacity-60" : "opacity-100"
        }`}
      >
        <div className="w-11 h-11 rounded-full bg-surface-container-low text-on-surface-variant flex items-center justify-center">
          <ReceiptText className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-1">
          <h3 className="font-title text-title-md text-on-surface">
            {t("dashboard.emptyTitle")}
          </h3>
          <p className="font-body text-body-sm text-on-surface-variant">
            {t("dashboard.emptySub")}
          </p>
        </div>
        <Button type="button" variant="primary" size="sm" onClick={onAddClick}>
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{t("dashboard.addBill")}</span>
        </Button>
      </div>
    );
  }

  return (
    <section
      aria-label={t("aria.monthlyBillsList")}
      aria-busy={isFetching || undefined}
      className={`transition-opacity duration-200 ${
        isFetching ? "opacity-60" : "opacity-100"
      }`}
    >
      <div className="bg-surface-container border border-outline-variant rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-start border-collapse">
            <thead className="bg-surface border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 text-on-surface-variant">
                  <span className="font-label text-label-md">
                    {t("dashboard.colBill")}
                  </span>
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant">
                  <span className="font-label text-label-md">
                    {t("dashboard.colCategory")}
                  </span>
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant">
                  <span className="font-label text-label-md">
                    {t("dashboard.colDueDate")}
                  </span>
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant">
                  <span className="font-label text-label-md">
                    {t("dashboard.colRecurrence")}
                  </span>
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-on-surface-variant text-end"
                >
                  <span className="font-label text-label-md">
                    {t("dashboard.colAmount")}
                  </span>
                </th>
                <th scope="col" className="px-4 py-3 text-on-surface-variant">
                  <span className="font-label text-label-md">
                    {t("dashboard.colStatus")}
                  </span>
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-on-surface-variant text-end"
                >
                  <span className="font-label text-label-md">
                    {t("dashboard.colActions")}
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {bills.map((bill) => (
                <BillRow
                  key={bill.id}
                  bill={bill}
                  currency={currency}
                  isPaying={payingId === bill.id}
                  isUnpaying={unpayingId === bill.id}
                  onPay={onPay}
                  onUnpay={onUnpay}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
