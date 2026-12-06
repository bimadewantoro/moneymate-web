import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/server/db";
import { tags, transactionTags, transactions } from "@/server/db/schema";

export function getUserTags(userId: string) {
  return db.select().from(tags).where(eq(tags.userId, userId)).orderBy(tags.name);
}

export async function setTransactionTags(userId: string, transactionId: string, input: string[]) {
  const [transaction] = await db.select({ id: transactions.id }).from(transactions).where(and(
    eq(transactions.id, transactionId),
    eq(transactions.userId, userId),
  )).limit(1);
  if (!transaction) throw new Error("Transaction not found");

  const names = Array.from(new Set(input.map((name) => name.trim().replace(/\s+/g, " ")).filter(Boolean))).slice(0, 10);
  for (const name of names) {
    await db.insert(tags).values({ userId, name }).onConflictDoNothing();
  }
  const ownedTags = names.length ? await db.select({ id: tags.id }).from(tags).where(and(
    eq(tags.userId, userId),
    inArray(tags.name, names),
  )) : [];
  await db.delete(transactionTags).where(eq(transactionTags.transactionId, transactionId));
  if (ownedTags.length) {
    await db.insert(transactionTags).values(ownedTags.map((tag) => ({ transactionId, tagId: tag.id }))).onConflictDoNothing();
  }
  return names;
}
