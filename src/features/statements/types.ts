/**
 * Shared types for the "Import with AI" feature (statements, screenshots, receipts).
 */

/** What the client extracted from the PDF and sends to the server for parsing. */
export type StatementSource =
  | { kind: "text"; text: string }
  | { kind: "images"; images: string[] }; // base64 JPEG (no data: prefix)

export interface StatementTransaction {
  /** Client-side row id (stable for the review UI) */
  id: string;
  /** YYYY-MM-DD */
  date: string;
  description: string;
  /** Raw rupiah, always positive */
  amount: number;
  /** debit = spending (expense), credit = refund/payment (income) */
  direction: "debit" | "credit";
  /** Matched MoneyMate category id (or "" for none) */
  categoryId: string;
  /** Fingerprint used to detect duplicates on re-import */
  externalRef: string;
  /** True when a transaction with the same fingerprint already exists */
  isDuplicate: boolean;
}

export interface StatementCard {
  /** Stable key for the review UI */
  key: string;
  label: string;
  last4: string;
  /** Subtotal printed on the statement for this card (if any) */
  printedSubtotal: number | null;
  transactions: StatementTransaction[];
}

export type ImportAccountType = "credit-card" | "bank" | "e-wallet" | "other";

export interface ParsedStatement {
  bankName: string;
  /** What kind of account the transactions belong to (used when creating new accounts) */
  sourceType: ImportAccountType;
  /** YYYY-MM-DD */
  statementDate: string;
  /** Grand total printed on the statement (if any) */
  printedTotal: number | null;
  cards: StatementCard[];
  /** Human-readable warnings (e.g. totals that do not reconcile) */
  warnings: string[];
}

export interface ImportCardInput {
  /** Existing account id, or null to create a new account */
  accountId: string | null;
  /** Name for the new account when accountId is null */
  newAccountName?: string;
  /** Type for the new account when accountId is null */
  newAccountType?: ImportAccountType;
  rows: Array<{
    date: string;
    description: string;
    amount: number;
    direction: "debit" | "credit";
    categoryId: string;
    externalRef: string;
  }>;
}

export interface ImportResult {
  imported: number;
  skippedDuplicates: number;
  createdAccounts: number;
}
