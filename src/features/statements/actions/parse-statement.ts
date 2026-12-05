"use server";

import { auth } from "@/auth";
import { getActiveCategories } from "@/server/db/queries/categories";
import { getExistingExternalRefs } from "@/server/db/queries/transactions";
import { type Result, ok, err } from "@/types";
import type { ParsedStatement, StatementSource } from "../types";
import { extractStatement } from "../lib/extract-statement";

const MAX_TEXT_CHARS = 120_000;
const MAX_IMAGES = 6;

export async function parseStatementAction(
  source: StatementSource
): Promise<Result<ParsedStatement>> {
  const session = await auth();
  if (!session?.user?.id) {
    return err("Unauthorized");
  }
  const userId = session.user.id;

  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    return err(
      "Google AI API key is not configured. Please add GOOGLE_GENERATIVE_AI_API_KEY to your environment variables."
    );
  }

  if (source.kind === "text") {
    if (!source.text.trim()) return err("The PDF does not contain any readable text.");
    if (source.text.length > MAX_TEXT_CHARS) return err("The statement is too large to analyze.");
  } else if (source.images.length === 0 || source.images.length > MAX_IMAGES) {
    return err(`Scanned statements support 1-${MAX_IMAGES} pages.`);
  }

  try {
    const categories = await getActiveCategories(userId);
    const parsed = await extractStatement(
      source,
      categories.filter((c) => c.type === "expense").map((c) => ({ id: c.id, name: c.name }))
    );

    if (parsed.cards.every((c) => c.transactions.length === 0)) {
      return err("No transactions were found in this document.");
    }

    // Flag rows that were already imported before
    const existing = await getExistingExternalRefs(
      userId,
      parsed.cards.flatMap((c) => c.transactions.map((t) => t.externalRef))
    );
    for (const card of parsed.cards) {
      for (const tx of card.transactions) {
        tx.isDuplicate = existing.has(tx.externalRef);
      }
    }

    return ok(parsed);
  } catch (error) {
    console.error("Failed to parse statement:", error);
    return err(
      error instanceof Error
        ? `Failed to analyze the statement: ${error.message}`
        : "Failed to analyze the statement."
    );
  }
}
