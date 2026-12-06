"use client";

import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { CalendarClock, Check, CirclePause, Play, Plus, ReceiptText, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { createRecurringAction, deleteRecurringAction, postRecurringAction, toggleRecurringAction } from "@/features/recurring/actions";
import { formatCurrency, formatDate } from "@/lib/format";
import type { recurringTransactions, financeAccounts, categories } from "@/server/db/schema";

type Rule = typeof recurringTransactions.$inferSelect;
type Account = Pick<typeof financeAccounts.$inferSelect, "id" | "name">;
type Category = Pick<typeof categories.$inferSelect, "id" | "name" | "type" | "icon">;

const inputClass = "mt-1 w-full rounded-xl border border-input bg-surface px-3.5 py-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20";

function frequencyLabel(rule: Rule) {
  const every = rule.interval === 1 ? "Every" : `Every ${rule.interval}`;
  return `${every} ${rule.interval === 1 ? rule.frequency : `${rule.frequency}s`}`;
}

export function RecurringManager({ rules, accounts, categories }: { rules: Rule[]; accounts: Account[]; categories: Category[] }) {
  const [pending, startTransition] = useTransition();
  const [type, setType] = useState<"expense" | "income" | "transfer">("expense");
  const [confirmingDelete, setConfirmingDelete] = useState<string | null>(null);
  const accountsById = useMemo(() => new Map(accounts.map((account) => [account.id, account.name])), [accounts]);
  const categoriesById = useMemo(() => new Map(categories.map((category) => [category.id, category])), [categories]);
  const visibleCategories = categories.filter((category) => category.type === type);

  function runAction(action: () => Promise<{ success: boolean; error?: string }>, successMessage: string) {
    startTransition(async () => {
      const result = await action();
      if (result.success) toast.success(successMessage);
      else toast.error(result.error || "That didn't work. Try again.");
    });
  }

  async function createRule(formData: FormData) {
    const result = await createRecurringAction(formData);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success("Repeat schedule saved");
    (document.getElementById("recurring-form") as HTMLFormElement | null)?.reset();
  }

  return (
    <div className="space-y-7">
      <section className="surface-card p-5 sm:p-7">
        <div className="mb-5 flex items-start gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-lavender/45 text-foreground"><CalendarClock aria-hidden="true" className="h-5 w-5" /></span>
          <div>
            <h2 className="font-display text-xl font-bold">Set up a repeat</h2>
            <p className="mt-1 text-sm text-muted-foreground">Keep regular income and bills from slipping through the cracks.</p>
          </div>
        </div>
        <form action={createRule} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" id="recurring-form">
          <label className="text-sm font-semibold text-foreground sm:col-span-2 lg:col-span-4">
            What kind of transaction?
            <div aria-label="Transaction type" className="mt-2 flex gap-2" role="group">
              {(["expense", "income", "transfer"] as const).map((option) => (
                <button
                  aria-pressed={type === option}
                  className={`min-h-11 flex-1 rounded-full px-3 text-sm font-semibold capitalize transition ${type === option ? "bg-brand text-white" : "bg-surface-2 text-muted-foreground hover:text-foreground"}`}
                  key={option}
                  onClick={() => setType(option)}
                  type="button"
                >{option}</button>
              ))}
            </div>
            <input name="type" type="hidden" value={type} />
          </label>
          <label className="text-sm font-semibold text-foreground">Amount (Rp)
            <input className={inputClass} min="1" name="amount" placeholder="250000" required step="1" type="number" />
          </label>
          <label className="text-sm font-semibold text-foreground">Description
            <input className={inputClass} maxLength={120} name="description" placeholder={type === "expense" ? "Rent, internet, groceries…" : "Salary, allowance…"} type="text" />
          </label>
          {type !== "income" && <label className="text-sm font-semibold text-foreground">From pocket
            <select className={inputClass} name="fromAccountId" required defaultValue="">
              <option value="">Choose a pocket</option>{accounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}
            </select>
          </label>}
          {type !== "expense" && <label className="text-sm font-semibold text-foreground">To pocket
            <select className={inputClass} name="toAccountId" required defaultValue="">
              <option value="">Choose a pocket</option>{accounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}
            </select>
          </label>}
          {type !== "transfer" && <label className="text-sm font-semibold text-foreground">Category
            <select className={inputClass} name="categoryId" defaultValue="">
              <option value="">No category</option>{visibleCategories.map((category) => <option key={category.id} value={category.id}>{category.icon ? `${category.icon} ` : ""}{category.name}</option>)}
            </select>
          </label>}
          <label className="text-sm font-semibold text-foreground">Repeat
            <select className={inputClass} name="frequency" defaultValue="monthly">
              <option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option><option value="yearly">Yearly</option>
            </select>
          </label>
          <label className="text-sm font-semibold text-foreground">Every
            <div className="mt-1 flex items-center gap-2">
              <input className={`${inputClass} mt-0 w-20`} defaultValue="1" max="365" min="1" name="interval" required type="number" />
              <span className="text-sm font-normal text-muted-foreground">interval(s)</span>
            </div>
          </label>
          <label className="text-sm font-semibold text-foreground">Next date
            <input className={inputClass} defaultValue={new Date().toISOString().slice(0, 10)} name="nextDueAt" required type="date" />
          </label>
          <label className="flex min-h-12 items-center gap-3 self-end rounded-xl bg-surface-2 px-4 py-3 text-sm font-medium text-foreground">
            <input className="h-4 w-4 accent-brand" defaultChecked name="autoPost" type="checkbox" />
            Post automatically when due
          </label>
          <div className="sm:col-span-2 lg:col-span-4">
            <button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-bold text-white shadow-soft transition hover:shadow-lift disabled:opacity-60" disabled={pending} type="submit">
              <Plus aria-hidden="true" className="h-4 w-4" /> Save repeat schedule
            </button>
          </div>
        </form>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div><h2 className="font-display text-2xl font-bold">Your schedules</h2><p className="mt-1 text-sm text-muted-foreground">{rules.length} active and paused schedule{rules.length === 1 ? "" : "s"}</p></div>
        </div>
        {rules.length === 0 ? (
          <div className="surface-card flex flex-col items-center px-6 py-12 text-center">
            <ReceiptText aria-hidden="true" className="h-8 w-8 text-brand" />
            <h3 className="mt-3 font-display text-lg font-bold">No repeats yet</h3>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">Add a regular bill or income above. You can pause it any time.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {rules.map((rule) => {
              const category = rule.categoryId ? categoriesById.get(rule.categoryId) : null;
              const accountLabel = rule.type === "income"
                ? accountsById.get(rule.toAccountId || "")
                : rule.type === "transfer"
                  ? `${accountsById.get(rule.fromAccountId || "") || "Pocket"} → ${accountsById.get(rule.toAccountId || "") || "Pocket"}`
                  : accountsById.get(rule.fromAccountId || "");
              return (
                <article className="surface-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5" key={rule.id}>
                  <div className="flex min-w-0 items-center gap-3">
                    <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${rule.type === "income" ? "bg-mint/60 text-income" : rule.type === "expense" ? "bg-coral/15 text-expense" : "bg-lavender/40 text-brand"}`}>
                      {rule.type === "income" ? <Check aria-hidden="true" className="h-5 w-5" /> : rule.type === "expense" ? <ReceiptText aria-hidden="true" className="h-5 w-5" /> : <CalendarClock aria-hidden="true" className="h-5 w-5" />}
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold">{rule.description || (rule.type === "expense" ? "Regular bill" : "Recurring transfer")}</h3>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">{frequencyLabel(rule)} · {formatDate(rule.nextDueAt)}{accountLabel ? ` · ${accountLabel}` : ""}{category ? ` · ${category.name}` : ""}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <div className="text-right">
                      <p className={`font-display text-lg font-bold tabular-nums ${rule.type === "income" ? "text-income" : "text-foreground"}`}>{rule.type === "expense" ? "−" : rule.type === "income" ? "+" : ""}{formatCurrency(rule.amount)}</p>
                      <p className="text-xs text-muted-foreground">{rule.autoPost ? "Auto-post on" : "Manual posting"}{!rule.isActive ? " · Paused" : ""}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      {!rule.autoPost && rule.isActive && new Date(rule.nextDueAt) <= new Date() && <button aria-label={`Post ${rule.description || "scheduled transaction"} now`} className="grid h-10 w-10 place-items-center rounded-full bg-brand text-white transition hover:opacity-90" onClick={() => runAction(() => postRecurringAction(rule.id), "Transaction posted")} type="button"><Play className="h-4 w-4" /></button>}
                      <button aria-label={rule.isActive ? "Pause schedule" : "Resume schedule"} className="grid h-10 w-10 place-items-center rounded-full text-muted-foreground transition hover:bg-surface-2 hover:text-foreground" onClick={() => runAction(() => toggleRecurringAction(rule.id, !rule.isActive), rule.isActive ? "Schedule paused" : "Schedule resumed")} type="button">{rule.isActive ? <CirclePause className="h-4 w-4" /> : <Play className="h-4 w-4" />}</button>
                      <button aria-label="Delete schedule" className="grid h-10 w-10 place-items-center rounded-full text-muted-foreground transition hover:bg-coral/15 hover:text-expense" onClick={() => setConfirmingDelete(rule.id)} type="button"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
      <Dialog open={Boolean(confirmingDelete)} onOpenChange={(open) => { if (!open) setConfirmingDelete(null); }}>
        <DialogContent className="border border-border bg-surface p-6 shadow-lift">
          <DialogTitle className="font-display text-xl font-bold text-foreground">Delete this repeat?</DialogTitle>
          <DialogDescription className="mt-2 text-sm leading-6 text-muted-foreground">The schedule will be removed. Transactions that were already posted will stay in your history.</DialogDescription>
          <div className="mt-6 flex justify-end gap-2">
            <button className="min-h-11 rounded-full px-4 text-sm font-semibold text-muted-foreground hover:bg-surface-2" onClick={() => setConfirmingDelete(null)} type="button">Keep schedule</button>
            <button className="min-h-11 rounded-full bg-expense px-5 text-sm font-semibold text-white disabled:opacity-60" disabled={pending} onClick={() => {
              if (!confirmingDelete) return;
              const id = confirmingDelete;
              setConfirmingDelete(null);
              runAction(() => deleteRecurringAction(id), "Schedule deleted");
            }} type="button">Delete schedule</button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
