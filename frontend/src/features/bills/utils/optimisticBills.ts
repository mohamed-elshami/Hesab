import type { Bill, BillStatus, BillSummary } from "@/types/api";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export interface OptimisticBillsState {
  bills: Bill[];
  summary: BillSummary | undefined;
}

export type OptimisticBillAction =
  | { type: "PAY"; id: string }
  | { type: "UNPAY"; id: string }
  | { type: "DELETE"; id: string };

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function computeUtcBillFlags(
  status: BillStatus,
  dueDateIso: string,
): { isOverdue: boolean; isDueSoon: boolean } {
  if (status === "PAID") {
    return { isOverdue: false, isDueSoon: false };
  }

  const now = new Date();
  const todayUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  const due = new Date(dueDateIso);
  if (Number.isNaN(due.getTime())) {
    return { isOverdue: false, isDueSoon: false };
  }

  const dueUtc = Date.UTC(
    due.getUTCFullYear(),
    due.getUTCMonth(),
    due.getUTCDate(),
  );
  const daysUntilDue = Math.round((dueUtc - todayUtc) / MS_PER_DAY);

  return {
    isOverdue: daysUntilDue < 0,
    isDueSoon: daysUntilDue >= 0 && daysUntilDue < 3,
  };
}

export function applyOptimisticBillAction(
  state: OptimisticBillsState,
  action: OptimisticBillAction,
): OptimisticBillsState {
  const target = state.bills.find((b) => b.id === action.id);
  if (!target) {
    return state;
  }

  if (action.type === "PAY") {
    if (target.status === "PAID") return state;

    const nowIso = new Date().toISOString();
    const nextBills = state.bills.map((bill) =>
      bill.id === action.id
        ? {
            ...bill,
            status: "PAID" as const,
            paidAt: nowIso,
            isOverdue: false,
            isDueSoon: false,
          }
        : bill,
    );

    if (!state.summary) {
      return { bills: nextBills, summary: undefined };
    }

    const paidAmount = roundCurrency(state.summary.paidAmount + target.amount);
    const remainingAmount = roundCurrency(
      Math.max(0, state.summary.totalAmount - paidAmount),
    );
    const overdueBills = state.summary.alerts.overdueBills.filter(
      (b) => b.id !== target.id,
    );
    const dueSoonBills = state.summary.alerts.dueSoonBills.filter(
      (b) => b.id !== target.id,
    );

    return {
      bills: nextBills,
      summary: {
        ...state.summary,
        paidAmount,
        remainingAmount,
        alerts: {
          overdueCount: target.isOverdue
            ? Math.max(0, state.summary.alerts.overdueCount - 1)
            : state.summary.alerts.overdueCount,
          dueSoonCount: target.isDueSoon
            ? Math.max(0, state.summary.alerts.dueSoonCount - 1)
            : state.summary.alerts.dueSoonCount,
          overdueBills,
          dueSoonBills,
        },
      },
    };
  }

  if (action.type === "UNPAY") {
    if (target.status === "PENDING") return state;

    const flags = computeUtcBillFlags("PENDING", target.dueDate);
    const revertedBill: Bill = {
      ...target,
      status: "PENDING",
      paidAt: null,
      ...flags,
    };

    const nextBills = state.bills.map((bill) =>
      bill.id === action.id ? revertedBill : bill,
    );

    if (!state.summary) {
      return { bills: nextBills, summary: undefined };
    }

    const paidAmount = roundCurrency(
      Math.max(0, state.summary.paidAmount - target.amount),
    );
    const remainingAmount = roundCurrency(
      Math.max(0, state.summary.totalAmount - paidAmount),
    );

    return {
      bills: nextBills,
      summary: {
        ...state.summary,
        paidAmount,
        remainingAmount,
        alerts: {
          overdueCount: flags.isOverdue
            ? state.summary.alerts.overdueCount + 1
            : state.summary.alerts.overdueCount,
          dueSoonCount: flags.isDueSoon
            ? state.summary.alerts.dueSoonCount + 1
            : state.summary.alerts.dueSoonCount,
          overdueBills: flags.isOverdue
            ? [...state.summary.alerts.overdueBills, revertedBill]
            : state.summary.alerts.overdueBills,
          dueSoonBills: flags.isDueSoon
            ? [...state.summary.alerts.dueSoonBills, revertedBill]
            : state.summary.alerts.dueSoonBills,
        },
      },
    };
  }

  // DELETE
  const nextBills = state.bills.filter((bill) => bill.id !== action.id);
  if (!state.summary) {
    return { bills: nextBills, summary: undefined };
  }

  const totalAmount = roundCurrency(
    Math.max(0, state.summary.totalAmount - target.amount),
  );
  const paidAmount =
    target.status === "PAID"
      ? roundCurrency(Math.max(0, state.summary.paidAmount - target.amount))
      : state.summary.paidAmount;
  const remainingAmount = roundCurrency(Math.max(0, totalAmount - paidAmount));

  const budget = state.summary.monthlyBudget;
  const remainingBudget =
    budget !== null ? roundCurrency(budget - totalAmount) : null;
  const isOverBudget = budget !== null ? totalAmount > budget : false;
  const overBudgetAmount =
    budget !== null && isOverBudget
      ? roundCurrency(totalAmount - budget)
      : 0;

  return {
    bills: nextBills,
    summary: {
      ...state.summary,
      totalAmount,
      paidAmount,
      remainingAmount,
      remainingBudget,
      isOverBudget,
      overBudgetAmount,
      alerts: {
        overdueCount: target.isOverdue
          ? Math.max(0, state.summary.alerts.overdueCount - 1)
          : state.summary.alerts.overdueCount,
        dueSoonCount: target.isDueSoon
          ? Math.max(0, state.summary.alerts.dueSoonCount - 1)
          : state.summary.alerts.dueSoonCount,
        overdueBills: state.summary.alerts.overdueBills.filter(
          (b) => b.id !== target.id,
        ),
        dueSoonBills: state.summary.alerts.dueSoonBills.filter(
          (b) => b.id !== target.id,
        ),
      },
    },
  };
}
