"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { Command } from "cmdk";
import { useTheme } from "next-themes";
import {
  ArrowDownLeft,
  ArrowRightLeft,
  ArrowUpRight,
  Command as CommandIcon,
  Home,
  Moon,
  Search,
  Sparkles,
  Target,
  Wallet,
  Repeat2,
  ArrowLeftRight,
} from "lucide-react";
import { useTransactionDrawer, type TransactionType } from "@/features/transactions/contexts/TransactionDrawerContext";

type SearchResult = { id: string; description: string; date: string; amount: number; type: string };

const ROUTES = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { href: "/goals", label: "Goals", icon: Target },
  { href: "/insights", label: "Insights", icon: Sparkles },
  { href: "/pockets", label: "Pockets", icon: Wallet },
  { href: "/recurring", label: "Recurring", icon: Repeat2 },
];

export function CommandPalette() {
  const router = useRouter();
  const { openDrawer } = useTransactionDrawer();
  const { resolvedTheme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);

  const navigate = useCallback((href: string) => {
    setOpen(false);
    setQuery("");
    router.push(href);
  }, [router]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setSearching(true);
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Search failed");
        setResults(await response.json());
      } catch (error) {
        if (!(error instanceof DOMException && error.name === "AbortError")) setResults([]);
      } finally {
        setSearching(false);
      }
    }, 220);
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [query]);

  function chooseTransaction(type: TransactionType) {
    setOpen(false);
    setQuery("");
    openDrawer(type);
  }

  return (
    <>
      <button
        aria-label="Open command menu"
        className="fixed right-5 bottom-24 z-30 hidden h-11 items-center gap-2 rounded-full border border-border bg-surface px-4 text-xs font-semibold text-muted-foreground shadow-soft transition hover:-translate-y-0.5 hover:text-foreground lg:flex"
        onClick={() => setOpen(true)}
        type="button"
      >
        <CommandIcon className="h-4 w-4" />
        <span>Quick jump</span>
        <kbd className="rounded-md bg-surface-2 px-1.5 py-0.5 font-mono text-[10px]">⌘ K</kbd>
      </button>

      <Command.Dialog
        aria-label="MoneyMate quick actions"
        className="fixed inset-0 z-[100] flex items-start justify-center bg-[#141725]/45 px-4 pt-[12vh] backdrop-blur-sm"
        onOpenChange={setOpen}
        open={open}
      >
        <div className="w-full max-w-xl overflow-hidden rounded-[1.5rem] border border-border bg-surface shadow-lift">
          <div className="flex items-center gap-3 border-b border-border px-5">
            <Search aria-hidden="true" className="h-5 w-5 shrink-0 text-muted-foreground" />
            <Command.Input
              autoFocus
              className="h-14 w-full bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
              onValueChange={setQuery}
              placeholder="Jump somewhere or find a transaction…"
              value={query}
            />
            <kbd className="rounded-md border border-border px-2 py-1 text-[10px] text-muted-foreground">ESC</kbd>
          </div>
          <Command.List className="max-h-[min(60vh,480px)] overflow-y-auto p-2">
            <Command.Empty className="px-4 py-8 text-center text-sm text-muted-foreground">
              {searching ? "Looking through your transactions…" : query.length > 1 ? "No matching transactions." : "Nothing found. Try a page or quick action."}
            </Command.Empty>
            {!query && (
              <>
                <Command.Group heading="Navigate" className="px-2 py-2 text-xs font-semibold text-muted-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-2">
                  {ROUTES.map(({ href, label, icon: Icon }) => (
                    <Command.Item key={href} onSelect={() => navigate(href)} className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-foreground aria-selected:bg-surface-2">
                      <Icon className="h-4 w-4 text-muted-foreground" />{label}
                    </Command.Item>
                  ))}
                </Command.Group>
                <Command.Separator className="my-2 h-px bg-border" />
                <Command.Group heading="Quick add" className="px-2 py-2 text-xs font-semibold text-muted-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-2">
                  <Command.Item onSelect={() => chooseTransaction("expense")} className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-foreground aria-selected:bg-surface-2"><ArrowDownLeft className="h-4 w-4 text-expense" />Add an expense</Command.Item>
                  <Command.Item onSelect={() => chooseTransaction("income")} className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-foreground aria-selected:bg-surface-2"><ArrowUpRight className="h-4 w-4 text-income" />Add income</Command.Item>
                  <Command.Item onSelect={() => chooseTransaction("transfer")} className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-foreground aria-selected:bg-surface-2"><ArrowRightLeft className="h-4 w-4 text-brand" />Transfer money</Command.Item>
                </Command.Group>
                <Command.Separator className="my-2 h-px bg-border" />
                <Command.Group heading="Preferences" className="px-2 py-2 text-xs font-semibold text-muted-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-2">
                  <Command.Item onSelect={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")} className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-foreground aria-selected:bg-surface-2"><Moon className="h-4 w-4 text-muted-foreground" />Toggle light / dark theme</Command.Item>
                  <Command.Item onSelect={() => void signOut({ redirectTo: "/" })} className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-foreground aria-selected:bg-surface-2">Sign out</Command.Item>
                </Command.Group>
              </>
            )}
            {query && results.length > 0 && (
              <Command.Group heading="Transactions" className="px-2 py-2 text-xs font-semibold text-muted-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-2">
                {results.map((result) => (
                  <Command.Item key={result.id} onSelect={() => navigate(`/transactions?search=${encodeURIComponent(result.description)}`)} className="flex cursor-pointer items-center justify-between gap-4 rounded-xl px-3 py-2.5 text-sm text-foreground aria-selected:bg-surface-2">
                    <span className="min-w-0 truncate">{result.description}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{result.type}</span>
                  </Command.Item>
                ))}
              </Command.Group>
            )}
          </Command.List>
          <div className="flex items-center justify-between border-t border-border px-5 py-3 text-[11px] text-muted-foreground">
            <span>Use arrows to move, Enter to choose</span>
            <span>⌘ K to open</span>
          </div>
        </div>
      </Command.Dialog>
    </>
  );
}
