import { startTransition, useMemo, useOptimistic, useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui";
import { useAuth } from "@/features/auth";
import { useLocale } from "@/hooks/useLocale";
import type { Bill, BillCategory } from "@/types/api";
import { extractApiError } from "@/utils/apiClient";
import { formatMonthYear } from "@/utils/formatters";
import {
  useBillsQuery,
  useBillSummaryQuery,
  useDeleteBillMutation,
  usePayBillMutation,
  useUnpayBillMutation,
} from "../hooks/useBills";
import type { BillStatusFilter } from "../types/bill.types";
import { applyOptimisticBillAction } from "../utils/optimisticBills";
import { AddEditBillModal } from "./AddEditBillModal";
import { BillsFilterBar } from "./BillsFilterBar";
import { BillsTable } from "./BillsTable";
import { DashboardLoadingScreen } from "./DashboardLoadingScreen";
import { DeleteBillModal } from "./DeleteBillModal";
import { SummarySection } from "./SummarySection";

interface BillsWorkspaceProps {
  title: string;
  subtitle: string;
  showSummary?: boolean;
}

export function BillsWorkspace({
  title,
  subtitle,
  showSummary = true,
}: BillsWorkspaceProps) {
  const { user } = useAuth();
  const { t, currentLanguage, isRtl } = useLocale();

  const initialNow = useMemo(() => new Date(), []);
  const [month, setMonth] = useState(() => initialNow.getUTCMonth() + 1);
  const [year, setYear] = useState(() => initialNow.getUTCFullYear());

  const [statusFilter, setStatusFilter] = useState<BillStatusFilter>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<BillCategory | "ALL">(
    "ALL",
  );
  const [searchQuery, setSearchQuery] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [billToEdit, setBillToEdit] = useState<Bill | null>(null);
  const [billToDelete, setBillToDelete] = useState<Bill | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [unpayingId, setUnpayingId] = useState<string | null>(null);

  const billsQuery = useBillsQuery(month, year);
  const summaryQuery = useBillSummaryQuery(month, year);

  const payMutation = usePayBillMutation();
  const unpayMutation = useUnpayBillMutation();
  const deleteMutation = useDeleteBillMutation();

  const baseBills = billsQuery.data ?? [];

  const [optimisticState, addOptimisticAction] = useOptimistic(
    {
      bills: baseBills,
      summary: summaryQuery.data,
    },
    applyOptimisticBillAction,
  );

  const bills = optimisticState.bills;
  const summary = optimisticState.summary;
  const currency = summary?.currency ?? user?.currency ?? "EGP";

  const filteredBills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bills.filter((bill) => {
      const statusMatch =
        statusFilter === "ALL"
          ? true
          : statusFilter === "PENDING"
            ? bill.status === "PENDING"
            : statusFilter === "PAID"
              ? bill.status === "PAID"
              : statusFilter === "OVERDUE"
                ? bill.isOverdue
                : bill.isDueSoon;

      const categoryMatch =
        categoryFilter === "ALL" || bill.category === categoryFilter;

      const searchMatch =
        !q ||
        bill.title.toLowerCase().includes(q) ||
        (bill.notes?.toLowerCase().includes(q) ?? false);

      return statusMatch && categoryMatch && searchMatch;
    });
  }, [bills, statusFilter, categoryFilter, searchQuery]);

  const isMonthTransitioning =
    billsQuery.isPlaceholderData ||
    (showSummary && summaryQuery.isPlaceholderData);
  const isMonthFetching =
    billsQuery.isFetching || (showSummary && summaryQuery.isFetching);

  const handlePrevMonth = () => {
    if (isMonthFetching) return;
    if (month === 1) {
      setMonth(12);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (isMonthFetching) return;
    if (month === 12) {
      setMonth(1);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const handleOpenAdd = () => {
    setBillToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (bill: Bill) => {
    setBillToEdit(bill);
    setIsModalOpen(true);
  };

  const handlePay = (id: string) => {
    if (payingId === id || unpayingId === id) return;
    setPayingId(id);
    startTransition(async () => {
      addOptimisticAction({ type: "PAY", id });
      try {
        await payMutation.mutateAsync(id);
      } catch {
        // Error toast is handled by mutation onError; useOptimistic auto-reverts
      } finally {
        setPayingId(null);
      }
    });
  };

  const handleUnpay = (id: string) => {
    if (payingId === id || unpayingId === id) return;
    setUnpayingId(id);
    startTransition(async () => {
      addOptimisticAction({ type: "UNPAY", id });
      try {
        await unpayMutation.mutateAsync(id);
      } catch {
        // Error toast is handled by mutation onError; useOptimistic auto-reverts
      } finally {
        setUnpayingId(null);
      }
    });
  };

  const handleRequestDelete = (bill: Bill) => {
    setDeleteError(null);
    setBillToDelete(bill);
  };

  const handleCancelDelete = () => {
    if (deleteMutation.isPending) return;
    setDeleteError(null);
    setBillToDelete(null);
  };

  const handleConfirmDelete = () => {
    if (!billToDelete || deleteMutation.isPending) return;
    const targetId = billToDelete.id;
    setDeleteError(null);

    startTransition(async () => {
      addOptimisticAction({ type: "DELETE", id: targetId });
      try {
        await deleteMutation.mutateAsync(targetId);
        setBillToDelete(null);
      } catch (error) {
        // Optimistic state auto-reverts; keep modal open with inline error.
        setDeleteError(extractApiError(error).message);
      }
    });
  };

  const hasBillsData = billsQuery.data !== undefined || billsQuery.isPlaceholderData;
  const hasSummaryData =
    !showSummary ||
    summaryQuery.data !== undefined ||
    summaryQuery.isPlaceholderData;

  const isInitialLoading =
    (billsQuery.isLoading && !hasBillsData) ||
    (showSummary && summaryQuery.isLoading && !hasSummaryData);

  const monthLabel = formatMonthYear(month, year, currentLanguage);
  const showMonthFetching = !isInitialLoading && isMonthTransitioning;

  if (isInitialLoading) {
    return (
      <DashboardLoadingScreen
        monthLabel={monthLabel}
        showSummary={showSummary}
      />
    );
  }

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-6">
      {/* Top Header Bar */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">
            {title}
          </h1>
          <p className="font-body text-body-sm text-on-surface-variant">
            {subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Month & Year Selector */}
          <div className="inline-flex items-center bg-surface-container border border-outline-variant rounded px-1 py-1 gap-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              disabled={isMonthFetching}
              aria-label={t("aria.previousMonth")}
              className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface cursor-pointer disabled:opacity-40 disabled:pointer-events-none disabled:cursor-not-allowed"
            >
              {isRtl ? (
                <ChevronRight className="w-[18px] h-[18px]" aria-hidden="true" />
              ) : (
                <ChevronLeft className="w-[18px] h-[18px]" aria-hidden="true" />
              )}
            </button>
            <span className="font-label text-label-lg text-on-surface px-2 tabular-nums min-w-[130px] text-center">
              {monthLabel}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              disabled={isMonthFetching}
              aria-label={t("aria.nextMonth")}
              className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface cursor-pointer disabled:opacity-40 disabled:pointer-events-none disabled:cursor-not-allowed"
            >
              {isRtl ? (
                <ChevronLeft className="w-[18px] h-[18px]" aria-hidden="true" />
              ) : (
                <ChevronRight className="w-[18px] h-[18px]" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Currency Badge */}
          <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-surface-container border border-outline-variant text-on-surface">
            <span className="font-label text-label-md tabular-nums">
              {currency}
            </span>
          </span>

          {/* + Add Bill CTA */}
          <Button type="button" variant="primary" onClick={handleOpenAdd}>
            <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>{t("dashboard.addBill")}</span>
          </Button>
        </div>
      </header>

      {showMonthFetching && (
        <div
          role="status"
          aria-live="polite"
          aria-label={t("dashboard.monthFetchingAria")}
          className="flex items-center gap-2 -mt-2"
        >
          <span
            className="inline-block h-3.5 w-3.5 rounded-full border-2 border-primary/30 border-t-primary animate-spin"
            aria-hidden="true"
          />
          <span className="font-label text-label-md text-on-surface-variant">
            {t("dashboard.monthFetching", { month: monthLabel })}
          </span>
        </div>
      )}

      {/* Summary & Alerts */}
      {showSummary && (
        <SummarySection
          summary={summary}
          bills={bills}
          currency={currency}
          isLoading={summaryQuery.isLoading && !summary}
          isFetching={summaryQuery.isFetching}
          isError={summaryQuery.isError && !summary}
          onRetry={() => void summaryQuery.refetch()}
        />
      )}

      {/* Filter & Search Bar */}
      <BillsFilterBar
        bills={bills}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        categoryFilter={categoryFilter}
        onCategoryChange={setCategoryFilter}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Bills Table */}
      <BillsTable
        bills={filteredBills}
        currency={currency}
        isLoading={billsQuery.isLoading && !hasBillsData}
        isFetching={billsQuery.isFetching}
        isError={billsQuery.isError && !hasBillsData}
        onRetry={() => void billsQuery.refetch()}
        payingId={payingId}
        unpayingId={unpayingId}
        onPay={handlePay}
        onUnpay={handleUnpay}
        onEdit={handleOpenEdit}
        onDelete={handleRequestDelete}
        onAddClick={handleOpenAdd}
      />

      {/* Add / Edit Modal */}
      <AddEditBillModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        billToEdit={billToEdit}
        currency={currency}
        defaultMonth={month}
        defaultYear={year}
      />

      {/* Delete Confirmation Modal */}
      <DeleteBillModal
        bill={billToDelete}
        currency={currency}
        isDeleting={deleteMutation.isPending}
        errorMessage={deleteError}
        onCancel={handleCancelDelete}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
