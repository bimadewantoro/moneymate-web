import Link from "next/link";
import { ArrowRight, CalendarClock } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/format";
import type { recurringTransactions } from "@/server/db/schema";

type Bill = typeof recurringTransactions.$inferSelect;

export function UpcomingBillsCard({ bills, accountNames }: { bills: Bill[]; accountNames: Record<string, string> }) {
  return (
    <section className="surface-card overflow-hidden">
      <div className="flex items-start justify-between gap-3 p-5 sm:p-6"><div><div className="flex items-center gap-2"><CalendarClock aria-hidden="true" className="h-4 w-4 text-coral" /><h2 className="font-display text-lg font-bold">Coming up</h2></div><p className="mt-1 text-sm text-muted-foreground">Bills and repeats in the next 7 days</p></div><Link aria-label="Manage recurring transactions" className="grid h-10 w-10 place-items-center rounded-full text-muted-foreground hover:bg-surface-2 hover:text-brand" href="/recurring"><ArrowRight className="h-4 w-4" /></Link></div>
      {bills.length ? <div className="divide-y divide-border">{bills.slice(0, 4).map((bill) => <div className="flex items-center justify-between gap-3 px-5 py-3.5 sm:px-6" key={bill.id}><div className="min-w-0"><p className="truncate text-sm font-semibold">{bill.description || "Scheduled transaction"}</p><p className="mt-0.5 text-xs text-muted-foreground">{formatDate(bill.nextDueAt)}{bill.fromAccountId ? ` · ${accountNames[bill.fromAccountId] ?? "Pocket"}` : ""}</p></div><p className={`shrink-0 text-sm font-bold tabular-nums ${bill.type === "income" ? "text-income" : "text-foreground"}`}>{bill.type === "expense" ? "−" : bill.type === "income" ? "+" : ""}{formatCurrency(bill.amount)}</p></div>)}</div> : <div className="px-5 pb-6 sm:px-6"><p className="rounded-2xl bg-surface-2 p-4 text-sm text-muted-foreground">Nothing due this week. You can add rent, subscriptions, or regular income from <Link className="font-semibold text-brand underline underline-offset-4" href="/recurring">Recurring</Link>.</p></div>}
    </section>
  );
}
