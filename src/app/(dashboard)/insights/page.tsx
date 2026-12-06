import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { InsightsClient } from "@/features/insights/components/InsightsClient";
import { getCurrentMonthStats, getSpendingByCategory, getSpendingCalendar } from "@/server/db/queries/analytics";
import { getUserTransactions } from "@/server/db/queries/transactions";

export default async function InsightsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/signin");
  const userId = session.user.id;
  const [monthStats, categories, calendar, transactions] = await Promise.all([
    getCurrentMonthStats(userId),
    getSpendingByCategory(userId),
    getSpendingCalendar(userId),
    getUserTransactions(userId),
  ]);
  const grouped = new Map<string, { total: number; count: number }>();
  for (const transaction of transactions) {
    if (transaction.type !== "expense") continue;
    const name = transaction.description?.trim() || "Unlabelled expense";
    const row = grouped.get(name) ?? { total: 0, count: 0 };
    row.total += transaction.amount;
    row.count += 1;
    grouped.set(name, row);
  }
  const merchants = Array.from(grouped, ([name, value]) => ({ name, ...value })).sort((a, b) => b.total - a.total);
  const overBudget = monthStats.expenseTrend > 30;
  const initialRecap = {
    headline: monthStats.transactionCount === 0 ? "Your month is ready to begin" : monthStats.savingsRate >= 20 ? "You're making room for future you" : overBudget ? "A gentle nudge for this month" : "Your money has a rhythm",
    summary: monthStats.transactionCount === 0 ? "Once you add a few transactions, MoneyMate can help you spot patterns in your month." : `You've logged ${monthStats.transactionCount} transaction${monthStats.transactionCount === 1 ? "" : "s"} this month, with ${new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(monthStats.expenses / 100)} in spending. Your recorded savings rate is ${Math.round(monthStats.savingsRate)}%.`,
    mood: monthStats.transactionCount === 0 ? "sleepy" as const : overBudget ? "worried" as const : monthStats.savingsRate >= 20 ? "proud" as const : "happy" as const,
    tips: [categories[0] ? `Your largest tracked category is ${categories[0].name}. Give it a glance before your next purchase.` : "Add an expense category to make your patterns easier to follow.", "A small note on unusual purchases can make next month's review more useful.", "You can refresh this recap for an AI-generated reflection whenever you are ready."],
    source: "local" as const,
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="page-titlebar hidden md:block"><h1 className="font-display text-2xl font-bold">Insights</h1><p className="mt-1 text-sm text-muted-foreground">Patterns worth noticing, without the money guilt.</p></header>
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <div className="md:hidden"><p className="text-sm text-muted-foreground">Patterns worth noticing, without the money guilt.</p></div>
        <InsightsClient initialRecap={initialRecap} categories={categories} calendar={calendar} expenseTrend={monthStats.expenseTrend} savingsRate={monthStats.savingsRate} merchants={merchants} />
      </main>
    </div>
  );
}
