import { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import { Badge, Button, Modal } from "@/components/ui";
import { useLocale } from "@/hooks/useLocale";
import type { Bill } from "@/types/api";
import { formatCurrency, formatUtcDate } from "@/utils/formatters";

interface DeleteBillModalProps {
  bill: Bill | null;
  currency: string;
  isDeleting: boolean;
  errorMessage?: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteBillModal({
  bill,
  currency,
  isDeleting,
  errorMessage = null,
  onCancel,
  onConfirm,
}: DeleteBillModalProps) {
  const { t, currentLanguage } = useLocale();
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    setLocalError(errorMessage);
  }, [errorMessage, bill?.id]);

  const statusLabel = bill
    ? bill.status === "PAID"
      ? t("dashboard.paid")
      : bill.isOverdue
        ? t("dashboard.overdue")
        : bill.isDueSoon
          ? t("dashboard.dueSoon")
          : t("dashboard.pending")
    : "";

  return (
    <Modal
      isOpen={Boolean(bill)}
      onClose={onCancel}
      preventClose={isDeleting}
      title={t("billModal.deleteConfirmTitle")}
      description={
        bill
          ? t("billModal.deleteConfirmDesc", { title: bill.title })
          : undefined
      }
      maxWidthClass="max-w-md"
    >
      {bill && (
        <div className="px-6 py-4 flex flex-col gap-4">
          <dl className="rounded-lg border border-outline-variant bg-surface divide-y divide-outline-variant">
            <div className="px-4 py-3 flex items-center justify-between gap-3">
              <dt className="font-label text-label-md text-on-surface-variant">
                {t("billModal.deleteConfirmAmount")}
              </dt>
              <dd className="font-title text-title-md text-on-surface tabular-nums">
                {formatCurrency(bill.amount, currency, currentLanguage)}
              </dd>
            </div>
            <div className="px-4 py-3 flex items-center justify-between gap-3">
              <dt className="font-label text-label-md text-on-surface-variant">
                {t("billModal.deleteConfirmDue")}
              </dt>
              <dd className="font-body text-body-md text-on-surface tabular-nums">
                {formatUtcDate(bill.dueDate, currentLanguage)}
              </dd>
            </div>
            <div className="px-4 py-3 flex items-center justify-between gap-3">
              <dt className="font-label text-label-md text-on-surface-variant">
                {t("billModal.deleteConfirmCategory")}
              </dt>
              <dd>
                <Badge variant="neutral">
                  {t(`categories.${bill.category}`)}
                </Badge>
              </dd>
            </div>
            <div className="px-4 py-3 flex items-center justify-between gap-3">
              <dt className="font-label text-label-md text-on-surface-variant">
                {t("billModal.deleteConfirmStatus")}
              </dt>
              <dd>
                <Badge
                  variant={
                    bill.status === "PAID"
                      ? "success"
                      : bill.isOverdue
                        ? "error"
                        : bill.isDueSoon
                          ? "warning"
                          : "neutral"
                  }
                  withDot
                >
                  {statusLabel}
                </Badge>
              </dd>
            </div>
          </dl>

          <p className="font-body text-body-sm text-on-surface-variant">
            {t("billModal.deleteConfirmHint")}
          </p>

          {localError && (
            <div
              role="alert"
              className="flex items-center gap-2 px-3.5 py-2.5 rounded bg-error-container text-on-error-container"
            >
              <AlertCircle
                className="w-[18px] h-[18px] shrink-0"
                aria-hidden="true"
              />
              <span className="font-body text-body-sm">{localError}</span>
            </div>
          )}
        </div>
      )}

      <footer className="px-6 py-4 bg-surface border-t border-outline-variant flex items-center justify-end gap-3">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={isDeleting}
        >
          {t("common.cancel")}
        </Button>
        <Button
          type="button"
          variant="danger"
          isLoading={isDeleting}
          onClick={onConfirm}
        >
          {isDeleting ? t("billModal.deletingBill") : t("common.delete")}
        </Button>
      </footer>
    </Modal>
  );
}
