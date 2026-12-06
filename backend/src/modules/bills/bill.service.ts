import { Bill, BillCategory, BillFrequency, BillStatus, Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { ApiError } from '../../utils/apiError';
import {
  computeBillFlags,
  getMonthRangeUTC,
  getNextCycleDueDate,
  getYearRangeUTC,
  roundCurrency,
  startOfTodayUTC,
} from '../../utils/dateHelpers';
import {
  BillSummaryQuery,
  CreateBillInput,
  GetBillsQuery,
  UpdateBillInput,
} from './bill.schema';

export interface FormattedBill {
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

export interface BillSummaryResponse {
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
    overdueBills: FormattedBill[];
    dueSoonBills: FormattedBill[];
  };
}

export function formatBill(bill: Bill, now = new Date()): FormattedBill {
  const { isOverdue, isDueSoon } = computeBillFlags(bill.status, bill.dueDate, now);

  return {
    id: bill.id,
    userId: bill.userId,
    title: bill.title,
    amount: Number(bill.amount.toString()),
    dueDate: bill.dueDate.toISOString(),
    frequency: bill.frequency,
    category: bill.category,
    status: bill.status,
    paidAt: bill.paidAt ? bill.paidAt.toISOString() : null,
    nextGeneratedBillId: bill.nextGeneratedBillId,
    receiptUrl: bill.receiptUrl,
    notes: bill.notes,
    isOverdue,
    isDueSoon,
    createdAt: bill.createdAt.toISOString(),
    updatedAt: bill.updatedAt.toISOString(),
  };
}

async function findOwnedBillOrThrow(billId: string, userId: string): Promise<Bill> {
  const bill = await prisma.bill.findUnique({
    where: { id: billId },
  });

  if (!bill) {
    throw new ApiError(404, 'Bill not found');
  }

  if (bill.userId !== userId) {
    throw new ApiError(403, 'You do not have permission to access this bill');
  }

  return bill;
}

export async function listBills(
  userId: string,
  filters: GetBillsQuery
): Promise<FormattedBill[]> {
  const now = new Date();
  const andConditions: Prisma.BillWhereInput[] = [{ userId }];

  if (filters.month !== undefined) {
    const targetYear = filters.year ?? now.getUTCFullYear();
    const { start, end } = getMonthRangeUTC(filters.month, targetYear);
    andConditions.push({ dueDate: { gte: start, lt: end } });
  } else if (filters.year !== undefined) {
    const { start, end } = getYearRangeUTC(filters.year);
    andConditions.push({ dueDate: { gte: start, lt: end } });
  }

  if (filters.status === 'OVERDUE') {
    andConditions.push({
      status: BillStatus.PENDING,
      dueDate: { lt: startOfTodayUTC(now) },
    });
  } else if (filters.status !== undefined) {
    andConditions.push({ status: filters.status });
  }

  if (filters.category !== undefined) {
    andConditions.push({ category: filters.category });
  }

  const bills = await prisma.bill.findMany({
    where: { AND: andConditions },
    orderBy: [{ dueDate: 'asc' }, { createdAt: 'asc' }],
  });

  return bills.map((bill) => formatBill(bill, now));
}

export async function createBill(
  userId: string,
  input: CreateBillInput
): Promise<FormattedBill> {
  const bill = await prisma.bill.create({
    data: {
      userId,
      title: input.title,
      amount: input.amount,
      dueDate: input.dueDate,
      frequency: input.frequency,
      category: input.category,
      notes: input.notes ?? null,
      receiptUrl: input.receiptUrl ?? null,
    },
  });

  return formatBill(bill);
}

export async function updateBill(
  userId: string,
  billId: string,
  input: UpdateBillInput
): Promise<FormattedBill> {
  await findOwnedBillOrThrow(billId, userId);

  const updated = await prisma.bill.update({
    where: { id: billId },
    data: {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.amount !== undefined ? { amount: input.amount } : {}),
      ...(input.dueDate !== undefined ? { dueDate: input.dueDate } : {}),
      ...(input.frequency !== undefined ? { frequency: input.frequency } : {}),
      ...(input.category !== undefined ? { category: input.category } : {}),
      ...(input.notes !== undefined ? { notes: input.notes } : {}),
      ...(input.receiptUrl !== undefined ? { receiptUrl: input.receiptUrl } : {}),
    },
  });

  return formatBill(updated);
}

export async function deleteBill(userId: string, billId: string): Promise<void> {
  await findOwnedBillOrThrow(billId, userId);

  await prisma.bill.delete({
    where: { id: billId },
  });
}

export async function payBill(
  userId: string,
  billId: string
): Promise<{ bill: FormattedBill; nextGeneratedBill: FormattedBill | null }> {
  return prisma.$transaction(async (tx) => {
    // Row lock prevents concurrent /pay calls from each creating a next-cycle bill
    const lockedRows = await tx.$queryRaw<Array<{ id: string }>>`
      SELECT id FROM "Bill" WHERE id = ${billId} FOR UPDATE
    `;

    if (lockedRows.length === 0) {
      throw new ApiError(404, 'Bill not found');
    }

    const bill = await tx.bill.findUnique({
      where: { id: billId },
    });

    if (!bill) {
      throw new ApiError(404, 'Bill not found');
    }

    if (bill.userId !== userId) {
      throw new ApiError(403, 'You do not have permission to access this bill');
    }

    // Idempotent no-op if already paid
    if (bill.status === BillStatus.PAID) {
      return {
        bill: formatBill(bill),
        nextGeneratedBill: null,
      };
    }

    const now = new Date();
    const isRecurring =
      bill.frequency === BillFrequency.MONTHLY || bill.frequency === BillFrequency.YEARLY;

    if (isRecurring && bill.nextGeneratedBillId === null) {
      const nextDueDate = getNextCycleDueDate(bill.dueDate, bill.frequency as 'MONTHLY' | 'YEARLY');

      // Explicit matching createdAt & updatedAt so /unpay can reliably detect unmodified auto-generated bills
      const nextBill = await tx.bill.create({
        data: {
          userId: bill.userId,
          title: bill.title,
          amount: bill.amount,
          dueDate: nextDueDate,
          frequency: bill.frequency,
          category: bill.category,
          status: BillStatus.PENDING,
          paidAt: null,
          receiptUrl: null,
          notes: bill.notes,
          createdAt: now,
          updatedAt: now,
        },
      });

      const updatedBill = await tx.bill.update({
        where: { id: bill.id },
        data: {
          status: BillStatus.PAID,
          paidAt: now,
          nextGeneratedBillId: nextBill.id,
        },
      });

      return {
        bill: formatBill(updatedBill, now),
        nextGeneratedBill: formatBill(nextBill, now),
      };
    }

    const updatedBill = await tx.bill.update({
      where: { id: bill.id },
      data: {
        status: BillStatus.PAID,
        paidAt: now,
      },
    });

    return {
      bill: formatBill(updatedBill, now),
      nextGeneratedBill: null,
    };
  });
}

export async function unpayBill(
  userId: string,
  billId: string
): Promise<{ bill: FormattedBill; deletedNextBillId: string | null }> {
  return prisma.$transaction(async (tx) => {
    // Lock paid bill (and its generated next bill, if any) before undo decisions
    const lockedRows = await tx.$queryRaw<
      Array<{ id: string; nextGeneratedBillId: string | null }>
    >`
      SELECT id, "nextGeneratedBillId" FROM "Bill" WHERE id = ${billId} FOR UPDATE
    `;

    if (lockedRows.length === 0) {
      throw new ApiError(404, 'Bill not found');
    }

    if (lockedRows[0].nextGeneratedBillId) {
      await tx.$queryRaw`
        SELECT id FROM "Bill" WHERE id = ${lockedRows[0].nextGeneratedBillId} FOR UPDATE
      `;
    }

    const bill = await tx.bill.findUnique({
      where: { id: billId },
      include: {
        nextGeneratedBill: true,
      },
    });

    if (!bill) {
      throw new ApiError(404, 'Bill not found');
    }

    if (bill.userId !== userId) {
      throw new ApiError(403, 'You do not have permission to access this bill');
    }

    // Idempotent no-op if already pending
    if (bill.status === BillStatus.PENDING) {
      return {
        bill: formatBill(bill),
        deletedNextBillId: null,
      };
    }

    let deletedNextBillId: string | null = null;
    let shouldUnlinkNextBill = false;

    if (bill.nextGeneratedBill) {
      const nextBill = bill.nextGeneratedBill;
      const isUnmodified =
        nextBill.status === BillStatus.PENDING &&
        nextBill.updatedAt.getTime() === nextBill.createdAt.getTime() &&
        nextBill.nextGeneratedBillId === null;

      if (isUnmodified) {
        await tx.bill.delete({
          where: { id: nextBill.id },
        });
        deletedNextBillId = nextBill.id;
        shouldUnlinkNextBill = true;
      }
    }

    const updatedBill = await tx.bill.update({
      where: { id: bill.id },
      data: {
        status: BillStatus.PENDING,
        paidAt: null,
        ...(shouldUnlinkNextBill ? { nextGeneratedBillId: null } : {}),
      },
    });

    return {
      bill: formatBill(updatedBill),
      deletedNextBillId,
    };
  });
}

export async function getSummary(
  userId: string,
  query: BillSummaryQuery
): Promise<BillSummaryResponse> {
  const now = new Date();
  const month = query.month ?? now.getUTCMonth() + 1;
  const year = query.year ?? now.getUTCFullYear();

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      currency: true,
      monthlyBudget: true,
    },
  });

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const { start, end } = getMonthRangeUTC(month, year);
  const today = startOfTodayUTC(now);
  const dueSoonUpperBound = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000);

  const [monthBills, alertBills] = await Promise.all([
    prisma.bill.findMany({
      where: {
        userId,
        dueDate: { gte: start, lt: end },
      },
    }),
    prisma.bill.findMany({
      where: {
        userId,
        status: BillStatus.PENDING,
        dueDate: { lt: dueSoonUpperBound },
      },
      orderBy: [{ dueDate: 'asc' }, { createdAt: 'asc' }],
    }),
  ]);

  let totalRaw = 0;
  let paidRaw = 0;

  for (const bill of monthBills) {
    const amount = Number(bill.amount.toString());
    totalRaw += amount;
    if (bill.status === BillStatus.PAID) {
      paidRaw += amount;
    }
  }

  const totalAmount = roundCurrency(totalRaw);
  const paidAmount = roundCurrency(paidRaw);
  const remainingAmount = roundCurrency(totalAmount - paidAmount);

  const monthlyBudget =
    user.monthlyBudget !== null ? Number(user.monthlyBudget.toString()) : null;

  let remainingBudget: number | null = null;
  let isOverBudget = false;
  let overBudgetAmount = 0;

  if (monthlyBudget !== null) {
    remainingBudget = roundCurrency(monthlyBudget - totalAmount);
    isOverBudget = totalAmount > monthlyBudget;
    overBudgetAmount = isOverBudget ? roundCurrency(totalAmount - monthlyBudget) : 0;
  }

  const overdueBills: FormattedBill[] = [];
  const dueSoonBills: FormattedBill[] = [];

  for (const bill of alertBills) {
    const formatted = formatBill(bill, now);
    if (formatted.isOverdue) {
      overdueBills.push(formatted);
    } else if (formatted.isDueSoon) {
      dueSoonBills.push(formatted);
    }
  }

  return {
    month,
    year,
    currency: user.currency,
    totalAmount,
    paidAmount,
    remainingAmount,
    monthlyBudget,
    remainingBudget,
    isOverBudget,
    overBudgetAmount,
    alerts: {
      overdueCount: overdueBills.length,
      dueSoonCount: dueSoonBills.length,
      overdueBills,
      dueSoonBills,
    },
  };
}
