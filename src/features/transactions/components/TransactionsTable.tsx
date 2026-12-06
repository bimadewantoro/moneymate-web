"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { Download, Pencil, Plus, Trash2 } from "lucide-react";
import { useTransactionDrawer } from "@/features/transactions/contexts/TransactionDrawerContext";
import { bulkDeleteTransactionsAction, bulkSetTransactionCategoryAction, deleteTransactionAction } from "@/features/transactions/actions";
import { downloadCsv, toCsv } from "@/lib/csv";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  createColumnHelper,
  SortingState,
} from "@tanstack/react-table";
import { EditTransactionModal } from "./EditTransactionModal";
import { TransactionFilters, FilterState, defaultFilters } from "./TransactionFilters";

interface Transaction {
  id: string;
  amount: number;
  description: string | null;
  categoryId: string | null;
  type: "income" | "expense" | "transfer";
  fromAccountId: string | null;
  toAccountId: string | null;
  date: Date;
  notes?: string | null;
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
}

interface Account {
  id: string;
  name: string;
  type: "bank" | "cash" | "e-wallet" | "investment" | "credit-card" | "other";
}

interface Category {
  id: string;
  name: string;
  type: "income" | "expense";
  color: string;
  icon: string | null;
}

interface TransactionsTableProps {
  transactions: Transaction[];
  accounts: Account[];
  categories: Category[];
  initialTypeFilter?: "income" | "expense" | "transfer";
  initialCategoryFilter?: string;
  initialAccountFilter?: string;
}

const ACCOUNT_ICONS: Record<string, string> = {
  bank: "🏦",
  cash: "💵",
  "e-wallet": "📱",
  investment: "📈",
  "credit-card": "💳",
  other: "💳",
};

const columnHelper = createColumnHelper<Transaction>();

export function TransactionsTable({
  transactions,
  accounts,
  categories,
  initialTypeFilter,
  initialCategoryFilter,
  initialAccountFilter,
}: TransactionsTableProps) {
  // Initialize filters from URL params
  const initialFilters: FilterState = {
    ...defaultFilters,
    transactionType: initialTypeFilter || "all",
    selectedCategories: initialCategoryFilter ? [initialCategoryFilter] : [],
    selectedAccounts: initialAccountFilter ? [initialAccountFilter] : [],
  };

  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirmDeleteIds, setConfirmDeleteIds] = useState<string[] | null>(null);
  const [bulkCategoryId, setBulkCategoryId] = useState("");
  const { openDrawer } = useTransactionDrawer();

  // Derive sorting state from filters
  const sorting: SortingState = useMemo(() => {
    switch (filters.sortBy) {
      case "date-asc":
        return [{ id: "date", desc: false }];
      case "amount-desc":
        return [{ id: "amount", desc: true }];
      case "amount-asc":
        return [{ id: "amount", desc: false }];
      case "date-desc":
      default:
        return [{ id: "date", desc: true }];
    }
  }, [filters.sortBy]);

  const accountMap = useMemo(
    () => new Map(accounts.map((a) => [a.id, a])),
    [accounts]
  );

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  // Apply all filters to transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      // Date range filter
      if (filters.dateRange.start || filters.dateRange.end) {
        const txDate = new Date(tx.date);
        if (filters.dateRange.start && txDate < filters.dateRange.start) {
          return false;
        }
        if (filters.dateRange.end && txDate > filters.dateRange.end) {
          return false;
        }
      }

      // Transaction type filter
      if (filters.transactionType !== "all" && tx.type !== filters.transactionType) {
        return false;
      }

      // Category filter
      if (filters.selectedCategories.length > 0) {
        if (tx.type === "transfer") {
          return false;
        }
        if (!tx.categoryId || !filters.selectedCategories.includes(tx.categoryId)) {
          return false;
        }
      }

      // Account filter - for transfers, check both source and destination
      if (filters.selectedAccounts.length > 0) {
        const matchesAccount = 
          (tx.fromAccountId && filters.selectedAccounts.includes(tx.fromAccountId)) ||
          (tx.toAccountId && filters.selectedAccounts.includes(tx.toAccountId));
        if (!matchesAccount) {
          return false;
        }
      }

      // Uncategorized filter
      if (filters.uncategorizedOnly && tx.type !== "transfer") {
        if (tx.categoryId !== null) {
          return false;
        }
      }

      // Search filter - search in description
      if (filters.searchQuery) {
        const searchLower = filters.searchQuery.toLowerCase();
        const descriptionMatch = tx.description?.toLowerCase().includes(searchLower);
        if (!descriptionMatch) {
          return false;
        }
      }

      return true;
    });
  }, [transactions, filters]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(date));
  };

  const handleDelete = (id: string) => setConfirmDeleteIds([id]);

  const toggleSelected = (id: string, checked: boolean) => {
    setSelectedIds((current) => {
      if (!checked) return current.filter((selectedId) => selectedId !== id);
      if (current.includes(id)) return current;
      if (current.length >= 100) {
        toast.error("Select up to 100 transactions at a time");
        return current;
      }
      return [...current, id];
    });
  };

  const confirmDelete = async () => {
    if (!confirmDeleteIds?.length) return;
    setDeletingId(confirmDeleteIds.length === 1 ? confirmDeleteIds[0] : "bulk");
    try {
      const result = confirmDeleteIds.length === 1
        ? await deleteTransactionAction(confirmDeleteIds[0])
        : await bulkDeleteTransactionsAction(confirmDeleteIds);
      if (result.success) {
        toast.success(`${confirmDeleteIds.length === 1 ? "Transaction" : `${result.data} transactions`} deleted`);
        setSelectedIds((current) => current.filter((id) => !confirmDeleteIds.includes(id)));
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      console.error("Error deleting transaction:", error);
      toast.error("Could not delete the selected transactions");
    } finally {
      setDeletingId(null);
      setConfirmDeleteIds(null);
    }
  };

  const exportTransactions = (rows: Transaction[]) => {
    if (!rows.length) return toast.error("There are no transactions to export");
    const csvRows = rows.map((tx) => ({
      Date: new Date(tx.date).toLocaleDateString("id-ID"),
      Type: tx.type,
      Description: tx.description ?? "",
      Category: tx.categoryId ? categoryMap.get(tx.categoryId)?.name ?? "" : "",
      Account: tx.type === "transfer"
        ? `${accountMap.get(tx.fromAccountId ?? "")?.name ?? ""} → ${accountMap.get(tx.toAccountId ?? "")?.name ?? ""}`
        : tx.type === "income"
          ? accountMap.get(tx.toAccountId ?? "")?.name ?? ""
          : accountMap.get(tx.fromAccountId ?? "")?.name ?? "",
      Amount: tx.amount,
      Currency: "IDR",
    }));
    downloadCsv(`moneymate-transactions-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(csvRows));
    toast.success(`Exported ${rows.length} transactions`);
  };

  const bulkCategorize = async () => {
    if (!bulkCategoryId || !selectedIds.length) return;
    const result = await bulkSetTransactionCategoryAction(selectedIds, bulkCategoryId);
    if (result.success) {
      toast.success(`Category updated for ${result.data} transactions`);
      setSelectedIds([]);
      setBulkCategoryId("");
    } else toast.error(result.error);
  };

  const selectedType = selectedIds.length
    ? new Set(transactions.filter((tx) => selectedIds.includes(tx.id)).map((tx) => tx.type))
    : new Set<string>();
  const bulkCategories = selectedType.size === 1 && !selectedType.has("transfer")
    ? categories.filter((category) => category.type === [...selectedType][0])
    : [];

  const columns = useMemo(
    () => [
      columnHelper.accessor("date", {
        header: "Date",
        cell: (info) => (
          <span className="text-slate-600">
            {formatDate(info.getValue())}
          </span>
        ),
        sortingFn: "datetime",
      }),
      columnHelper.accessor("type", {
        header: "Type",
        cell: (info) => {
          const type = info.getValue();
          const styles = {
            income: "bg-green-100 text-green-700",
            expense: "bg-red-100 text-red-700",
            transfer: "bg-blue-100 text-blue-700",
          };
          const icons = { income: "💰", expense: "💸", transfer: "🔄" };
          return (
            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${styles[type]}`}>
              {icons[type]} {type}
            </span>
          );
        },
        filterFn: "equals",
      }),
      columnHelper.accessor("description", {
        header: "Description",
        cell: (info) => {
          const value = info.getValue();
          const row = info.row.original;
          const category = row.categoryId ? categoryMap.get(row.categoryId) : null;
          
          return (
            <div>
              <p className="text-slate-900 font-medium">
                {value || (row.type === "transfer" ? "Transfer" : "No description")}
              </p>
              {category && (
                <span
                  className="inline-flex items-center gap-1 text-xs mt-1"
                  style={{ color: category.color }}
                >
                  {category.icon || "📁"} {category.name}
                </span>
              )}
            </div>
          );
        },
      }),
      columnHelper.display({
        id: "accounts",
        header: "Account(s)",
        cell: (info) => {
          const row = info.row.original;
          const fromAccount = row.fromAccountId ? accountMap.get(row.fromAccountId) : null;
          const toAccount = row.toAccountId ? accountMap.get(row.toAccountId) : null;

          if (row.type === "transfer") {
            return (
              <div className="flex items-center gap-2 text-sm">
                {fromAccount && (
                  <span className="text-slate-700">
                    {ACCOUNT_ICONS[fromAccount.type]} {fromAccount.name}
                  </span>
                )}
                <span className="text-slate-400">→</span>
                {toAccount && (
                  <span className="text-slate-700">
                    {ACCOUNT_ICONS[toAccount.type]} {toAccount.name}
                  </span>
                )}
              </div>
            );
          }

          const account = row.type === "income" ? toAccount : fromAccount;
          return account ? (
            <span className="text-slate-700 text-sm">
              {ACCOUNT_ICONS[account.type]} {account.name}
            </span>
          ) : (
            <span className="text-slate-400 text-sm">—</span>
          );
        },
      }),
      columnHelper.accessor("amount", {
        header: () => <div className="text-right">Amount</div>,
        cell: (info) => {
          const type = info.row.original.type;
          const amount = info.getValue();
          const colorClass = {
            income: "text-green-600",
            expense: "text-red-600",
            transfer: "text-blue-600",
          };
          const prefix = { income: "+", expense: "-", transfer: "" };

          return (
            <div className={`text-right font-medium ${colorClass[type]}`}>
              {prefix[type]}{formatCurrency(amount)}
            </div>
          );
        },
      }),
      columnHelper.display({
        id: "actions",
        header: "",
        cell: (info) => (
          <div className="flex items-center gap-1">
            <button
              onClick={() => setEditingTransaction(info.row.original)}
              className="p-2 text-muted-foreground hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
              title="Edit transaction"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            </button>
            <button
              onClick={() => handleDelete(info.row.original.id)}
              disabled={deletingId === info.row.original.id}
              className="p-2 text-muted-foreground hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
              title="Delete transaction"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          </div>
        ),
      }),
      // Hidden column for category filtering
      columnHelper.accessor("categoryId", {
        header: "",
        cell: () => null,
        enableHiding: true,
      }),
    ],
    [accountMap, categoryMap, deletingId, setEditingTransaction]
  );

  const table = useReactTable({
    data: filteredTransactions,
    columns,
    state: {
      sorting,
      columnVisibility: {
        categoryId: false, // Hide the categoryId column
      },
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: 10,
      },
    },
  });

  return (
    <div>
      {/* Actions and filters */}
      <div className="px-4 sm:px-6 py-4 border-b border-slate-100 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => openDrawer()} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm hover:opacity-90">
              <Plus className="h-4 w-4" /> New transaction
            </button>
            <button type="button" onClick={() => exportTransactions(selectedIds.length ? transactions.filter((tx) => selectedIds.includes(tx.id)) : filteredTransactions)} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-surface-2">
              <Download className="h-4 w-4" /> Export {selectedIds.length ? `(${selectedIds.length})` : "filtered"}
            </button>
          </div>
          <span className="text-sm text-muted-foreground">Select rows to bulk edit</span>
        </div>
        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-surface-2 p-3" aria-live="polite">
            <span className="mr-1 text-sm font-medium">{selectedIds.length} selected</span>
            {bulkCategories.length > 0 && (
              <>
                <select aria-label="Set category for selected transactions" value={bulkCategoryId} onChange={(event) => setBulkCategoryId(event.target.value)} className="min-h-10 rounded-lg border border-border bg-background px-3 text-sm">
                  <option value="">Choose category…</option>
                  {bulkCategories.map((category) => <option key={category.id} value={category.id}>{category.icon || "📁"} {category.name}</option>)}
                </select>
                <button type="button" onClick={bulkCategorize} disabled={!bulkCategoryId} className="min-h-10 rounded-lg border border-border bg-background px-3 text-sm font-medium disabled:opacity-50">Apply category</button>
              </>
            )}
            <button type="button" onClick={() => setConfirmDeleteIds(selectedIds)} className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-danger hover:bg-danger/10"><Trash2 className="h-4 w-4" /> Delete selected</button>
            <button type="button" onClick={() => setSelectedIds([])} className="min-h-10 rounded-lg px-3 text-sm text-muted-foreground hover:bg-background">Clear selection</button>
          </div>
        )}
        <TransactionFilters
          accounts={accounts}
          categories={categories}
          filters={filters}
          onFiltersChange={setFilters}
          totalResults={filteredTransactions.length}
        />
      </div>

      {/* Table */}
      {filteredTransactions.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <div className="text-4xl mb-3">🔍</div>
          <h3 className="text-lg font-medium text-slate-900 mb-1">
            No transactions found
          </h3>
          <p className="text-slate-500 mb-4">
            Try adjusting your filters to see more results
          </p>
          <button
            onClick={() => setFilters(defaultFilters)}
            className="inline-flex items-center px-4 py-2 border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <>
        <div className="space-y-3 p-4 md:hidden">
          {table.getRowModel().rows.map((row) => {
            const tx = row.original;
            const category = tx.categoryId ? categoryMap.get(tx.categoryId) : null;
            const fromAccount = tx.fromAccountId ? accountMap.get(tx.fromAccountId) : null;
            const toAccount = tx.toAccountId ? accountMap.get(tx.toAccountId) : null;
            const accountLabel = tx.type === "transfer"
              ? `${fromAccount?.name ?? "Pocket"} → ${toAccount?.name ?? "Pocket"}`
              : tx.type === "income" ? toAccount?.name : fromAccount?.name;
            const amountPrefix = tx.type === "income" ? "+" : tx.type === "expense" ? "−" : "";
            return (
              <article key={tx.id} className={`rounded-2xl border border-border bg-surface p-4 ${selectedIds.includes(tx.id) ? "ring-2 ring-brand/40" : ""}`}>
                <div className="flex items-start gap-3">
                  <input type="checkbox" aria-label={`Select ${tx.description || "transaction"}`} checked={selectedIds.includes(tx.id)} onChange={(event) => toggleSelected(tx.id, event.target.checked)} className="mt-1 h-4 w-4 rounded border-border accent-brand" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">{tx.description || (tx.type === "transfer" ? "Transfer" : "No description")}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{formatDate(tx.date)}{accountLabel ? ` · ${accountLabel}` : ""}</p>
                      </div>
                      <p className={`shrink-0 text-sm font-bold tabular-nums ${tx.type === "income" ? "text-income" : tx.type === "expense" ? "text-expense" : "text-brand"}`}>{amountPrefix}{formatCurrency(tx.amount)}</p>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-1 text-xs font-medium text-muted-foreground">{tx.type}{category ? ` · ${category.icon || "📁"} ${category.name}` : ""}</span>
                      <div className="flex gap-1">
                        <button type="button" aria-label={`Edit ${tx.description || "transaction"}`} onClick={() => setEditingTransaction(tx)} className="grid h-10 w-10 place-items-center rounded-lg text-muted-foreground hover:bg-surface-2 hover:text-brand"><Pencil className="h-4 w-4" /></button>
                        <button type="button" aria-label={`Delete ${tx.description || "transaction"}`} onClick={() => handleDelete(tx.id)} className="grid h-10 w-10 place-items-center rounded-lg text-muted-foreground hover:bg-red-50 hover:text-red-700"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id} className="border-b border-slate-100">
                  <th className="px-4 py-3 text-left">
                    <input type="checkbox" aria-label="Select up to 100 filtered transactions" checked={filteredTransactions.length > 0 && filteredTransactions.slice(0, 100).every((tx) => selectedIds.includes(tx.id))} onChange={(event) => setSelectedIds(event.target.checked ? filteredTransactions.slice(0, 100).map((tx) => tx.id) : [])} className="h-4 w-4 rounded border-border accent-brand" />
                  </th>
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider"
                    >
                      {header.isPlaceholder ? null : (
                        <div
                          className={
                            header.column.getCanSort()
                              ? "cursor-pointer select-none hover:text-slate-700 flex items-center gap-1"
                              : ""
                          }
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                          {{
                            asc: " 🔼",
                            desc: " 🔽",
                          }[header.column.getIsSorted() as string] ?? null}
                        </div>
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-slate-100">
              {table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className={`hover:bg-slate-50 transition-colors ${selectedIds.includes(row.original.id) ? "bg-brand/5" : ""}`}
                >
                  <td className="px-4 py-4">
                    <input type="checkbox" aria-label={`Select ${row.original.description || "transaction"}`} checked={selectedIds.includes(row.original.id)} onChange={(event) => toggleSelected(row.original.id, event.target.checked)} className="h-4 w-4 rounded border-border accent-brand" />
                  </td>
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-6 py-4 whitespace-nowrap">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}

      {/* Pagination */}
      {filteredTransactions.length > 0 && (
        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between">
          <div className="text-sm text-slate-500">
            Showing {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1} to{" "}
            {Math.min(
              (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
              filteredTransactions.length
            )}{" "}
            of {filteredTransactions.length} results
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="px-3 py-1 border border-slate-200 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-100 transition-colors"
            >
              Previous
            </button>
            <span className="px-3 py-1 text-sm text-slate-600">
              Page {table.getState().pagination.pageIndex + 1} of {Math.max(1, table.getPageCount())}
            </span>
            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="px-3 py-1 border border-slate-200 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-100 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {confirmDeleteIds && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/45 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setConfirmDeleteIds(null); }}>
          <section role="alertdialog" aria-modal="true" aria-labelledby="delete-transactions-title" aria-describedby="delete-transactions-description" className="w-full max-w-md rounded-2xl bg-background p-6 shadow-2xl">
            <h2 id="delete-transactions-title" className="text-lg font-semibold text-foreground">Delete {confirmDeleteIds.length === 1 ? "transaction" : `${confirmDeleteIds.length} transactions` }?</h2>
            <p id="delete-transactions-description" className="mt-2 text-sm text-muted-foreground">This cannot be undone. The selected records will be removed from your history.</p>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmDeleteIds(null)} className="min-h-10 rounded-lg border border-border px-4 text-sm font-medium">Keep transactions</button>
              <button type="button" onClick={confirmDelete} disabled={deletingId !== null} className="min-h-10 rounded-lg bg-danger px-4 text-sm font-semibold text-white disabled:opacity-60">{deletingId !== null ? "Deleting…" : "Delete"}</button>
            </div>
          </section>
        </div>
      )}

      {/* Edit Transaction Modal */}
      {editingTransaction && (
        <EditTransactionModal
          transaction={editingTransaction}
          accounts={accounts}
          categories={categories}
          isOpen={!!editingTransaction}
          onClose={() => setEditingTransaction(null)}
        />
      )}
    </div>
  );
}
