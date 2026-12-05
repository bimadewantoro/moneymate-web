import { google } from "@ai-sdk/google";
import { generateObject } from "ai";
import { z } from "zod";
import type { ParsedStatement, StatementCard, StatementSource } from "../types";
import { fingerprintInput, reconcile, resolveTransactionDate } from "./statement-utils";

// "gemini-flash-latest" tracks Google's current Flash model, so the feature keeps
// working when specific versions are retired. Override with STATEMENT_AI_MODEL to pin one.
const STATEMENT_MODEL = process.env.STATEMENT_AI_MODEL || "gemini-flash-latest";

const statementSchema = z.object({
  bankName: z
    .string()
    .describe("Bank, e-wallet or app name (e.g. BCA, GoPay). Empty string if unknown"),
  sourceType: z
    .enum(["credit-card", "bank", "e-wallet", "other"])
    .describe(
      "What kind of account the transactions belong to: credit-card (card bill/statement), bank (savings/checking account mutation), e-wallet (GoPay, OVO, Dana, ShopeePay...), or other"
    ),
  statementDate: z
    .string()
    .describe(
      "Statement date (tanggal rekening) as YYYY-MM-DD. If the document has no such date, use the most recent transaction date, or today's date"
    ),
  printedTotal: z
    .number()
    .nullable()
    .describe("Grand total printed on the document (TOTAL) as a raw number, or null if not printed"),
  cards: z.array(
    z.object({
      label: z
        .string()
        .describe(
          "Account/card name, e.g. 'VISA CARD', 'BCA EVERYDAY CARD', 'GoPay'. Use the bank or app name if nothing else is shown"
        ),
      last4: z
        .string()
        .describe("Last 4 digits of the card/account number (e.g. 4551), or empty string if not shown"),
      printedSubtotal: z
        .number()
        .nullable()
        .describe("The SUBTOTAL printed for this section, or null"),
      transactions: z.array(
        z.object({
          day: z.number().int().describe("Day of month of the TRANSACTION date (first date column)"),
          month: z.number().int().describe("Month number 1-12 of the transaction date"),
          year: z
            .number()
            .int()
            .nullable()
            .describe("Four digit year only if the row explicitly prints one, otherwise null"),
          description: z.string().describe("Merchant / description text, cleaned of extra spaces"),
          amount: z.number().describe("Absolute amount as a raw number (Rp 1.465.800 -> 1465800)"),
          direction: z
            .enum(["debit", "credit"])
            .describe(
              "debit = a purchase/fee/charge. credit = a payment, refund or reversal (usually marked CR or negative)"
            ),
          category: z
            .string()
            .describe("Best matching category name from the provided list, or empty string"),
        })
      ),
    })
  ),
});

function buildPrompt(categoryNames: string[], today: string) {
  return `You are extracting financial transactions from a document or image supplied by the user. It is most often an Indonesian bank or credit card e-statement (e.g. BCA "REKENING KARTU KREDIT"), but it may also be a screenshot or photo of a bank app, an e-wallet history (GoPay, OVO, Dana, ShopeePay...), an account mutation list, or a receipt. It may be in Indonesian or English.

Rules:
- Set "sourceType" to the kind of account the transactions belong to: credit-card, bank, e-wallet or other.
- If the document contains several cards/accounts, each with its own transactions, return one entry in "cards" per card/account section. Use the last 4 digits of the masked number when shown (e.g. 4556-33XX-XXXX-4551 -> "4551"), otherwise an empty string. A section can continue on the next page or image: merge those rows into the same entry. If there is only one account (e.g. a single screenshot), return a single entry.
- Only extract real transaction rows (a date, a description and an amount). Do NOT include: opening balance (SALDO SEBELUMNYA / SALDO AWAL), running balances, SUBTOTAL, TOTAL, interest-rate lines, minimum payment, credit limit, promos, legal text or tax information.
- Amounts use Indonesian formatting: "." is the thousands separator and "," the decimal separator. "1.465.800" is 1465800. Return plain positive numbers, no currency symbol.
- If a row prints two dates (transaction date and posting date), use the FIRST one (transaction date). Months are Indonesian or English abbreviations (JAN, FEB, MAR, APR, MEI/MAY, JUN, JUL, AGU/AUG, SEP, OKT/OCT, NOV, DES/DEC). Relative dates such as "Today" or "Yesterday" are relative to ${today}.
- Keep every row, including rows with identical merchant, date and amount: they are separate transactions.
- direction "debit" = money going out (purchase, fee, transfer out, withdrawal, DB). direction "credit" = money coming in (payment to the card, refund, reversal, top-up, transfer in, salary, CR).
- statementDate is the statement date (TANGGAL REKENING) in YYYY-MM-DD. If the document has none, use the most recent transaction date, or ${today} if no year can be inferred.
- printedTotal is the grand TOTAL printed on the document and printedSubtotal is the SUBTOTAL printed for each section. Use null if you cannot find them (screenshots usually have none).
- For "category", pick the single best match from this list (exact spelling), or return an empty string if none fit: ${
    categoryNames.length ? categoryNames.map((n) => `"${n}"`).join(", ") : "(no categories available)"
  }

Return the structured data only.`;
}

/** Stable short fingerprint hash (Web Crypto, available in Node and browsers). */
async function sha1(input: string): Promise<string> {
  const buffer = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export interface CategoryOption {
  id: string;
  name: string;
}

/**
 * Run the AI extraction and deterministic post-processing (year resolution,
 * fingerprints, reconciliation). Does not touch the database: duplicate
 * flagging is done by the caller.
 */
export async function extractStatement(
  source: StatementSource,
  expenseCategories: CategoryOption[]
): Promise<ParsedStatement> {
  const today = new Date().toISOString().split("T")[0];
  const prompt = buildPrompt(
    expenseCategories.map((c) => c.name),
    today
  );

  const { object } = await generateObject({
    model: google(STATEMENT_MODEL),
    schema: statementSchema,
    temperature: 0,
    messages: [
      {
        role: "user",
        content:
          source.kind === "text"
            ? [{ type: "text", text: `${prompt}\n\nSTATEMENT TEXT:\n${source.text}` }]
            : [
                { type: "text", text: prompt },
                ...source.images.map((image) => ({ type: "image" as const, image })),
              ],
      },
    ],
  });

  const statementDate = /^\d{4}-\d{2}-\d{2}$/.test(object.statementDate)
    ? object.statementDate
    : today;
  const categoryByName = new Map(expenseCategories.map((c) => [c.name.toLowerCase(), c.id]));

  const cards: StatementCard[] = [];
  for (const [cardIndex, card] of object.cards.entries()) {
    const last4 = card.last4.replace(/\D/g, "").slice(-4);
    // Without card digits, fall back to the label so fingerprints stay stable per account
    const refKey = last4 || `${object.bankName}:${card.label}`;
    const seen = new Map<string, number>();
    const transactions: StatementCard["transactions"] = [];

    for (const [rowIndex, row] of card.transactions.entries()) {
      if (row.amount <= 0 || row.month < 1 || row.month > 12 || row.day < 1 || row.day > 31) {
        continue;
      }
      const date = resolveTransactionDate(row.day, row.month, statementDate, row.year);
      const amount = Math.round(row.amount);
      const base = fingerprintInput(refKey, date, amount, row.description, 0);
      const occurrence = seen.get(base) ?? 0;
      seen.set(base, occurrence + 1);
      const ref = await sha1(fingerprintInput(refKey, date, amount, row.description, occurrence));

      transactions.push({
        id: `${cardIndex}-${rowIndex}`,
        date,
        description: row.description.replace(/\s+/g, " ").trim(),
        amount,
        direction: row.direction,
        categoryId:
          row.direction === "debit" ? (categoryByName.get(row.category.toLowerCase()) ?? "") : "",
        externalRef: `stmt:${ref}`,
        isDuplicate: false,
      });
    }

    cards.push({
      key: `${cardIndex}-${last4 || "x"}`,
      label: card.label,
      last4,
      printedSubtotal: card.printedSubtotal != null ? Math.round(card.printedSubtotal) : null,
      transactions,
    });
  }

  const printedTotal = object.printedTotal != null ? Math.round(object.printedTotal) : null;
  const warnings = reconcile(
    cards.map((card) => ({
      label: card.label,
      printedSubtotal: card.printedSubtotal,
      parsedSum: card.transactions.reduce(
        (sum, t) => sum + (t.direction === "debit" ? t.amount : -t.amount),
        0
      ),
    })),
    printedTotal
  );

  return {
    bankName: object.bankName,
    sourceType: object.sourceType,
    statementDate,
    printedTotal,
    cards,
    warnings,
  };
}
