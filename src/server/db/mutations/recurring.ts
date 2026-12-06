import { and, eq, isNull, lt, or } from "drizzle-orm";
import { db } from "@/server/db";
import { recurringTransactions, transactions, userPreferences } from "@/server/db/schema";
import { nextOccurrence, type RecurrenceFrequency } from "@/lib/recurrence";

export type RecurringInput = {
  type: "income" | "expense" | "transfer";
  amount: number;
  description?: string;
  categoryId?: string;
  fromAccountId?: string;
  toAccountId?: string;
  frequency: RecurrenceFrequency;
  interval: number;
  nextDueAt: Date;
  autoPost: boolean;
};

export async function createRecurringTransaction(userId: string, data: RecurringInput) {
  const [created] = await db.insert(recurringTransactions).values({ userId, ...data }).returning();
  return created;
}

export async function updateRecurringTransaction(
  id: string,
  userId: string,
  data: Partial<Pick<RecurringInput, "description" | "categoryId" | "fromAccountId" | "toAccountId" | "frequency" | "interval" | "nextDueAt" | "autoPost">> & { isActive?: boolean },
) {
  const [updated] = await db.update(recurringTransactions)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(recurringTransactions.id, id), eq(recurringTransactions.userId, userId)))
    .returning();
  return updated ?? null;
}

export async function deleteRecurringTransaction(id: string, userId: string) {
  const [removed] = await db.delete(recurringTransactions)
    .where(and(eq(recurringTransactions.id, id), eq(recurringTransactions.userId, userId)))
    .returning();
  return removed ?? null;
}

function dateKey(date: Date, timezone: string) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export async function postRecurringNow(id: string, userId: string) {
  const [rule] = await db.select().from(recurringTransactions)
    .where(and(eq(recurringTransactions.id, id), eq(recurringTransactions.userId, userId)))
    .limit(1);
  if (!rule) return null;

  const now = new Date();
  const [preference] = await db.select({ timezone: userPreferences.timezone })
    .from(userPreferences).where(eq(userPreferences.userId, userId)).limit(1);
  const timezone = preference?.timezone ?? "Asia/Jakarta";
  const occurrenceKey = `${rule.id}:${dateKey(now, timezone)}`;
  await db.insert(transactions).values({
    userId,
    amount: rule.amount,
    description: rule.description,
    categoryId: rule.categoryId,
    type: rule.type,
    fromAccountId: rule.fromAccountId,
    toAccountId: rule.toAccountId,
    date: now,
    recurringId: rule.id,
    recurrenceKey: occurrenceKey,
  }).onConflictDoNothing();

  let nextDueAt = new Date(rule.nextDueAt);
  let count = 0;
  do {
    nextDueAt = nextOccurrence(nextDueAt, rule.frequency, rule.interval);
    count += 1;
  } while (nextDueAt <= now && count < 24);

  const [updated] = await db.update(recurringTransactions).set({
    lastRunAt: now,
    nextDueAt,
    updatedAt: now,
  }).where(and(eq(recurringTransactions.id, id), eq(recurringTransactions.userId, userId))).returning();
  return updated ?? null;
}

export async function processRecurringTransactions(userId: string) {
  const now = new Date();
  const throttleBefore = new Date(now.getTime() - 60 * 60 * 1000);
  await db.insert(userPreferences).values({ userId }).onConflictDoNothing();
  const [claim] = await db.update(userPreferences)
    .set({ recurringCheckedAt: now, updatedAt: now })
    .where(and(
      eq(userPreferences.userId, userId),
      or(isNull(userPreferences.recurringCheckedAt), lt(userPreferences.recurringCheckedAt, throttleBefore)),
    ))
    .returning({ userId: userPreferences.userId });
  if (!claim) return;

  const [preference] = await db.select({ timezone: userPreferences.timezone })
    .from(userPreferences).where(eq(userPreferences.userId, userId)).limit(1);
  const timezone = preference?.timezone ?? "Asia/Jakarta";
  const dueRules = await db.select().from(recurringTransactions).where(and(
    eq(recurringTransactions.userId, userId),
    eq(recurringTransactions.isActive, true),
    eq(recurringTransactions.autoPost, true),
    lt(recurringTransactions.nextDueAt, new Date(now.getTime() + 1)),
  ));

  for (const rule of dueRules) {
    let occurrence = new Date(rule.nextDueAt);
    let postedCount = 0;
    try {
      while (occurrence <= now && postedCount < 24) {
        const recurrenceKey = `${rule.id}:${dateKey(occurrence, timezone)}`;
        await db.insert(transactions).values({
          userId,
          amount: rule.amount,
          description: rule.description,
          categoryId: rule.categoryId,
          type: rule.type,
          fromAccountId: rule.fromAccountId,
          toAccountId: rule.toAccountId,
          date: occurrence,
          recurringId: rule.id,
          recurrenceKey,
        }).onConflictDoNothing();
        occurrence = nextOccurrence(occurrence, rule.frequency, rule.interval);
        postedCount += 1;
      }
      if (postedCount > 0) {
        await db.update(recurringTransactions).set({
          lastRunAt: now,
          nextDueAt: occurrence,
          updatedAt: now,
        }).where(and(eq(recurringTransactions.id, rule.id), eq(recurringTransactions.userId, userId)));
      }
    } catch (error) {
      console.error(`Could not process recurring rule ${rule.id}:`, error);
    }
  }
}
