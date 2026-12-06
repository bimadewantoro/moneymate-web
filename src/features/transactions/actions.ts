"use server";

import { auth } from "@/auth";
import {
  createTransaction,
  updateTransaction,
  deleteTransaction,
  deleteTransactionsBulk,
  bulkUpdateTransactionCategory,
} from "@/server/db/mutations/transactions";
import { recordActivity } from "@/server/db/mutations/stats";
import { setTransactionTags } from "@/server/db/mutations/tags";
import { createRecurringTransaction } from "@/server/db/mutations/recurring";
import { nextOccurrence, type RecurrenceFrequency } from "@/lib/recurrence";
import { getActiveFinanceAccounts } from "@/server/db/queries/accounts";
import { getActiveCategories } from "@/server/db/queries/categories";
import { revalidatePath } from "next/cache";
import { type Result, ok, okVoid, err } from "@/types";
import type { Transaction } from "@/server/db/schema";

// ============================================
// TRANSACTION SERVER ACTIONS
// ============================================

export async function createTransactionAction(
  formData: FormData
): Promise<Result<{ transaction: Transaction; gamification: Awaited<ReturnType<typeof recordActivity>> | null; warnings: string[] }>> {
  const session = await auth();
  if (!session?.user?.id) {
    return err("Unauthorized");
  }

  const typeValue = formData.get("type");
  if (typeValue !== "income" && typeValue !== "expense" && typeValue !== "transfer") return err("Choose a valid transaction type");
  const type = typeValue;
  const amount = Number(formData.get("amount"));
  const description = String(formData.get("description") || "").trim().slice(0, 180);
  const notes = String(formData.get("notes") || "").trim().slice(0, 2000);
  const categoryId = String(formData.get("categoryId") || "");
  const fromAccountId = String(formData.get("fromAccountId") || "");
  const toAccountId = String(formData.get("toAccountId") || "");
  const dateStr = String(formData.get("date") || "");
  const date = dateStr ? new Date(dateStr) : new Date();
  const selectedTags = String(formData.get("tags") || "").split(",").map((tag) => tag.trim()).filter(Boolean).slice(0, 10);
  const repeat = String(formData.get("repeat") || "never");
  const repeatInterval = Number(formData.get("repeatInterval") || 1);

  if (!Number.isSafeInteger(amount) || amount <= 0 || Number.isNaN(date.getTime())) {
    return err("Enter a valid amount and date");
  }
  if (repeat !== "never" && !["daily", "weekly", "monthly", "yearly"].includes(repeat)) return err("Choose a valid repeat schedule");
  if (!Number.isInteger(repeatInterval) || repeatInterval < 1 || repeatInterval > 365) return err("Repeat interval must be between 1 and 365");

  if (type === "expense" && !fromAccountId) {
    return err("Expense requires a source account");
  }
  if (type === "income" && !toAccountId) {
    return err("Income requires a destination account");
  }
  if (type === "transfer" && (!fromAccountId || !toAccountId)) {
    return err("Transfer requires both source and destination accounts");
  }
  if (type === "transfer" && fromAccountId === toAccountId) {
    return err("Cannot transfer to the same account");
  }

  const [accounts, categories] = await Promise.all([
    getActiveFinanceAccounts(session.user.id),
    getActiveCategories(session.user.id),
  ]);
  const accountIds = new Set(accounts.map((account) => account.id));
  if ((fromAccountId && !accountIds.has(fromAccountId)) || (toAccountId && !accountIds.has(toAccountId))) return err("That pocket is no longer available");
  if (categoryId && !categories.some((category) => category.id === categoryId && category.type === type)) return err("That category is no longer available");

  try {
    const transaction = await createTransaction(session.user.id, {
      type,
      amount: Math.round(amount * 100),
      description: description || undefined,
      categoryId: categoryId || undefined,
      fromAccountId: fromAccountId || undefined,
      toAccountId: toAccountId || undefined,
      date,
      notes: notes || undefined,
    });

    const warnings: string[] = [];
    if (selectedTags.length) {
      try { await setTransactionTags(session.user.id, transaction.id, selectedTags); }
      catch (error) { console.error("Transaction saved, but tags could not be saved:", error); warnings.push("Transaction saved, but its tags could not be added."); }
    }
    if (repeat !== "never") {
      try {
        await createRecurringTransaction(session.user.id, {
          type,
          amount: transaction.amount,
          description: transaction.description || undefined,
          categoryId: transaction.categoryId || undefined,
          fromAccountId: transaction.fromAccountId || undefined,
          toAccountId: transaction.toAccountId || undefined,
          frequency: repeat as RecurrenceFrequency,
          interval: repeatInterval,
          nextDueAt: nextOccurrence(date, repeat as RecurrenceFrequency, repeatInterval),
          autoPost: true,
        });
      } catch (error) { console.error("Transaction saved, but repeat schedule could not be created:", error); warnings.push("Transaction saved, but its repeat schedule could not be created."); }
    }

    let gamification: Awaited<ReturnType<typeof recordActivity>> | null = null;
    try {
      gamification = await recordActivity(session.user.id);
    } catch (error) {
      console.error("Transaction saved, but activity rewards could not be updated:", error);
    }

    revalidatePath("/dashboard");
    revalidatePath("/transactions");
    revalidatePath("/profile");
    return ok({ transaction, gamification, warnings });
  } catch (error) {
    console.error("Failed to create transaction:", error);
    return err("Failed to create transaction");
  }
}

export async function updateTransactionAction(
  transactionId: string,
  formData: FormData
): Promise<Result<Transaction>> {
  const session = await auth();
  if (!session?.user?.id) {
    return err("Unauthorized");
  }

  const typeValue = formData.get("type");
  if (typeValue !== "income" && typeValue !== "expense" && typeValue !== "transfer") return err("Choose a valid transaction type");
  const type = typeValue;
  const amount = Number(formData.get("amount"));
  const description = String(formData.get("description") || "").trim().slice(0, 180);
  const notes = String(formData.get("notes") || "").trim().slice(0, 2000);
  const categoryId = String(formData.get("categoryId") || "");
  const fromAccountId = String(formData.get("fromAccountId") || "");
  const toAccountId = String(formData.get("toAccountId") || "");
  const dateStr = String(formData.get("date") || "");
  const date = dateStr ? new Date(dateStr) : new Date();

  if (!Number.isSafeInteger(amount) || amount <= 0 || Number.isNaN(date.getTime())) return err("Enter a valid amount and date");
  if (type === "expense" && !fromAccountId) return err("Expense requires a source pocket");
  if (type === "income" && !toAccountId) return err("Income requires a destination pocket");
  if (type === "transfer" && (!fromAccountId || !toAccountId)) return err("Transfer requires both source and destination pockets");
  if (type === "transfer" && fromAccountId === toAccountId) return err("Cannot transfer to the same pocket");
  const [accounts, categories] = await Promise.all([
    getActiveFinanceAccounts(session.user.id),
    getActiveCategories(session.user.id),
  ]);
  const accountIds = new Set(accounts.map((account) => account.id));
  if ((fromAccountId && !accountIds.has(fromAccountId)) || (toAccountId && !accountIds.has(toAccountId))) return err("That pocket is no longer available");
  if (categoryId && !categories.some((category) => category.id === categoryId && category.type === type)) return err("That category is no longer available");

  try {
    const transaction = await updateTransaction(
      transactionId,
      session.user.id,
      {
        type,
        amount: Math.round(amount * 100),
        description: description || undefined,
        categoryId: categoryId || null,
        fromAccountId: type === "income" ? null : fromAccountId,
        toAccountId: type === "expense" ? null : toAccountId,
        date,
        notes: formData.has("notes") ? notes : undefined,
      }
    );

    if (!transaction) {
      return err("Transaction not found");
    }

    if (formData.has("tags")) {
      const selectedTags = String(formData.get("tags") || "").split(",").map((tag) => tag.trim()).filter(Boolean).slice(0, 10);
      await setTransactionTags(session.user.id, transactionId, selectedTags);
    }
    revalidatePath("/dashboard");
    revalidatePath("/transactions");
    return ok(transaction);
  } catch (error) {
    console.error("Failed to update transaction:", error);
    return err("Failed to update transaction");
  }
}

export async function deleteTransactionAction(
  transactionId: string
): Promise<Result<void>> {
  const session = await auth();
  if (!session?.user?.id) {
    return err("Unauthorized");
  }

  try {
    const transaction = await deleteTransaction(
      transactionId,
      session.user.id
    );

    if (!transaction) {
      return err("Transaction not found");
    }

    revalidatePath("/dashboard");
    revalidatePath("/transactions");
    return okVoid();
  } catch (error) {
    console.error("Failed to delete transaction:", error);
    return err("Failed to delete transaction");
  }
}

export async function bulkDeleteTransactionsAction(transactionIds: string[]): Promise<Result<number>> {
  const session = await auth();
  if (!session?.user?.id) return err("Unauthorized");
  const ids = [...new Set(transactionIds)].filter((id) => typeof id === "string" && id.length > 0);
  if (!ids.length) return err("Select at least one transaction");
  if (ids.length > 100) return err("Select up to 100 transactions at a time");

  try {
    const deleted = await deleteTransactionsBulk(ids, session.user.id);
    revalidatePath("/dashboard");
    revalidatePath("/transactions");
    return ok(deleted.length);
  } catch (error) {
    console.error("Failed to bulk delete transactions:", error);
    return err("Could not delete the selected transactions");
  }
}

export async function bulkSetTransactionCategoryAction(
  transactionIds: string[],
  categoryId: string
): Promise<Result<number>> {
  const session = await auth();
  if (!session?.user?.id) return err("Unauthorized");
  const ids = [...new Set(transactionIds)].filter((id) => typeof id === "string" && id.length > 0);
  if (!ids.length) return err("Select at least one transaction");
  if (ids.length > 100) return err("Select up to 100 transactions at a time");

  try {
    const categories = await getActiveCategories(session.user.id);
    const category = categories.find((item) => item.id === categoryId);
    if (!category) return err("Choose one of your available categories");
    const updated = await bulkUpdateTransactionCategory(ids, session.user.id, categoryId, category.type);
    revalidatePath("/dashboard");
    revalidatePath("/transactions");
    return ok(updated.length);
  } catch (error) {
    console.error("Failed to bulk categorize transactions:", error);
    return err("Could not update the selected transactions");
  }
}

export async function getTransactionFormData() {
  const session = await auth();
  if (!session?.user?.id) {
    return err("Unauthorized");
  }

  try {
    const [accounts, allCategories] = await Promise.all([
      getActiveFinanceAccounts(session.user.id),
      getActiveCategories(session.user.id),
    ]);

    return ok({
      accounts,
      incomeCategories: allCategories.filter((c) => c.type === "income"),
      expenseCategories: allCategories.filter((c) => c.type === "expense"),
    });
  } catch (error) {
    console.error("Failed to get form data:", error);
    return err("Failed to load form data");
  }
}
