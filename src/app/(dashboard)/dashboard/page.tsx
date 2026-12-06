import Link from "next/link";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { ArrowRight, Plus } from "lucide-react";
import { CatMascot } from "@/components/mascot/CatMascot";
import { PageHeader } from "@/components/ui/page-header";
import { QuickActions } from "@/features/dashboard/components/QuickActions";
import { SafeToSpendCard } from "@/features/dashboard/components/SafeToSpendCard";
import { SpendingCalendar } from "@/features/dashboard/components/SpendingCalendar";
import { TotalBalanceCard } from "@/features/dashboard/components/TotalBalanceCard";
import { UpcomingBillsCard } from "@/features/dashboard/components/UpcomingBillsCard";
import { DashboardWidgets } from "@/features/dashboard/components/DashboardWidgets";
import { BudgetProgressCard } from "@/features/dashboard/components/BudgetProgressCard";
import { NetWorthProgression } from "@/features/dashboard/components/NetWorthProgression";
import { RecentTransactions } from "@/features/dashboard/components/RecentTransactions";
import { SpendingBreakdown } from "@/features/dashboard/components/SpendingBreakdown";
import { TrendAnalysis } from "@/features/dashboard/components/TrendAnalysis";
import { WatchlistWidget } from "@/features/dashboard/components/WatchlistWidget";
import { GoalCard } from "@/features/goals/components/GoalCard";
import { CreateGoalModal } from "@/features/goals/components/CreateGoalModal";
import { getActiveFinanceAccounts, getUserAccountsWithBalances } from "@/server/db/queries/accounts";
import { getActiveCategories } from "@/server/db/queries/categories";
import { getRecentTransactions } from "@/server/db/queries/transactions";
import { getGoals } from "@/server/db/queries/goals";
import { getCurrentMonthStats, getMonthlyTrends, getNetWorthProgression, getBudgetStatus, getWatchlistCategories, getSpendingByCategory, getRecentExpenseAverage, getSpendingCalendar } from "@/server/db/queries/analytics";
import { getUpcomingRecurringTransactions } from "@/server/db/queries/recurring";
import { getDashboardWidgetPreferences } from "@/server/db/queries/preferences";

import { daysLeftInMonth, formatDate } from "@/lib/format";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/signin");
  const existingAccounts = await getUserAccountsWithBalances(session.user.id);
  if (existingAccounts.length === 0) redirect("/onboarding");

  const now = new Date();
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const [
    monthStats,
    spendingByCategory,
    monthlyTrends,
    recentTransactions,
    categories,
    accounts,
    netWorthData,
    budgetStatus,
    watchlistCategories,
    savingsGoals,
    upcomingBills,
    spendingCalendar,
    recentExpenseAverage,
    dashboardPreferences,
  ] = await Promise.all([
    getCurrentMonthStats(session.user.id),
    getSpendingByCategory(session.user.id),
    getMonthlyTrends(session.user.id, 6),
    getRecentTransactions(session.user.id, 5),
    getActiveCategories(session.user.id),
    getActiveFinanceAccounts(session.user.id),
    getNetWorthProgression(session.user.id, 6),
    getBudgetStatus(session.user.id),
    getWatchlistCategories(session.user.id),
    getGoals(session.user.id),
    getUpcomingRecurringTransactions(session.user.id, now, nextWeek),
    getSpendingCalendar(session.user.id, now),
    getRecentExpenseAverage(session.user.id),
    getDashboardWidgetPreferences(session.user.id),
  ]);

  const totalBalance = existingAccounts.reduce((sum, account) => sum + account.currentBalance, 0);
  const totalBudgetLeft = budgetStatus.reduce((sum, budget) => sum + budget.remaining, 0);
  const greeting = now.getHours() < 12 ? "Good morning" : now.getHours() < 18 ? "Good afternoon" : "Good evening";
  const firstName = session.user.name?.split(" ")[0] || "there";
  const mood = budgetStatus.some((budget) => budget.status === "over" || budget.status === "danger") ? "worried" : "happy";
  const accountNames = Object.fromEntries(accounts.map((account) => [account.id, account.name]));

  return (
    <div className="min-h-screen bg-background">
      <header className="page-titlebar hidden items-center justify-between lg:flex">
        <PageHeader
          title={`${greeting}, ${firstName}.`}
          description={`Here’s your money story for ${formatDate(now, { weekday: "long", day: "numeric", month: "long" })}. One small step at a time.`}
          mascot={<CatMascot animated mood={mood} size={64} />}
        />
        <Link className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand px-5 text-sm font-bold text-white shadow-soft transition hover:shadow-lift" href="/transactions"><Plus className="h-4 w-4" />View activity</Link>
      </header>

      <main className="mx-auto max-w-375 px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
        <DashboardWidgets preferences={dashboardPreferences} widgets={[
          { id: "overview", label: "Balance & safe to spend", content: <section className="grid gap-5 lg:grid-cols-12"><div className="lg:col-span-8"><TotalBalanceCard totalBalance={totalBalance} monthlyIncome={monthStats.income} monthlyExpenses={monthStats.expenses} accounts={existingAccounts} sparklineData={monthlyTrends.map((month) => month.net)} /></div><div className="lg:col-span-4"><SafeToSpendCard hasBudgets={budgetStatus.length > 0} remainingBudget={Math.max(0, totalBudgetLeft)} recentDailyAverage={recentExpenseAverage.perDay} daysLeft={daysLeftInMonth(now)} /></div></section> },
          { id: "shortcuts", label: "Quick actions", content: <QuickActions /> },
          { id: "spending", label: "Spending insights", content: <div className="space-y-5">{watchlistCategories.length > 0 && <WatchlistWidget watchlist={watchlistCategories} />}<section className="grid gap-5 lg:grid-cols-12"><div className="surface-card min-w-0 overflow-hidden p-2 sm:p-4 lg:col-span-7"><TrendAnalysis data={monthlyTrends} /></div><div className="min-w-0 lg:col-span-5"><SpendingBreakdown data={spendingByCategory} /></div></section></div> },
          { id: "budget-goals", label: "Budgets & goals", content: <section className="grid gap-5 lg:grid-cols-12"><div className="lg:col-span-7"><BudgetProgressCard budgets={budgetStatus} /></div><section className="surface-card p-5 sm:p-6 lg:col-span-5"><div className="flex items-start justify-between gap-4"><div><h2 className="font-display text-lg font-bold">Goals in motion</h2><p className="mt-1 text-sm text-muted-foreground">A little progress is still progress.</p></div><Link aria-label="View all goals" className="grid h-10 w-10 place-items-center rounded-full text-muted-foreground hover:bg-surface-2 hover:text-brand" href="/goals"><ArrowRight className="h-4 w-4" /></Link></div>{savingsGoals.length ? <div className="mt-4 grid gap-3">{savingsGoals.slice(0, 2).map((goal) => <GoalCard goal={goal} key={goal.id} />)}</div> : <div className="mt-4 rounded-2xl bg-surface-2 p-5 text-center"><p className="text-sm text-muted-foreground">Give your savings a destination.</p><CreateGoalModal><button className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-full bg-brand px-4 text-sm font-bold text-white"><Plus className="h-4 w-4" />Create a goal</button></CreateGoalModal></div>}</section></section> },
          { id: "accounts", label: "Net worth & pockets", content: <section className="grid gap-5 lg:grid-cols-12"><div className="min-w-0 lg:col-span-7"><NetWorthProgression data={netWorthData} /></div><section className="surface-card overflow-hidden lg:col-span-5"><div className="flex items-start justify-between gap-3 p-5"><div><h2 className="font-display text-lg font-bold">Your pockets</h2><p className="mt-1 text-sm text-muted-foreground">Balances across your accounts</p></div><Link className="text-sm font-semibold text-brand underline-offset-4 hover:underline" href="/pockets">Manage</Link></div><div className="divide-y divide-border">{existingAccounts.slice(0, 5).map((account) => <div className="flex items-center justify-between gap-3 px-5 py-3.5" key={account.id}><div className="min-w-0"><p className="truncate text-sm font-semibold">{account.name}</p><p className="mt-0.5 text-xs capitalize text-muted-foreground">{account.type.replace("-", " ")}</p></div><p className="shrink-0 text-sm font-bold tabular-nums">{new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(account.currentBalance / 100)}</p></div>)}</div></section></section> },
          { id: "activity", label: "Bills & recent activity", content: <section className="grid gap-5 lg:grid-cols-2"><UpcomingBillsCard bills={upcomingBills} accountNames={accountNames} /><RecentTransactions transactions={recentTransactions} categories={categories} accounts={accounts} /></section> },
          { id: "calendar", label: "Spending calendar", content: <SpendingCalendar days={spendingCalendar.days} monthKey={spendingCalendar.monthKey} currentMonthKey={spendingCalendar.currentMonthKey} firstWeekday={spendingCalendar.firstWeekday} daysInMonth={spendingCalendar.daysInMonth} /> },
        ]} />
      </main>
    </div>
  );
}
