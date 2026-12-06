import type {
  ApiResponse,
  Bill,
  BillSummary,
  PayBillResult,
  UnpayBillResult,
} from "@/types/api";
import { apiClient } from "@/utils/apiClient";
import type {
  CreateBillPayload,
  ListBillsParams,
  UpdateBillPayload,
} from "../types/bill.types";

export async function listBills(params: ListBillsParams = {}): Promise<Bill[]> {
  const response = await apiClient.get<ApiResponse<Bill[]>>("/bills", {
    params,
  });
  return response.data.data;
}

export async function getBillSummary(
  month: number,
  year: number,
): Promise<BillSummary> {
  const response = await apiClient.get<ApiResponse<BillSummary>>(
    "/bills/summary",
    {
      params: { month, year },
    },
  );
  return response.data.data;
}

export async function createBill(payload: CreateBillPayload): Promise<Bill> {
  const response = await apiClient.post<ApiResponse<Bill>>("/bills", payload);
  return response.data.data;
}

export async function updateBill(
  id: string,
  payload: UpdateBillPayload,
): Promise<Bill> {
  const response = await apiClient.patch<ApiResponse<Bill>>(
    `/bills/${id}`,
    payload,
  );
  return response.data.data;
}

export async function deleteBill(id: string): Promise<void> {
  await apiClient.delete<ApiResponse<null>>(`/bills/${id}`);
}

export async function payBill(id: string): Promise<PayBillResult> {
  const response = await apiClient.patch<ApiResponse<PayBillResult>>(
    `/bills/${id}/pay`,
  );
  return response.data.data;
}

export async function unpayBill(id: string): Promise<UnpayBillResult> {
  const response = await apiClient.patch<ApiResponse<UnpayBillResult>>(
    `/bills/${id}/unpay`,
  );
  return response.data.data;
}
