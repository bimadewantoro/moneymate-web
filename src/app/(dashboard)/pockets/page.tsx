import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getUserAccountsWithBalances } from "@/server/db/queries/accounts";
import { getUserCategories } from "@/server/db/queries/categories";
import { AccountsSection } from "@/features/settings/components/AccountsSection";
import { CategoriesSection } from "@/features/settings/components/CategoriesSection";
import { CatMascot } from "@/components/mascot/CatMascot";
import { formatCurrency } from "@/lib/format";

export default async function PocketsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/signin");
  }

  const [accounts, categories] = await Promise.all([
    getUserAccountsWithBalances(session.user.id),
    getUserCategories(session.user.id),
  ]);

  const totalBalance = accounts.reduce((total, account) => total + account.currentBalance, 0);

  return (
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 rounded-3xl border border-border bg-surface p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div>
            <p className="text-sm font-semibold text-brand-2">Your money, sorted your way</p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-foreground">Pockets</h1>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">Bring your accounts into one view and give each pocket a color that feels like you.</p>
            <p className="mt-4 text-sm text-muted-foreground">Total across active pockets</p>
            <p className="font-display text-2xl font-bold text-foreground">{formatCurrency(totalBalance, "IDR")}</p>
          </div>
          <CatMascot size={112} mood="proud" className="self-center sm:self-auto" />
        </header>
        {/* Finance Accounts Section */}
        <AccountsSection 
          accounts={accounts.map(acc => ({
            ...acc,
            initialBalance: acc.initialBalance / 100,
            currentBalance: acc.currentBalance / 100,
          }))} 
        />

        {/* Categories Section */}
        <CategoriesSection categories={categories} />
      </main>
  );
}
