"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle, Loader2, Sparkles } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { parseStatementAction } from "../actions/parse-statement";
import { importStatementAction } from "../actions/import-statement";
import {
  PdfImportCancelledError,
  readStatementPdf,
  type PasswordReason,
} from "../lib/read-pdf";
import { MAX_IMPORT_IMAGES, readStatementImages } from "../lib/read-images";
import type {
  ImportAccountType,
  ImportCardInput,
  ParsedStatement,
  StatementTransaction,
} from "../types";
import { PdfPasswordDialog } from "./PdfPasswordDialog";

interface Account {
  id: string;
  name: string;
  type: string;
}

interface Category {
  id: string;
  name: string;
  type: "income" | "expense";
  icon: string | null;
}

interface ImportWithAiButtonProps {
  accounts: Account[];
  categories: Category[];
  className?: string;
}

type Stage = "idle" | "reading" | "analyzing" | "review" | "saving";

interface ReviewRow extends StatementTransaction {
  selected: boolean;
}

interface ReviewCard {
  key: string;
  label: string;
  last4: string;
  printedSubtotal: number | null;
  /** existing account id, or "__new__" */
  accountChoice: string;
  newAccountName: string;
  newAccountType: ImportAccountType;
  rows: ReviewRow[];
}

const NEW_ACCOUNT = "__new__";
const MAX_FILE_SIZE = 15 * 1024 * 1024;

const NEW_ACCOUNT_TYPES: Array<{ value: ImportAccountType; label: string }> = [
  { value: "credit-card", label: "💳 Credit Card" },
  { value: "bank", label: "🏦 Bank" },
  { value: "e-wallet", label: "📱 E-Wallet" },
  { value: "other", label: "🗂️ Other" },
];

const isPdf = (file: File) =>
  file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
const isImage = (file: File) => file.type.startsWith("image/");

const formatRp = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

const ACCOUNT_ICONS: Record<string, string> = {
  bank: "🏦",
  cash: "💵",
  "e-wallet": "📱",
  investment: "📈",
  "credit-card": "💳",
  other: "🗂️",
};
const accountIcon = (type: string) => ACCOUNT_ICONS[type] ?? "🗂️";

function buildReview(parsed: ParsedStatement, accounts: Account[]): ReviewCard[] {
  return parsed.cards.map((card) => {
    const label = card.label.trim().toLowerCase();
    const match = accounts.find(
      (a) =>
        a.type === parsed.sourceType &&
        ((card.last4 !== "" && a.name.includes(card.last4)) ||
          (label !== "" && a.name.toLowerCase().includes(label)))
    );
    const bank = parsed.bankName.trim();
    const label0 = card.label.trim();
    const defaultName = [
      bank && !label0.toLowerCase().includes(bank.toLowerCase()) ? bank : "",
      label0,
      card.last4,
    ]
      .filter(Boolean)
      .join(" ");
    return {
      key: card.key,
      label: card.label,
      last4: card.last4,
      printedSubtotal: card.printedSubtotal,
      accountChoice: match?.id ?? NEW_ACCOUNT,
      newAccountName: defaultName || "Imported account",
      newAccountType: parsed.sourceType,
      rows: card.transactions.map((t) => ({ ...t, selected: !t.isDuplicate })),
    };
  });
}

const inputClass =
  "w-full px-2 py-1 border border-slate-200 rounded-md text-sm bg-white text-slate-900 focus:ring-2 focus:ring-blue-600 focus:border-blue-600";

export function ImportWithAiButton({
  accounts,
  categories,
  className = "",
}: ImportWithAiButtonProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const passwordResolver = useRef<((password: string | null) => void) | null>(null);

  const [stage, setStage] = useState<Stage>("idle");
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [passwordReason, setPasswordReason] = useState<PasswordReason | null>(null);
  const [parsed, setParsed] = useState<ParsedStatement | null>(null);
  const [cards, setCards] = useState<ReviewCard[]>([]);
  const [resultMessage, setResultMessage] = useState<string | null>(null);

  const expenseCategories = categories.filter((c) => c.type === "expense");
  const incomeCategories = categories.filter((c) => c.type === "income");
  const accountTypeOf = (id: string) => accounts.find((a) => a.id === id)?.type ?? "other";
  const dialogOpen = stage !== "idle" || error !== null;

  const reset = () => {
    setStage("idle");
    setError(null);
    setParsed(null);
    setCards([]);
    setFileName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const requestPassword = (reason: PasswordReason) =>
    new Promise<string | null>((resolve) => {
      passwordResolver.current = resolve;
      setPasswordReason(reason);
    });

  const answerPassword = (password: string | null) => {
    passwordResolver.current?.(password);
    passwordResolver.current = null;
    setPasswordReason(null);
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    setFileName(files.length === 1 ? files[0].name : `${files.length} images`);

    const pdfs = files.filter(isPdf);
    const images = files.filter(isImage);

    if (pdfs.length + images.length !== files.length) {
      setError("Unsupported file type. Please select a PDF or image files (JPG, PNG, ...).");
      return;
    }
    if (pdfs.length > 0 && images.length > 0) {
      setError("Please upload either one PDF or images, not both at once.");
      return;
    }
    if (pdfs.length > 1) {
      setError("Please upload one PDF at a time.");
      return;
    }
    if (images.length > MAX_IMPORT_IMAGES) {
      setError(`Please select at most ${MAX_IMPORT_IMAGES} images at once.`);
      return;
    }
    if (files.some((f) => f.size > MAX_FILE_SIZE)) {
      setError("A file is too large. Please use files under 15MB.");
      return;
    }

    setError(null);
    setStage("reading");

    try {
      const source =
        pdfs.length === 1
          ? await readStatementPdf(pdfs[0], requestPassword)
          : await readStatementImages(images);
      setStage("analyzing");

      const result = await parseStatementAction(source);
      if (!result.success) {
        setError(result.error);
        setStage("idle");
        return;
      }

      setParsed(result.data);
      setCards(buildReview(result.data, accounts));
      setStage("review");
    } catch (err) {
      if (err instanceof PdfImportCancelledError) {
        reset();
        return;
      }
      console.error("Statement import failed:", err);
      setError(err instanceof Error ? err.message : "Failed to read the statement.");
      setStage("idle");
    }
  };

  const updateCard = (key: string, patch: Partial<ReviewCard>) =>
    setCards((prev) => prev.map((c) => (c.key === key ? { ...c, ...patch } : c)));

  const updateRow = (cardKey: string, rowId: string, patch: Partial<ReviewRow>) =>
    setCards((prev) =>
      prev.map((c) =>
        c.key === cardKey
          ? { ...c, rows: c.rows.map((r) => (r.id === rowId ? { ...r, ...patch } : r)) }
          : c
      )
    );

  const selectedCount = cards.reduce((n, c) => n + c.rows.filter((r) => r.selected).length, 0);
  const selectedTotal = cards.reduce(
    (sum, c) =>
      sum +
      c.rows
        .filter((r) => r.selected)
        .reduce((s, r) => s + (r.direction === "debit" ? r.amount : -r.amount), 0),
    0
  );
  const missingName = cards.some(
    (c) =>
      c.accountChoice === NEW_ACCOUNT &&
      !c.newAccountName.trim() &&
      c.rows.some((r) => r.selected)
  );

  const handleSave = async () => {
    const payload: ImportCardInput[] = cards
      .map((c) => ({
        accountId: c.accountChoice === NEW_ACCOUNT ? null : c.accountChoice,
        newAccountName: c.newAccountName,
        newAccountType: c.newAccountType,
        rows: c.rows
          .filter((r) => r.selected && r.amount > 0 && r.date)
          .map((r) => ({
            date: r.date,
            description: r.description,
            amount: r.amount,
            direction: r.direction,
            categoryId: r.categoryId,
            externalRef: r.externalRef,
          })),
      }))
      .filter((c) => c.rows.length > 0);

    if (payload.length === 0) return;

    setStage("saving");
    const result = await importStatementAction(payload);
    if (!result.success) {
      setError(result.error);
      setStage("review");
      return;
    }

    const { imported, skippedDuplicates, createdAccounts } = result.data;
    const parts = [`Imported ${imported} transaction${imported !== 1 ? "s" : ""}`];
    if (createdAccounts) parts.push(`created ${createdAccounts} account${createdAccounts !== 1 ? "s" : ""}`);
    if (skippedDuplicates) parts.push(`skipped ${skippedDuplicates} duplicate${skippedDuplicates !== 1 ? "s" : ""}`);
    setResultMessage(parts.join(", "));
    setTimeout(() => setResultMessage(null), 5000);

    reset();
    router.refresh();
  };

  const busy = stage === "reading" || stage === "analyzing" || stage === "saving";

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf,.pdf,image/*"
        multiple
        onChange={handleFile}
        className="hidden"
      />
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={busy}
        className={`inline-flex items-center gap-2 px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium disabled:opacity-50 ${className}`}
      >
        <Sparkles className="h-4 w-4 text-blue-600" />
        Import with AI
      </button>

      <PdfPasswordDialog
        open={passwordReason !== null}
        reason={passwordReason ?? "need"}
        fileName={fileName}
        onSubmit={(password) => answerPassword(password)}
        onCancel={() => answerPassword(null)}
      />

      <Dialog
        open={dialogOpen && passwordReason === null}
        onOpenChange={(open) => {
          if (!open && stage !== "saving") reset();
        }}
      >
        <DialogContent className="sm:w-[920px] max-h-[90vh]">
          {/* Header */}
          <div className="px-6 pt-6 pb-4 border-b border-slate-100 pr-14">
            <DialogTitle>Import with AI</DialogTitle>
            <DialogDescription className="truncate">
              {fileName || "Upload a statement PDF, or screenshots/photos of your transactions"}
            </DialogDescription>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 p-3 rounded-lg bg-red-50 text-red-700 text-sm"
              >
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {(stage === "reading" || stage === "analyzing") && (
              <div className="flex flex-col items-center gap-3 py-12 text-slate-600">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                <p className="text-sm font-medium">
                  {stage === "reading" ? "Reading the file…" : "Analyzing transactions with AI…"}
                </p>
              </div>
            )}

            {(stage === "review" || stage === "saving") && parsed && (
              <>
                {parsed.warnings.length > 0 ? (
                  <div className="p-3 rounded-lg bg-amber-50 text-amber-800 text-sm space-y-1">
                    <div className="flex items-center gap-2 font-medium">
                      <AlertTriangle className="w-4 h-4" />
                      Please double-check these rows
                    </div>
                    <ul className="list-disc pl-6">
                      {parsed.warnings.map((w) => (
                        <li key={w}>{w}</li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 text-green-700 text-sm">
                    <CheckCircle className="w-4 h-4" />
                    {parsed.printedTotal != null
                      ? `Totals match the document (${formatRp(parsed.printedTotal)})`
                      : "No totals printed to verify against. Please check the rows below before importing."}
                  </div>
                )}

                {cards.map((card) => (
                  <section key={card.key} className="border border-slate-200 rounded-xl">
                    <div className="p-4 bg-slate-50 rounded-t-xl border-b border-slate-200 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-semibold text-slate-900">
                          {accountIcon(card.accountChoice === NEW_ACCOUNT ? card.newAccountType : accountTypeOf(card.accountChoice))}{" "}
                          {card.label || parsed.bankName || "Transactions"}
                          {card.last4 && (
                            <span className="text-slate-500 font-normal"> •••• {card.last4}</span>
                          )}
                        </h3>
                        {card.printedSubtotal != null && (
                          <span className="text-sm text-slate-500">
                            Subtotal {formatRp(card.printedSubtotal)}
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-slate-600 mb-1">
                            Save to account
                          </label>
                          <select
                            value={card.accountChoice}
                            onChange={(e) => updateCard(card.key, { accountChoice: e.target.value })}
                            className={inputClass}
                          >
                            <option value={NEW_ACCOUNT}>➕ Create new account</option>
                            {accounts.map((a) => (
                              <option key={a.id} value={a.id}>
                                {a.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        {card.accountChoice === NEW_ACCOUNT && (
                          <div className="grid grid-cols-[1fr_auto] gap-2">
                            <div>
                              <label className="block text-xs font-medium text-slate-600 mb-1">
                                New account name
                              </label>
                              <input
                                type="text"
                                value={card.newAccountName}
                                onChange={(e) => updateCard(card.key, { newAccountName: e.target.value })}
                                className={inputClass}
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-slate-600 mb-1">
                                Type
                              </label>
                              <select
                                value={card.newAccountType}
                                onChange={(e) =>
                                  updateCard(card.key, {
                                    newAccountType: e.target.value as ImportAccountType,
                                  })
                                }
                                className={inputClass}
                              >
                                {NEW_ACCOUNT_TYPES.map((t) => (
                                  <option key={t.value} value={t.value}>
                                    {t.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-left text-xs text-slate-500 border-b border-slate-100">
                            <th className="px-3 py-2 w-8">
                              <input
                                type="checkbox"
                                aria-label={`Select all ${card.label} rows`}
                                checked={card.rows.length > 0 && card.rows.every((r) => r.selected)}
                                onChange={(e) =>
                                  updateCard(card.key, {
                                    rows: card.rows.map((r) => ({ ...r, selected: e.target.checked })),
                                  })
                                }
                              />
                            </th>
                            <th className="px-2 py-2 w-36">Date</th>
                            <th className="px-2 py-2">Description</th>
                            <th className="px-2 py-2 w-44">Category</th>
                            <th className="px-2 py-2 w-32 text-right">Amount (Rp)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {card.rows.map((row) => {
                            const cats = row.direction === "debit" ? expenseCategories : incomeCategories;
                            return (
                              <tr
                                key={row.id}
                                className={`border-b border-slate-50 last:border-0 ${
                                  row.selected ? "" : "opacity-50"
                                }`}
                              >
                                <td className="px-3 py-1.5">
                                  <input
                                    type="checkbox"
                                    aria-label={`Include ${row.description}`}
                                    checked={row.selected}
                                    onChange={(e) =>
                                      updateRow(card.key, row.id, { selected: e.target.checked })
                                    }
                                  />
                                </td>
                                <td className="px-2 py-1.5">
                                  <input
                                    type="date"
                                    value={row.date}
                                    onChange={(e) => updateRow(card.key, row.id, { date: e.target.value })}
                                    className={inputClass}
                                  />
                                </td>
                                <td className="px-2 py-1.5">
                                  <input
                                    type="text"
                                    value={row.description}
                                    onChange={(e) =>
                                      updateRow(card.key, row.id, { description: e.target.value })
                                    }
                                    className={inputClass}
                                  />
                                  <div className="flex gap-1.5 mt-1 empty:hidden">
                                    {row.isDuplicate && (
                                      <span className="text-[11px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                                        Already imported
                                      </span>
                                    )}
                                    {row.direction === "credit" && (
                                      <span className="text-[11px] px-1.5 py-0.5 rounded bg-green-100 text-green-800">
                                        Credit / refund
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="px-2 py-1.5">
                                  <select
                                    value={row.categoryId}
                                    onChange={(e) =>
                                      updateRow(card.key, row.id, { categoryId: e.target.value })
                                    }
                                    className={inputClass}
                                  >
                                    <option value="">No category</option>
                                    {cats.map((c) => (
                                      <option key={c.id} value={c.id}>
                                        {c.icon || "📁"} {c.name}
                                      </option>
                                    ))}
                                  </select>
                                </td>
                                <td className="px-2 py-1.5">
                                  <input
                                    type="number"
                                    min="1"
                                    step="1"
                                    value={row.amount}
                                    onChange={(e) =>
                                      updateRow(card.key, row.id, {
                                        amount: Math.max(0, Math.round(Number(e.target.value))),
                                      })
                                    }
                                    className={`${inputClass} text-right`}
                                  />
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </section>
                ))}
              </>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between gap-3">
            <p className="text-sm text-slate-500">
              {stage === "review" || stage === "saving"
                ? `${selectedCount} selected • ${formatRp(selectedTotal)}`
                : ""}
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={reset}
                disabled={stage === "saving"}
                className="px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-50"
              >
                {stage === "review" || stage === "saving" ? "Cancel" : "Close"}
              </button>
              {(stage === "review" || stage === "saving") && (
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={stage === "saving" || selectedCount === 0 || missingName}
                  className="px-5 py-2 brand-gradient text-white rounded-lg font-medium hover:shadow-md transition-shadow disabled:opacity-50 inline-flex items-center gap-2"
                >
                  {stage === "saving" ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Importing…
                    </>
                  ) : (
                    `Import ${selectedCount} transaction${selectedCount !== 1 ? "s" : ""}`
                  )}
                </button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {resultMessage && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg bg-green-600 text-white"
        >
          <CheckCircle className="h-5 w-5" />
          <span className="text-sm font-medium">{resultMessage}</span>
        </div>
      )}
    </>
  );
}
