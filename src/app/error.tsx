"use client";

import { useEffect } from "react";
import Link from "next/link";
import { CatMascot } from "@/components/mascot/CatMascot";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("MoneyMate route error:", error);
  }, [error]);

  return (
    <main className="mesh-warm flex min-h-screen flex-col items-center justify-center px-5 py-16 text-center">
      <CatMascot size={140} mood="worried" />
      <p className="mt-5 text-sm font-bold uppercase tracking-[0.18em] text-expense">A little hiccup</p>
      <h1 className="mt-2 font-display text-3xl font-bold text-foreground">Mochi couldn’t load this.</h1>
      <p className="mt-3 max-w-md text-muted-foreground">Your data is still yours. Try again, or head back to your dashboard.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="min-h-11 rounded-xl bg-brand px-5 py-2.5 font-semibold text-white transition-colors hover:opacity-90">Try again</button>
        <Link href="/dashboard" className="inline-flex min-h-11 items-center rounded-xl border border-border bg-surface px-5 py-2.5 font-semibold text-foreground">Dashboard</Link>
      </div>
    </main>
  );
}
