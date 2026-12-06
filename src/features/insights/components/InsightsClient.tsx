"use client";

import { FormEvent, useState } from "react";
import { ArrowDownRight, ArrowUpRight, LoaderCircle, MessageCircle, RefreshCw, Sparkles } from "lucide-react";
import { CatMascot } from "@/components/mascot/CatMascot";
import { SpendingCalendar } from "@/features/dashboard/components/SpendingCalendar";
import { formatCurrency } from "@/lib/format";
import { askMoneyMate, generateInsight } from "@/features/insights/actions";

type InsightPayload = { headline: string; summary: string; mood: "happy" | "proud" | "worried" | "sleepy"; tips: string[]; source: "google" | "local" };
type Category = { categoryId: string | null; name: string; color: string; icon: string | null; total: number; count: number };
type Calendar = { days: Array<{ day: number; total: number }>; month: Date; monthKey: string; currentMonthKey: string; firstWeekday: number; daysInMonth: number };
type Merchant = { name: string; total: number; count: number };

type ChatMessage = { role: "user" | "assistant"; content: string };

export function InsightsClient({ initialRecap, categories, calendar, expenseTrend, savingsRate, merchants }: { initialRecap: InsightPayload; categories: Category[]; calendar: Calendar; expenseTrend: number; savingsRate: number; merchants: Merchant[] }) {
  const [recap, setRecap] = useState(initialRecap);
  const [refreshing, setRefreshing] = useState(false);
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  async function refreshRecap() {
    setRefreshing(true);
    const result = await generateInsight();
    if (result.success) setRecap(result.data);
    else setRecap({ ...initialRecap, summary: result.error });
    setRefreshing(false);
  }

  async function submitQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const prompt = question.trim();
    if (!prompt || asking) return;
    setQuestion("");
    setMessages((current) => [...current, { role: "user", content: prompt }]);
    setAsking(true);
    const result = await askMoneyMate(prompt);
    setMessages((current) => [...current, { role: "assistant", content: result.success ? result.data : result.error }]);
    setAsking(false);
  }

  const ComparisonIcon = expenseTrend > 0 ? ArrowUpRight : ArrowDownRight;
  const expenseChangeLabel = `${Math.abs(expenseTrend).toFixed(0)}% ${expenseTrend > 0 ? "more" : "less"} than last month`;

  return (
    <div className="space-y-5">
      <section className="surface-card overflow-hidden">
        <div className="grid gap-6 bg-lavender/20 p-5 sm:p-7 md:grid-cols-[1fr_auto] md:items-center">
          <div className="flex items-start gap-4">
            <CatMascot animated mood={recap.mood} size={88} />
            <div className="min-w-0"><div className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-brand"><Sparkles className="h-3.5 w-3.5" />Month check-in</div><h2 className="mt-3 font-display text-2xl font-bold leading-tight sm:text-3xl">{recap.headline}</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{recap.summary}</p></div>
          </div>
          <button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-bold text-white transition hover:shadow-lift disabled:opacity-60" disabled={refreshing} onClick={refreshRecap} type="button">{refreshing ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}{refreshing ? "Thinking…" : "Refresh recap"}</button>
        </div>
        <div className="grid gap-3 p-5 sm:grid-cols-3 sm:p-6">
          {recap.tips.map((tip, index) => <div className="flex gap-3 rounded-2xl bg-surface-2 p-4" key={`${tip}-${index}`}><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent/50 text-xs font-bold">{index + 1}</span><p className="text-sm leading-5 text-foreground">{tip}</p></div>)}
        </div>
        <p className="px-5 pb-5 text-xs leading-5 text-muted-foreground sm:px-6">{recap.source === "google" ? "Generated with Google AI from your recent transaction descriptions and spending summaries." : "A private, on-device-style summary from your existing spending totals."} AI can make mistakes. This is a reflection tool, not financial advice.</p>
      </section>

      <section className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7"><SpendingCalendar {...calendar} /></div>
        <section className="surface-card p-5 sm:p-6 lg:col-span-5">
          <h2 className="font-display text-lg font-bold">Month compared</h2><p className="mt-1 text-sm text-muted-foreground">A simple check against last month</p>
          <div className="mt-6 flex items-center gap-4 rounded-2xl bg-surface-2 p-4">
            <span className={`grid h-12 w-12 place-items-center rounded-2xl ${expenseTrend > 0 ? "bg-coral/15 text-expense" : "bg-mint/60 text-income"}`}><ComparisonIcon aria-hidden="true" className="h-5 w-5" /></span>
            <div><p className="font-display text-2xl font-bold tabular-nums">{Math.abs(expenseTrend).toFixed(0)}%</p><p className="text-sm text-muted-foreground">{expenseChangeLabel}</p></div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-border pt-4"><span className="text-sm text-muted-foreground">Savings rate this month</span><strong className="font-display text-xl tabular-nums">{Math.round(savingsRate)}%</strong></div>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">This comparison uses your recorded transactions so far; partial months can shift as new entries come in.</p>
        </section>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <section className="surface-card p-5 sm:p-6"><h2 className="font-display text-lg font-bold">Top spending categories</h2><p className="mt-1 text-sm text-muted-foreground">Based on your tracked expenses</p>{categories.length ? <div className="mt-5 space-y-4">{categories.slice(0, 5).map((category) => <div className="flex items-center gap-3" key={category.categoryId || category.name}><span className="grid h-10 w-10 place-items-center rounded-xl text-lg" style={{ backgroundColor: `${category.color}25` }}>{category.icon || "•"}</span><div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-3"><span className="truncate text-sm font-semibold">{category.name}</span><span className="text-sm font-bold tabular-nums">{formatCurrency(category.total)}</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2"><div className="h-full rounded-full" style={{ backgroundColor: category.color, width: `${Math.min(100, category.total / Math.max(categories[0].total, 1) * 100)}%` }} /></div></div></div>)}</div> : <p className="mt-5 rounded-2xl bg-surface-2 p-4 text-sm text-muted-foreground">Add a few expenses to see your categories here.</p>}</section>
        <section className="surface-card p-5 sm:p-6"><h2 className="font-display text-lg font-bold">Most frequent descriptions</h2><p className="mt-1 text-sm text-muted-foreground">Repeated names in your expense history</p>{merchants.length ? <div className="mt-5 space-y-3">{merchants.slice(0, 5).map((merchant, index) => <div className="flex items-center justify-between gap-4 rounded-2xl bg-surface-2 px-4 py-3" key={`${merchant.name}-${index}`}><div className="min-w-0"><p className="truncate text-sm font-semibold">{merchant.name}</p><p className="mt-0.5 text-xs text-muted-foreground">{merchant.count} transaction{merchant.count === 1 ? "" : "s"}</p></div><span className="shrink-0 text-sm font-bold tabular-nums">{formatCurrency(merchant.total)}</span></div>)}</div> : <p className="mt-5 rounded-2xl bg-surface-2 p-4 text-sm text-muted-foreground">Once you have a few expenses, recurring merchants will show up here.</p>}</section>
      </section>

      <section className="surface-card overflow-hidden">
        <div className="flex items-start gap-3 border-b border-border p-5 sm:p-6"><span className="grid h-10 w-10 place-items-center rounded-2xl bg-mint/60 text-income"><MessageCircle aria-hidden="true" className="h-5 w-5" /></span><div><h2 className="font-display text-xl font-bold">Ask MoneyMate</h2><p className="mt-1 text-sm text-muted-foreground">A small question about your own numbers, no judgment attached.</p></div></div>
        <div className="space-y-4 p-5 sm:p-6">
          <div aria-live="polite" className="max-h-72 space-y-3 overflow-y-auto">
            {messages.length === 0 ? <div className="flex flex-wrap gap-2">{["What did I spend most on?", "How is this month going?", "Where could I make a small change?"].map((suggestion) => <button className="min-h-10 rounded-full border border-border bg-surface px-4 text-xs font-semibold text-muted-foreground hover:border-brand hover:text-brand" key={suggestion} onClick={() => setQuestion(suggestion)} type="button">{suggestion}</button>)}</div> : messages.map((message, index) => <div className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-6 ${message.role === "user" ? "ml-auto bg-brand text-white" : "bg-surface-2 text-foreground"}`} key={`${message.role}-${index}`}>{message.content}</div>)}
            {asking && <div className="flex items-center gap-2 text-sm text-muted-foreground"><CatMascot animated mood="sleepy" size={38} />Mochi is thinking…</div>}
          </div>
          <form className="flex gap-2" onSubmit={submitQuestion}><label className="sr-only" htmlFor="ask-moneymate">Your question</label><input className="min-h-12 min-w-0 flex-1 rounded-full border border-input bg-surface px-4 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20" id="ask-moneymate" maxLength={500} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask about your spending…" value={question} /><button className="min-h-12 rounded-full bg-brand px-5 text-sm font-bold text-white disabled:opacity-50" disabled={asking || question.trim().length < 3} type="submit">Ask</button></form>
          <p className="text-xs leading-5 text-muted-foreground">When a Google AI key is configured, a question sends aggregated totals, category names, and recent descriptions to Google. Account identifiers and credentials are never included. AI can make mistakes; don&apos;t enter sensitive details.</p>
          {messages.length > 0 && <button className="text-xs font-semibold text-brand underline underline-offset-4" onClick={() => setMessages([])} type="button">Clear conversation</button>}
        </div>
      </section>
    </div>
  );
}
