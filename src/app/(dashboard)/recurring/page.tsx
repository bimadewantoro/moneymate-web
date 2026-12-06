import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { RecurringManager } from "@/features/recurring/components/RecurringManager";
import { getRecurringTransactions } from "@/server/db/queries/recurring";
import { getActiveFinanceAccounts } from "@/server/db/queries/accounts";
import { getActiveCategories } from "@/server/db/queries/categories";

export default async function RecurringPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/signin");
  const [rules, accounts, categories] = await Promise.all([
    getRecurringTransactions(session.user.id),
    getActiveFinanceAccounts(session.user.id),
    getActiveCategories(session.user.id),
  ]);

  return (
    <div className="min-h-screen bg-background">
      <header className="page-titlebar hidden md:block">
        <h1 className="font-display text-2xl font-bold">Recurring &amp; bills</h1>
        <p className="mt-1 text-sm text-muted-foreground">A little less to remember each month.</p>
      </header>
      <main className="mx-auto max-w-6xl space-y-7 px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 md:hidden">
          <div><h1 className="font-display text-2xl font-bold">Recurring &amp; bills</h1><p className="mt-1 text-sm text-muted-foreground">Keep the regular stuff on track.</p></div>
        </div>
        <RecurringManager rules={rules} accounts={accounts} categories={categories} />
      </main>
    </div>
  );
}
