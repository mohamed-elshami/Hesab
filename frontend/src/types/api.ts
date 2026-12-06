export interface ApiValidationError {
  field: string;
  message: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
  errors: ApiValidationError[];
}

export type BillFrequency = "ONE_TIME" | "MONTHLY" | "YEARLY";
export type BillCategory =
  | "HOUSING"
  | "UTILITIES"
  | "SUBSCRIPTIONS"
  | "LOANS"
  | "OTHER";
export type BillStatus = "PENDING" | "PAID";

export interface User {
  id: string;
  name: string;
  email: string;
  currency: string;
  monthlyBudget: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuthPayload {
  user: User;
  token: string;
}

export interface Bill {
  id: string;
  userId: string;
  title: string;
  amount: number;
  dueDate: string;
  frequency: BillFrequency;
  category: BillCategory;
  status: BillStatus;
  paidAt: string | null;
  nextGeneratedBillId: string | null;
  receiptUrl: string | null;
  notes: string | null;
  isOverdue: boolean;
  isDueSoon: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PayBillResult {
  bill: Bill;
  nextGeneratedBill: Bill | null;
}

export interface UnpayBillResult {
  bill: Bill;
  deletedNextBillId: string | null;
}

export interface BillSummary {
  month: number;
  year: number;
  currency: string;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  monthlyBudget: number | null;
  remainingBudget: number | null;
  isOverBudget: boolean;
  overBudgetAmount: number;
  alerts: {
    overdueCount: number;
    dueSoonCount: number;
    overdueBills: Bill[];
    dueSoonBills: Bill[];
  };
}
