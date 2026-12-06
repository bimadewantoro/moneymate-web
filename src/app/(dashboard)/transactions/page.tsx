import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getUserTransactions } from "@/server/db/queries/transactions";
import {
  getActiveFinanceAccounts,
} from "@/server/db/queries/accounts";
import { getActiveCategories } from "@/server/db/queries/categories";
import { getUserTransactionTags } from "@/server/db/queries/tags";
import { TransactionsTable } from "@/features/transactions/components/TransactionsTable";
import { ImportWithAiButton } from "@/features/statements/components/ImportWithAiButton";


interface PageProps {
  searchParams: Promise<{
    type?: string;
    category?: string;
    account?: string;
  }>;
}

export default async function TransactionsPage({ searchParams }: PageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/signin");
  }

  const params = await searchParams;

  const [transactions, accounts, categories, transactionTagRows] = await Promise.all([
    getUserTransactions(session.user.id),
    getActiveFinanceAccounts(session.user.id),
    getActiveCategories(session.user.id),
    getUserTransactionTags(session.user.id),
  ]);
  const tagsByTransaction = transactionTagRows.reduce<Record<string, string[]>>((grouped, tag) => {
    (grouped[tag.transactionId] ??= []).push(tag.name);
    return grouped;
  }, {});

  // Convert amounts from cents to display values
  const displayTransactions = transactions.map((tx) => ({
    ...tx,
    amount: tx.amount / 100,
  }));

  // Get filter title based on params
  const getFilterTitle = () => {
    if (params.category) {
      const cat = categories.find(c => c.id === params.category);
      return cat ? `${cat.icon || "📁"} ${cat.name}` : "Filtered";
    }
    if (params.type) {
      return params.type === "income" ? "💰 Income" : params.type === "expense" ? "💸 Expenses" : "🔄 Transfers";
    }
    return null;
  };

  const filterTitle = getFilterTitle();

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Transactions</h1>
          <p className="mt-1 text-sm text-muted-foreground">Track, search, and tidy up your money activity.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {filterTitle && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Filtered by: {filterTitle}</span>
              <Link href="/transactions" className="font-medium text-brand hover:underline">Clear</Link>
            </div>
          )}
          <ImportWithAiButton accounts={accounts} categories={categories} className="min-h-11 rounded-xl px-3 sm:px-4" />
        </div>
      </header>

      <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm" aria-label="Transaction history">
        <div className="border-b border-border px-4 py-4 sm:px-6">
          <h2 className="text-lg font-semibold text-foreground">Transaction history</h2>
          <p className="text-sm text-muted-foreground">{displayTransactions.length} transaction{displayTransactions.length !== 1 ? "s" : ""} loaded</p>
        </div>
        {accounts.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="mb-3 text-4xl" aria-hidden="true">🏦</div>
            <h3 className="mb-1 text-lg font-semibold text-foreground">No pockets yet</h3>
            <p className="mb-4 text-muted-foreground">Add a pocket before recording transactions.</p>
            <Link href="/pockets" className="inline-flex min-h-11 items-center rounded-xl bg-brand px-5 py-2.5 font-medium text-white">Set up pockets</Link>
          </div>
        ) : displayTransactions.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="mb-3 text-4xl" aria-hidden="true">📝</div>
            <h3 className="mb-1 text-lg font-semibold text-foreground">No transactions yet</h3>
            <p className="text-muted-foreground">Start by recording your first money moment.</p>
          </div>
        ) : (
          <TransactionsTable
            transactions={displayTransactions.map((transaction) => ({ ...transaction, tags: tagsByTransaction[transaction.id] ?? [] }))}
            accounts={accounts}
            categories={categories}
            initialTypeFilter={params.type as "income" | "expense" | "transfer" | undefined}
            initialCategoryFilter={params.category}
            initialAccountFilter={params.account}
          />
        )}
      </section>
    </div>
  );
}
