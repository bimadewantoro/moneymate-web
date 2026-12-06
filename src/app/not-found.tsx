import Link from "next/link";
import { CatMascot } from "@/components/mascot/CatMascot";

export default function NotFound() {
  return (
    <main className="mesh-warm flex min-h-screen flex-col items-center justify-center px-5 py-16 text-center">
      <CatMascot size={150} mood="worried" />
      <p className="mt-5 text-sm font-bold uppercase tracking-[0.18em] text-brand">404 · Wrong pocket</p>
      <h1 className="mt-2 font-display text-3xl font-bold text-foreground">This page wandered off.</h1>
      <p className="mt-3 max-w-md text-muted-foreground">The link may be old, or Mochi may have hidden this page under the sofa.</p>
      <Link href="/" className="mt-7 inline-flex min-h-11 items-center rounded-xl bg-brand px-5 py-2.5 font-semibold text-white transition-[background-color,transform] duration-200 hover:-translate-y-px hover:brightness-105 active:scale-[0.98]">Back to MoneyMate</Link>
    </main>
  );
}
