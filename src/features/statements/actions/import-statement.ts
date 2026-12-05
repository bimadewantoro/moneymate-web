"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { createFinanceAccount } from "@/server/db/mutations/accounts";
import { createTransactionsBulk } from "@/server/db/mutations/transactions";
import { getActiveFinanceAccounts } from "@/server/db/queries/accounts";
import { getActiveCategories } from "@/server/db/queries/categories";
import { getExistingExternalRefs } from "@/server/db/queries/transactions";
import { type Result, ok, err } from "@/types";
import type { ImportCardInput, ImportResult } from "../types";

const MAX_ROWS = 1000;
const ACCOUNT_TYPES: string[] = ["credit-card", "bank", "e-wallet", "other"];

export async function importStatementAction(
  cards: ImportCardInput[]
): Promise<Result<ImportResult>> {
  const session = await auth();
  if (!session?.user?.id) {
    return err("Unauthorized");
  }
  const userId = session.user.id;

  const totalRows = cards.reduce((n, c) => n + c.rows.length, 0);
  if (totalRows === 0) return err("No transactions selected.");
  if (totalRows > MAX_ROWS) return err(`Too many transactions (max ${MAX_ROWS}).`);

  try {
    const [accounts, categories] = await Promise.all([
      getActiveFinanceAccounts(userId),
      getActiveCategories(userId),
    ]);
    const ownedAccountIds = new Set(accounts.map((a) => a.id));
    const ownedCategoryIds = new Set(categories.map((c) => c.id));

    // Validate everything up-front so we never create accounts for a bad request
    for (const card of cards) {
      if (card.accountId && !ownedAccountIds.has(card.accountId)) {
        return err("Selected account not found.");
      }
      if (!card.accountId && !card.newAccountName?.trim()) {
        return err("Please name the new account.");
      }
      for (const row of card.rows) {
        if (!Number.isFinite(row.amount) || row.amount <= 0) return err("Invalid amount found.");
        if (Number.isNaN(new Date(row.date).getTime())) return err("Invalid date found.");
      }
    }

    // Server-side duplicate check (don't trust the client)
    const existing = await getExistingExternalRefs(
      userId,
      cards.flatMap((c) => c.rows.map((r) => r.externalRef))
    );

    let createdAccounts = 0;
    let skippedDuplicates = 0;
    const toInsert: Parameters<typeof createTransactionsBulk>[1] = [];

    for (const card of cards) {
      const rows = card.rows.filter((row) => {
        if (existing.has(row.externalRef)) {
          skippedDuplicates++;
          return false;
        }
        return true;
      });
      if (rows.length === 0) continue;

      let accountId = card.accountId;
      if (!accountId) {
        const account = await createFinanceAccount(userId, {
          name: card.newAccountName!.trim(),
          type: ACCOUNT_TYPES.includes(card.newAccountType as never)
            ? card.newAccountType!
            : "other",
        });
        accountId = account.id;
        createdAccounts++;
      }

      for (const row of rows) {
        const isDebit = row.direction === "debit";
        toInsert.push({
          type: isDebit ? "expense" : "income",
          amount: Math.round(row.amount * 100),
          description: row.description || undefined,
          categoryId:
            row.categoryId && ownedCategoryIds.has(row.categoryId) ? row.categoryId : undefined,
          fromAccountId: isDebit ? accountId : undefined,
          toAccountId: isDebit ? undefined : accountId,
          date: new Date(`${row.date}T12:00:00`),
          externalRef: row.externalRef,
        });
      }
    }

    const imported = await createTransactionsBulk(userId, toInsert);

    revalidatePath("/dashboard");
    revalidatePath("/transactions");
    revalidatePath("/pockets");
    return ok({ imported, skippedDuplicates, createdAccounts });
  } catch (error) {
    console.error("Failed to import statement:", error);
    return err("Failed to import transactions");
  }
}
