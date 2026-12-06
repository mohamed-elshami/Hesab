import { BillStatus } from '@prisma/client';
import { addMonths, addYears } from 'date-fns';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function startOfDayUTC(date: Date): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  );
}

export function startOfTodayUTC(now = new Date()): Date {
  return startOfDayUTC(now);
}

export function getMonthRangeUTC(month: number, year: number): { start: Date; end: Date } {
  return {
    start: new Date(Date.UTC(year, month - 1, 1)),
    end: new Date(Date.UTC(year, month, 1)),
  };
}

export function getYearRangeUTC(year: number): { start: Date; end: Date } {
  return {
    start: new Date(Date.UTC(year, 0, 1)),
    end: new Date(Date.UTC(year + 1, 0, 1)),
  };
}

/**
 * Advances a UTC due date by 1 month or 1 year using date-fns end-of-month clamping
 * (e.g., Jan 31 -> Feb 28/29) without local-timezone or DST drift.
 */
export function getNextCycleDueDate(
  dueDate: Date,
  frequency: 'MONTHLY' | 'YEARLY'
): Date {
  const localNoonProxy = new Date(
    dueDate.getUTCFullYear(),
    dueDate.getUTCMonth(),
    dueDate.getUTCDate(),
    12,
    0,
    0,
    0
  );

  const shifted =
    frequency === 'MONTHLY'
      ? addMonths(localNoonProxy, 1)
      : addYears(localNoonProxy, 1);

  return new Date(
    Date.UTC(
      shifted.getFullYear(),
      shifted.getMonth(),
      shifted.getDate(),
      dueDate.getUTCHours(),
      dueDate.getUTCMinutes(),
      dueDate.getUTCSeconds(),
      dueDate.getUTCMilliseconds()
    )
  );
}

export function computeBillFlags(
  status: BillStatus,
  dueDate: Date,
  now = new Date()
): { isOverdue: boolean; isDueSoon: boolean } {
  if (status === BillStatus.PAID) {
    return { isOverdue: false, isDueSoon: false };
  }

  const today = startOfTodayUTC(now);
  const dueDay = startOfDayUTC(dueDate);
  const daysUntilDue = Math.round((dueDay.getTime() - today.getTime()) / MS_PER_DAY);

  return {
    isOverdue: daysUntilDue < 0,
    isDueSoon: daysUntilDue >= 0 && daysUntilDue < 3,
  };
}

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
