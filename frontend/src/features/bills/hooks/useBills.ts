import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "@/features/auth";
import { useLocale } from "@/hooks/useLocale";
import { extractApiError } from "@/utils/apiClient";
import {
  createBill,
  deleteBill,
  getBillSummary,
  listBills,
  payBill,
  unpayBill,
  updateBill,
} from "../services/bill.service";
import type {
  CreateBillPayload,
  UpdateBillPayload,
} from "../types/bill.types";

export function useBillsQuery(month: number, year: number) {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ["bills", "list", month, year],
    queryFn: () => listBills({ month, year }),
    enabled: isAuthenticated,
    placeholderData: keepPreviousData,
  });
}

export function useBillSummaryQuery(month: number, year: number) {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ["bills", "summary", month, year],
    queryFn: () => getBillSummary(month, year),
    enabled: isAuthenticated,
    placeholderData: keepPreviousData,
  });
}

export function useCreateBillMutation() {
  const queryClient = useQueryClient();
  const { t } = useLocale();

  return useMutation({
    mutationFn: (payload: CreateBillPayload) => createBill(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["bills"] });
      toast.success(t("billModal.createSuccess"));
    },
    onError: (error) => {
      toast.error(extractApiError(error).message);
    },
  });
}

export function useUpdateBillMutation() {
  const queryClient = useQueryClient();
  const { t } = useLocale();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateBillPayload }) =>
      updateBill(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["bills"] });
      toast.success(t("billModal.updateSuccess"));
    },
    onError: (error) => {
      toast.error(extractApiError(error).message);
    },
  });
}

export function useDeleteBillMutation() {
  const queryClient = useQueryClient();
  const { t } = useLocale();

  return useMutation({
    mutationFn: (id: string) => deleteBill(id),
    onSuccess: async () => {
      toast.success(t("billModal.deleteSuccess"));
      await queryClient.invalidateQueries({ queryKey: ["bills"] });
    },
    // Errors are surfaced in DeleteBillModal so the user can retry without losing context.
  });
}

export function usePayBillMutation() {
  const queryClient = useQueryClient();
  const { t } = useLocale();

  return useMutation({
    mutationFn: (id: string) => payBill(id),
    onSuccess: async (result) => {
      toast.success(
        result.nextGeneratedBill
          ? t("billModal.paySuccessRecurring")
          : t("billModal.paySuccess"),
      );
      await queryClient.invalidateQueries({ queryKey: ["bills"] });
    },
    onError: (error) => {
      toast.error(extractApiError(error).message);
    },
  });
}

export function useUnpayBillMutation() {
  const queryClient = useQueryClient();
  const { t } = useLocale();

  return useMutation({
    mutationFn: (id: string) => unpayBill(id),
    onSuccess: async (result) => {
      // Next-cycle bill kept when it was modified after auto-generation.
      if (result.bill.nextGeneratedBillId && !result.deletedNextBillId) {
        toast.warning(t("billModal.unpayPartialSuccess"));
      } else {
        toast.success(t("billModal.unpaySuccess"));
      }
      await queryClient.invalidateQueries({ queryKey: ["bills"] });
    },
    onError: (error) => {
      toast.error(extractApiError(error).message);
    },
  });
}
