import { and, eq } from "drizzle-orm";
import { db } from "@/server/db";
import { tags, transactionTags } from "@/server/db/schema";

export async function getUserTransactionTags(userId: string) {
  return db.select({ transactionId: transactionTags.transactionId, id: tags.id, name: tags.name, color: tags.color })
    .from(transactionTags)
    .innerJoin(tags, eq(transactionTags.tagId, tags.id))
    .where(eq(tags.userId, userId));
}

export async function getTransactionTags(userId: string, transactionId: string) {
  return db.select({ id: tags.id, name: tags.name, color: tags.color })
    .from(transactionTags)
    .innerJoin(tags, eq(transactionTags.tagId, tags.id))
    .where(and(eq(tags.userId, userId), eq(transactionTags.transactionId, transactionId)));
}
