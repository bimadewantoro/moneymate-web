"use server";

import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { type Result, ok, okVoid, err } from "@/types";
import { createRecurringTransaction, deleteRecurringTransaction, postRecurringNow, updateRecurringTransaction } from "@/server/db/mutations/recurring";
import { getActiveFinanceAccounts } from "@/server/db/queries/accounts";
import { getActiveCategories } from "@/server/db/queries/categories";
import type { RecurrenceFrequency } from "@/lib/recurrence";
import type { recurringTransactions } from "@/server/db/schema";

const FREQUENCIES = ["daily", "weekly", "monthly", "yearly"] as const;

export async function createRecurringAction(formData: FormData): Promise<Result<typeof recurringTransactions.$inferSelect>> {
  const session = await auth();
  if (!session?.user?.id) return err("Unauthorized");

  const type = formData.get("type");
  const amount = Number(formData.get("amount"));
  const frequency = formData.get("frequency");
  const interval = Number(formData.get("interval") || 1);
  const nextDueAt = new Date(String(formData.get("nextDueAt") || ""));
  const fromAccountId = String(formData.get("fromAccountId") || "");
  const toAccountId = String(formData.get("toAccountId") || "");
  const categoryId = String(formData.get("categoryId") || "");
  if (!FREQUENCIES.includes(frequency as RecurrenceFrequency)) return err("Choose a valid repeat schedule");
  if (!Number.isFinite(amount) || amount <= 0) return err("Amount must be greater than zero");
  if (!Number.isInteger(interval) || interval < 1 || interval > 365) return err("Repeat interval must be between 1 and 365");
  if (Number.isNaN(nextDueAt.getTime())) return err("Choose the next date");
  if (type !== "income" && type !== "expense" && type !== "transfer") return err("Choose a valid transaction type");
  if ((type === "expense" || type === "transfer") && !fromAccountId) return err("Choose a source pocket");
  if ((type === "income" || type === "transfer") && !toAccountId) return err("Choose a destination pocket");
  if (type === "transfer" && fromAccountId === toAccountId) return err("Choose two different pockets");

  const [accounts, categories] = await Promise.all([
    getActiveFinanceAccounts(session.user.id),
    getActiveCategories(session.user.id),
  ]);
  const accountIds = new Set(accounts.map((account) => account.id));
  if ((fromAccountId && !accountIds.has(fromAccountId)) || (toAccountId && !accountIds.has(toAccountId))) return err("That pocket is no longer available");
  if (categoryId && !categories.some((category) => category.id === categoryId && category.type === type)) return err("Choose a valid category");

  try {
    const rule = await createRecurringTransaction(session.user.id, {
      type,
      amount: Math.round(amount * 100),
      description: String(formData.get("description") || "").trim() || undefined,
      categoryId: categoryId || undefined,
      fromAccountId: fromAccountId || undefined,
      toAccountId: toAccountId || undefined,
      frequency: frequency as RecurrenceFrequency,
      interval,
      nextDueAt,
      autoPost: formData.get("autoPost") === "on",
    });
    revalidatePath("/recurring");
    revalidatePath("/dashboard");
    return ok(rule);
  } catch (error) {
    console.error("Could not create recurring transaction:", error);
    return err("That repeat schedule could not be saved");
  }
}

export async function toggleRecurringAction(id: string, isActive: boolean): Promise<Result<void>> {
  const session = await auth();
  if (!session?.user?.id) return err("Unauthorized");
  try {
    const rule = await updateRecurringTransaction(id, session.user.id, { isActive });
    if (!rule) return err("Repeat schedule not found");
    revalidatePath("/recurring");
    revalidatePath("/dashboard");
    return okVoid();
  } catch (error) {
    console.error("Could not update recurring schedule:", error);
    return err("That change could not be saved");
  }
}

export async function deleteRecurringAction(id: string): Promise<Result<void>> {
  const session = await auth();
  if (!session?.user?.id) return err("Unauthorized");
  try {
    const deleted = await deleteRecurringTransaction(id, session.user.id);
    if (!deleted) return err("Repeat schedule not found");
    revalidatePath("/recurring");
    revalidatePath("/dashboard");
    return okVoid();
  } catch (error) {
    console.error("Could not delete recurring schedule:", error);
    return err("That repeat schedule could not be deleted");
  }
}

export async function postRecurringAction(id: string): Promise<Result<void>> {
  const session = await auth();
  if (!session?.user?.id) return err("Unauthorized");
  try {
    const rule = await postRecurringNow(id, session.user.id);
    if (!rule) return err("Repeat schedule not found");
    revalidatePath("/recurring");
    revalidatePath("/dashboard");
    revalidatePath("/transactions");
    return okVoid();
  } catch (error) {
    console.error("Could not post recurring transaction:", error);
    return err("That transaction could not be posted");
  }
}
