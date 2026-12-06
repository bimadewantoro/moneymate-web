"use client";

import { useSyncExternalStore } from "react";
import { Eye, EyeOff, Wallet } from "lucide-react";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { formatCurrency } from "@/lib/format";

interface AccountBalance {
  id: string;
  name: string;
  type: string;
  currentBalance: number;
}

interface TotalBalanceCardProps {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  accounts: AccountBalance[];
  sparklineData?: number[];
}

const STORAGE_KEY = "moneymate:hide-balances";
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}
function readHidden() {
  return typeof window !== "undefined" && window.localStorage.getItem(STORAGE_KEY) === "true";
}
function serverHidden() { return false; }

function sparklinePath(values: number[]) {
  if (values.length < 2) return "";
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(1, max - min);
  return values.map((value, index) => {
    const x = (index / (values.length - 1)) * 100;
    const y = 32 - ((value - min) / range) * 27;
    return `${index ? "L" : "M"}${x} ${y}`;
  }).join(" ");
}

export function TotalBalanceCard({ totalBalance, monthlyIncome, monthlyExpenses, accounts, sparklineData = [] }: TotalBalanceCardProps) {
  const hidden = useSyncExternalStore(subscribe, readHidden, serverHidden);
  const toggle = () => {
    window.localStorage.setItem(STORAGE_KEY, String(!hidden));
    listeners.forEach((listener) => listener());
  };
  const net = monthlyIncome - monthlyExpenses;

  return (
    <section className="balance-hero relative isolate overflow-hidden rounded-card p-5 text-white shadow-lift sm:p-7 lg:min-h-[17rem]">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-accent/20 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-mint/20 blur-3xl" />
      <div className="relative flex h-full flex-col justify-between gap-7">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-white/15"><Wallet aria-hidden="true" className="h-5 w-5" /></span>
            <div><p className="text-sm font-semibold text-white/90">Your money, at a glance</p><p className="mt-0.5 text-xs text-white/70">Across {accounts.length} pocket{accounts.length === 1 ? "" : "s"}</p></div>
          </div>
          <button aria-label={hidden ? "Show balances" : "Hide balances"} className="grid h-10 w-10 place-items-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white" onClick={toggle} type="button">
            {hidden ? <Eye aria-hidden="true" className="h-4 w-4" /> : <EyeOff aria-hidden="true" className="h-4 w-4" />}
          </button>
        </div>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-white/70">Total balance</p>
            <p className="mt-1 font-display text-4xl font-bold tracking-tight tabular-nums sm:text-5xl" aria-live="polite">
              {hidden ? <span aria-label="Balance hidden">••••••••</span> : <AnimatedNumber value={totalBalance} />}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
              <div><p className="text-[11px] font-semibold uppercase tracking-wide text-white/65">Income this month</p><p className="mt-1 text-sm font-bold tabular-nums">{hidden ? "••••••" : formatCurrency(monthlyIncome)}</p></div>
              <span aria-hidden="true" className="h-8 w-px bg-white/20" />
              <div><p className="text-[11px] font-semibold uppercase tracking-wide text-white/65">Spent this month</p><p className="mt-1 text-sm font-bold tabular-nums">{hidden ? "••••••" : formatCurrency(monthlyExpenses)}</p></div>
              <span className="inline-flex items-center rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold text-white">{net >= 0 ? "Month is in the green" : "Spending is ahead"}</span>
            </div>
          </div>
          <div className="flex min-w-[150px] items-end justify-between gap-5 md:block md:w-44">
            <div className="w-full">
              <div className="mb-2 flex items-center justify-between text-[11px] font-semibold text-white/70"><span>Monthly net</span><span>{net >= 0 ? "+" : "−"}{hidden ? "••••" : formatCurrency(Math.abs(net))}</span></div>
              <svg aria-label="Monthly balance trend" className="h-12 w-full overflow-visible" preserveAspectRatio="none" role="img" viewBox="0 0 100 36">
                <path d={sparklinePath(sparklineData)} fill="none" stroke="rgba(255,255,255,.3)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="7" />
                <path d={sparklinePath(sparklineData)} fill="none" stroke="#f3d46f" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
