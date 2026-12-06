"use client";

import { ArrowDownLeft, ArrowRightLeft, ArrowUpRight, Camera, Plus } from "lucide-react";
import { useTransactionDrawer } from "@/features/transactions/contexts/TransactionDrawerContext";

const ACTIONS = [
  { type: "expense" as const, label: "Expense", helper: "Log a spend", icon: ArrowDownLeft, tone: "bg-coral/15 text-expense" },
  { type: "income" as const, label: "Income", helper: "Add money in", icon: ArrowUpRight, tone: "bg-mint/60 text-income" },
  { type: "transfer" as const, label: "Transfer", helper: "Move between pockets", icon: ArrowRightLeft, tone: "bg-lavender/45 text-brand" },
];

export function QuickActions() {
  const { openDrawer } = useTransactionDrawer();
  return (
    <section aria-label="Quick actions" className="grid grid-cols-3 gap-3 sm:gap-4">
      {ACTIONS.map(({ type, label, helper, icon: Icon, tone }) => (
        <button className="surface-card flex min-h-28 flex-col items-start justify-between p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-lift active:scale-[0.98] sm:min-h-32 sm:p-5" key={type} onClick={() => openDrawer(type)} type="button">
          <span className={`grid h-10 w-10 place-items-center rounded-2xl ${tone}`}><Icon aria-hidden="true" className="h-5 w-5" /></span>
          <span><span className="block text-sm font-bold sm:text-base">{label}</span><span className="mt-0.5 hidden text-xs text-muted-foreground sm:block">{helper}</span></span>
        </button>
      ))}
      <button className="col-span-3 flex min-h-12 items-center justify-center gap-2 rounded-full border border-dashed border-border text-sm font-semibold text-muted-foreground transition hover:border-brand hover:bg-surface hover:text-brand sm:hidden" onClick={() => openDrawer("expense")} type="button"><Plus className="h-4 w-4" />Add another transaction</button>
      <button className="hidden min-h-28 flex-col items-start justify-between rounded-card border border-dashed border-border bg-surface/50 p-4 text-left text-muted-foreground transition hover:border-brand hover:text-brand sm:flex sm:min-h-32 sm:p-5" onClick={() => openDrawer("expense")} type="button"><span className="grid h-10 w-10 place-items-center rounded-2xl bg-surface-2"><Camera aria-hidden="true" className="h-5 w-5" /></span><span><span className="block text-sm font-bold">Scan a receipt</span><span className="mt-0.5 block text-xs">Fill details with AI</span></span></button>
    </section>
  );
}
