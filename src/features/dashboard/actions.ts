"use server";

import { auth } from "@/auth";
import { getSpendingCalendar } from "@/server/db/queries/analytics";

export async function getSpendingCalendarForMonth(year: number, monthIndex: number) {
  if (!Number.isInteger(year) || year < 1900 || !Number.isInteger(monthIndex) || monthIndex < 0 || monthIndex > 11) {
    throw new Error("Choose a valid month.");
  }

  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Please sign in again to review your spending.");
  }

  const now = new Date();
  if (year > now.getFullYear()) {
    throw new Error("Future months are not available yet.");
  }
  const requestedMonth = new Date(year, monthIndex, 1);
  const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  if (requestedMonth > currentMonth) {
    throw new Error("Future months are not available yet.");
  }

  const calendar = await getSpendingCalendar(session.user.id, requestedMonth);
  return {
    days: calendar.days,
    monthKey: calendar.monthKey,
    currentMonthKey: calendar.currentMonthKey,
    firstWeekday: calendar.firstWeekday,
    daysInMonth: calendar.daysInMonth,
  };
}
