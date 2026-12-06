import { Sparkles } from "lucide-react";
import { getLevel } from "@/lib/achievements";

export function XpBar({ totalXp }: { totalXp: number }) {
  const level = getLevel(totalXp);
  const toNext = Math.max(0, level.next.xp - totalXp);
  return (
    <section className="surface-card p-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-accent/50 text-foreground"><Sparkles aria-hidden="true" className="h-5 w-5" /></span>
          <div><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Your level</p><h2 className="font-display text-xl font-bold">{level.current.title}</h2></div>
        </div>
        <p className="font-display text-lg font-bold tabular-nums">{totalXp.toLocaleString("en-US")} <span className="font-sans text-xs font-semibold text-muted-foreground">XP</span></p>
      </div>
      <div aria-label={`${Math.round(level.progress)}% to ${level.next.title}`} className="mt-5 h-3 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={Math.round(level.progress)} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-brand transition-[width] duration-700" style={{ width: `${level.progress}%` }} />
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{toNext === 0 ? "Top level reached — Mochi is impressed." : `${toNext.toLocaleString("en-US")} XP to ${level.next.title}`}</p>
    </section>
  );
}
