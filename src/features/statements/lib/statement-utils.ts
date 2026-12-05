/**
 * Pure helpers for statement parsing (no server/client specific APIs).
 */

/**
 * Statement rows only print "DD-MMM" (no year). Resolve the year using the
 * statement date: a transaction can never be later than the statement date, so
 * if the resolved date lands after it, it belongs to the previous year
 * (e.g. a December transaction on a January statement).
 */
export function resolveTransactionDate(
  day: number,
  month: number,
  statementDate: string,
  explicitYear?: number | null
): string {
  const [sy, sm, sd] = statementDate.split("-").map(Number);
  let year = explicitYear ?? sy;

  if (!explicitYear) {
    const candidate = Date.UTC(year, month - 1, day);
    const statement = Date.UTC(sy, sm - 1, sd);
    // Allow a few days of slack: posting dates can run slightly past the statement date
    if (candidate - statement > 3 * 24 * 60 * 60 * 1000) {
      year -= 1;
    }
  }

  const mm = String(month).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
}

/** Normalize a merchant description so the fingerprint is stable across re-parses. */
export function normalizeDescription(description: string): string {
  return description.toUpperCase().replace(/[^A-Z0-9]+/g, " ").trim();
}

/**
 * Build the fingerprint *input* for a row. The occurrence index distinguishes
 * legitimately identical rows on the same day (same merchant, same amount).
 */
export function fingerprintInput(
  last4: string,
  date: string,
  amount: number,
  description: string,
  occurrence: number
): string {
  return [last4, date, amount, normalizeDescription(description), occurrence].join("|");
}

export interface ReconcileCard {
  label: string;
  printedSubtotal: number | null;
  /** Net sum of parsed rows (debits positive, credits negative) */
  parsedSum: number;
}

/** Compare parsed sums against the totals printed on the statement. */
export function reconcile(
  cards: ReconcileCard[],
  printedTotal: number | null
): string[] {
  const warnings: string[] = [];
  const fmt = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

  for (const card of cards) {
    if (card.printedSubtotal != null && card.printedSubtotal !== card.parsedSum) {
      warnings.push(
        `${card.label}: parsed total ${fmt(card.parsedSum)} differs from the statement subtotal ${fmt(card.printedSubtotal)}. Some rows may be missing or wrong.`
      );
    }
  }

  if (printedTotal != null) {
    const sum = cards.reduce((s, c) => s + c.parsedSum, 0);
    if (sum !== printedTotal) {
      warnings.push(
        `Parsed grand total ${fmt(sum)} differs from the statement total ${fmt(printedTotal)}.`
      );
    }
  }

  return warnings;
}
