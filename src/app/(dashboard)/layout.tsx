import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { BottomNav } from "@/components/navigation/BottomNav";
import { MobileHeader } from "@/components/navigation/MobileHeader";
import { Sidebar } from "@/components/navigation/Sidebar";
import { DashboardShell } from "@/components/navigation/DashboardShell";
import { getActiveFinanceAccounts } from "@/server/db/queries/accounts";
import { getActiveCategories } from "@/server/db/queries/categories";
import { processRecurringTransactions } from "@/server/db/mutations/recurring";
import { getUserStats } from "@/server/db/queries/stats";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/signin");
  }

  try {
    await processRecurringTransactions(session.user.id);
  } catch (error) {
    console.error("Recurring transaction check failed:", error);
  }

  // Fetch accounts & categories for the transaction drawer
  const [accounts, categories, stats] = await Promise.all([
    getActiveFinanceAccounts(session.user.id),
    getActiveCategories(session.user.id),
    getUserStats(session.user.id),
  ]);

  const incomeCategories = categories.filter((c) => c.type === "income");
  const expenseCategories = categories.filter((c) => c.type === "expense");

  return (
    <DashboardShell
      accounts={accounts}
      incomeCategories={incomeCategories}
      expenseCategories={expenseCategories}
    >
      <div className="app-canvas min-h-screen text-foreground flex">
        {/* Desktop Sidebar */}
        <Sidebar
          userName={session.user.name}
          userImage={session.user.image}
          currentStreak={stats.currentStreak}
        />

        {/* Main content area */}
        <div className="min-w-0 flex-1">
          <MobileHeader userName={session.user.name} userImage={session.user.image} currentStreak={stats.currentStreak} />
          <main className="dashboard-main min-w-0 pb-24 md:pb-0">{children}</main>
        </div>

        {/* Mobile Bottom Nav */}
        <BottomNav />
      </div>
    </DashboardShell>
  );
}
