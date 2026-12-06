import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Info } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button, Modal } from "@/components/ui";
import { useLocale } from "@/hooks/useLocale";
import type { Bill } from "@/types/api";
import { extractApiError } from "@/utils/apiClient";
import { toDateInputValue } from "@/utils/formatters";
import { parseMoneyInput } from "@/utils/numericInput";
import {
  useCreateBillMutation,
  useUpdateBillMutation,
} from "../hooks/useBills";
import {
  BILL_CATEGORIES,
  BILL_FREQUENCIES,
  createBillFormSchema,
  type BillFormValues,
} from "../types/bill.types";

interface AddEditBillModalProps {
  isOpen: boolean;
  onClose: () => void;
  billToEdit: Bill | null;
  currency: string;
  defaultMonth: number;
  defaultYear: number;
}

function getDefaultDueDate(month: number, year: number): string {
  const now = new Date();
  if (now.getUTCMonth() + 1 === month && now.getUTCFullYear() === year) {
    return now.toISOString().slice(0, 10);
  }
  const mm = String(month).padStart(2, "0");
  return `${year}-${mm}-01`;
}

export function AddEditBillModal({
  isOpen,
  onClose,
  billToEdit,
  currency,
  defaultMonth,
  defaultYear,
}: AddEditBillModalProps) {
  const { t } = useLocale();
  const [apiError, setApiError] = useState<string | null>(null);

  const createMutation = useCreateBillMutation();
  const updateMutation = useUpdateBillMutation();

  const isEditing = Boolean(billToEdit);
  const isSubmitting = createMutation.isPending || updateMutation.isPending;
  const billFormSchema = useMemo(() => createBillFormSchema(t), [t]);

  const form = useForm<BillFormValues>({
    resolver: zodResolver(billFormSchema),
    defaultValues: {
      title: "",
      amount: "",
      category: "UTILITIES",
      dueDate: getDefaultDueDate(defaultMonth, defaultYear),
      frequency: "MONTHLY",
      notes: "",
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    setApiError(null);

    if (billToEdit) {
      form.reset({
        title: billToEdit.title,
        amount: billToEdit.amount.toFixed(2),
        category: billToEdit.category,
        dueDate: toDateInputValue(billToEdit.dueDate),
        frequency: billToEdit.frequency,
        notes: billToEdit.notes ?? "",
      });
    } else {
      form.reset({
        title: "",
        amount: "",
        category: "UTILITIES",
        dueDate: getDefaultDueDate(defaultMonth, defaultYear),
        frequency: "MONTHLY",
        notes: "",
      });
    }
  }, [isOpen, billToEdit, defaultMonth, defaultYear, form]);

  const frequency = form.watch("frequency");

  const onSubmit = async (values: BillFormValues) => {
    setApiError(null);
    const amount = parseMoneyInput(values.amount);
    if (amount === null) {
      form.setError("amount", { message: t("validation.amountPositive") });
      return;
    }

    const payload = {
      title: values.title,
      amount,
      category: values.category,
      dueDate: values.dueDate,
      frequency: values.frequency,
      notes: values.notes.trim() === "" ? null : values.notes.trim(),
    };

    try {
      if (billToEdit) {
        await updateMutation.mutateAsync({ id: billToEdit.id, payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      onClose();
    } catch (error) {
      setApiError(extractApiError(error).message);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      preventClose={isSubmitting}
      title={isEditing ? t("billModal.editTitle") : t("billModal.addTitle")}
      description={t("billModal.subtitle")}
    >
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <div className="p-6 flex flex-col gap-4">
          {apiError && (
            <div
              role="alert"
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded bg-error-container border border-error/30 text-on-error-container"
            >
              <AlertCircle className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              <span className="font-body text-body-sm">{apiError}</span>
            </div>
          )}

          {/* Bill Title */}
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              {t("billModal.titleLabel")}
            </span>
            <input
              type="text"
              placeholder={t("billModal.titlePlaceholder")}
              {...form.register("title")}
              className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
            {form.formState.errors.title && (
              <span className="font-body text-body-sm text-on-error-container">
                {form.formState.errors.title.message}
              </span>
            )}
          </label>

          {/* Amount & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                {t("billModal.amountLabel")}
              </span>
              <div className="relative flex items-center">
                <input
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder="0.00"
                  {...form.register("amount")}
                  className="w-full ps-3.5 pe-14 py-2.5 rounded bg-surface-container border border-outline-variant text-body-md text-on-surface tabular-nums placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
                <span className="absolute end-3 font-label text-label-md text-on-surface-variant pointer-events-none">
                  {currency}
                </span>
              </div>
              {form.formState.errors.amount && (
                <span className="font-body text-body-sm text-on-error-container">
                  {form.formState.errors.amount.message}
                </span>
              )}
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                {t("billModal.categoryLabel")}
              </span>
              <select
                {...form.register("category")}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              >
                {BILL_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {t(`categories.${category}`)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Due Date & Recurrence */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                {t("billModal.dueDateLabel")}
              </span>
              <input
                type="date"
                {...form.register("dueDate")}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-body-md text-on-surface tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
              {form.formState.errors.dueDate && (
                <span className="font-body text-body-sm text-on-error-container">
                  {form.formState.errors.dueDate.message}
                </span>
              )}
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                {t("billModal.frequencyLabel")}
              </span>
              <select
                {...form.register("frequency")}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              >
                {BILL_FREQUENCIES.map((freq) => (
                  <option key={freq} value={freq}>
                    {t(`frequencies.${freq}`)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Recurring Bill Helper Callout */}
          {frequency !== "ONE_TIME" && (
            <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded bg-primary-container text-on-primary-container">
              <Info
                className="w-[18px] h-[18px] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <p className="font-body text-body-sm">
                {t("billModal.recurringInfo")}
              </p>
            </div>
          )}

          {/* Notes */}
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              {t("billModal.notesLabel")}
            </span>
            <textarea
              rows={2}
              placeholder={t("billModal.notesPlaceholder")}
              {...form.register("notes")}
              className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </label>
        </div>

        {/* Footer */}
        <footer className="px-6 py-4 bg-surface border-t border-outline-variant flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={isSubmitting}
          >
            {t("common.cancel")}
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            {isSubmitting
              ? t("billModal.savingBill")
              : t("billModal.saveBill")}
          </Button>
        </footer>
      </form>
    </Modal>
  );
}
