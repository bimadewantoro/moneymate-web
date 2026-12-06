import { and, asc, eq, gte, lte } from "drizzle-orm";
import { db } from "@/server/db";
import { recurringTransactions } from "@/server/db/schema";

export function getRecurringTransactions(userId: string) {
  return db
    .select()
    .from(recurringTransactions)
    .where(eq(recurringTransactions.userId, userId))
    .orderBy(asc(recurringTransactions.nextDueAt));
}

export function getUpcomingRecurringTransactions(userId: string, start: Date, end: Date) {
  return db
    .select()
    .from(recurringTransactions)
    .where(and(
      eq(recurringTransactions.userId, userId),
      eq(recurringTransactions.isActive, true),
      gte(recurringTransactions.nextDueAt, start),
      lte(recurringTransactions.nextDueAt, end),
    ))
    .orderBy(asc(recurringTransactions.nextDueAt));
}
