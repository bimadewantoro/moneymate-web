"use client";

import { Download } from "lucide-react";
import { toast } from "sonner";
import { downloadCsv, toCsv } from "@/lib/csv";

export type ExportTransaction = { date: Date | string; type: string; amount: number; description: string | null; notes?: string | null };

export function DataExportButton({ transactions }: { transactions: ExportTransaction[] }) {
  function exportData() {
    const rows = transactions.map((transaction) => ({
      date: new Date(transaction.date).toISOString().slice(0, 10),
      type: transaction.type,
      amount: transaction.amount / 100,
      description: transaction.description ?? "",
      notes: transaction.notes ?? "",
    }));
    if (!rows.length) {
      toast.info("There are no transactions to export yet.");
      return;
    }
    downloadCsv("moneymate-transactions.csv", toCsv(rows, ["date", "type", "amount", "description", "notes"]));
    toast.success("Your CSV is ready");
  }
  return <button className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-semibold text-foreground transition hover:bg-surface-2" onClick={exportData} type="button"><Download aria-hidden="true" className="h-4 w-4" />Export transactions CSV</button>;
}
