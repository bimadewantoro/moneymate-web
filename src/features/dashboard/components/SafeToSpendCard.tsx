import { CatMascot } from "@/components/mascot/CatMascot";
import { ProgressRing } from "@/components/ui/progress-ring";
import { formatCurrency } from "@/lib/format";

export function SafeToSpendCard({ remainingBudget, recentDailyAverage, daysLeft, hasBudgets }: { remainingBudget: number; recentDailyAverage: number; daysLeft: number; hasBudgets: boolean }) {
  const budgetRoom = Math.max(0, remainingBudget);
  const dailyAmount = hasBudgets ? Math.round(budgetRoom / daysLeft) : recentDailyAverage;
  const mood = hasBudgets ? (budgetRoom < dailyAmount * 2 ? "worried" : "proud") : "happy";
  const daysInMonth = new Date().getDate() + daysLeft - 1;
  const ringValue = Math.max(0, Math.min(100, (daysLeft / daysInMonth) * 100));

  return (
    <section className="surface-card flex min-h-[16rem] flex-col justify-between overflow-hidden bg-accent/15 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div><p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{hasBudgets ? "Budget pace" : "Recent spending pace"}</p><h2 className="mt-2 font-display text-2xl font-bold leading-tight">{hasBudgets ? (budgetRoom > 0 ? "Room to breathe" : "A tighter month") : "Your daily average"}</h2></div>
        <div className="relative shrink-0"><ProgressRing label={`${daysLeft} days left in this month`} value={ringValue} color={hasBudgets ? "var(--brand-2)" : "var(--accent)"} /><span className="absolute inset-0 grid place-items-center"><CatMascot animated={false} mood={mood} size={46} /></span></div>
      </div>
      <div><p className="font-display text-3xl font-bold tabular-nums">{formatCurrency(dailyAmount)}</p><p className="mt-1 max-w-[32ch] text-sm leading-5 text-muted-foreground">{hasBudgets ? (budgetRoom > 0 ? `A day across your remaining category budgets, with ${daysLeft} days left this month.` : "Your category budgets are used for this month. Adjust them any time to fit your plans.") : "Based on your spending over the last 30 days. Add category budgets for a personal daily target."}</p></div>
    </section>
  );
}
