import { Calendar, Pencil, Repeat, Trash2 } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { useLocale } from "@/hooks/useLocale";
import type { Bill } from "@/types/api";
import { formatCurrency, formatUtcDate } from "@/utils/formatters";

interface BillRowProps {
  bill: Bill;
  currency: string;
  isPaying: boolean;
  isUnpaying: boolean;
  onPay: (id: string) => void;
  onUnpay: (id: string) => void;
  onEdit: (bill: Bill) => void;
  onDelete: (bill: Bill) => void;
}

export function BillRow({
  bill,
  currency,
  isPaying,
  isUnpaying,
  onPay,
  onUnpay,
  onEdit,
  onDelete,
}: BillRowProps) {
  const { t, currentLanguage } = useLocale();

  const dueDateColor =
    bill.isOverdue
      ? "text-on-error-container"
      : bill.isDueSoon
        ? "text-on-warning-container"
        : "text-on-surface-variant";

  const renderStatusBadge = () => {
    if (bill.status === "PAID") {
      return (
        <Badge variant="success" withDot>
          {t("dashboard.paid")}
        </Badge>
      );
    }
    if (bill.isOverdue) {
      return (
        <Badge variant="error" withDot>
          {t("dashboard.overdue")}
        </Badge>
      );
    }
    if (bill.isDueSoon) {
      return (
        <Badge variant="warning" withDot>
          {t("dashboard.dueSoon")}
        </Badge>
      );
    }
    return <Badge variant="neutral">{t("dashboard.pending")}</Badge>;
  };

  return (
    <tr className="hover:bg-surface transition-colors duration-state-change">
      <td className="px-4 py-3.5">
        <div className="flex flex-col">
          <span className="font-title text-title-md text-on-surface">
            {bill.title}
          </span>
          {bill.notes && (
            <span className="font-body text-body-sm text-on-surface-variant">
              {bill.notes}
            </span>
          )}
        </div>
      </td>

      <td className="px-4 py-3.5">
        <Badge variant="neutral">{t(`categories.${bill.category}`)}</Badge>
      </td>

      <td className={`px-4 py-3.5 ${dueDateColor}`}>
        <span className="font-body text-body-md tabular-nums whitespace-nowrap">
          {formatUtcDate(bill.dueDate, currentLanguage)}
        </span>
      </td>

      <td className="px-4 py-3.5">
        <span className="inline-flex items-center gap-1.5 text-on-surface-variant">
          {bill.frequency === "ONE_TIME" ? (
            <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <Repeat className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span className="font-label text-label-md">
            {t(`frequencies.${bill.frequency}`)}
          </span>
        </span>
      </td>

      <td className="px-4 py-3.5 text-end">
        <span className="font-title text-title-md text-on-surface tabular-nums whitespace-nowrap">
          {formatCurrency(bill.amount, currency, currentLanguage)}
        </span>
      </td>

      <td className="px-4 py-3.5">{renderStatusBadge()}</td>

      <td className="px-4 py-3.5">
        <div className="flex items-center justify-end gap-1.5">
          {bill.status === "PAID" ? (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              isLoading={isUnpaying}
              disabled={isPaying || isUnpaying}
              title={t("dashboard.unpayTooltip")}
              onClick={() => onUnpay(bill.id)}
              className="text-on-surface-variant hover:text-on-surface"
            >
              {isUnpaying ? t("dashboard.unpaying") : t("dashboard.unpay")}
            </Button>
          ) : (
            <Button
              type="button"
              variant="primary"
              size="sm"
              isLoading={isPaying}
              disabled={isPaying || isUnpaying}
              onClick={() => onPay(bill.id)}
              className="whitespace-nowrap"
            >
              {isPaying
                ? t("dashboard.markingPaid")
                : t("dashboard.markAsPaid")}
            </Button>
          )}

          <button
            type="button"
            onClick={() => onEdit(bill)}
            disabled={isPaying || isUnpaying}
            aria-label={`${t("common.edit")} ${bill.title}`}
            className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Pencil className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onDelete(bill)}
            disabled={isPaying || isUnpaying}
            aria-label={`${t("common.delete")} ${bill.title}`}
            className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:text-on-error-container hover:bg-error-container transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Trash2 className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>
      </td>
    </tr>
  );
}
