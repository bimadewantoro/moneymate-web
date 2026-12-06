import Link from "next/link";
import { Flame } from "lucide-react";

export function StreakChip({ streak }: { streak: number }) {
  return (
    <Link
      aria-label={`${streak} day activity streak. View achievements.`}
      className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-surface-2 px-3 text-sm font-semibold text-foreground transition hover:bg-accent/40"
      href="/profile?tab=achievements"
    >
      <Flame aria-hidden="true" className={`h-4 w-4 ${streak ? "text-coral" : "text-muted-foreground"}`} />
      <span>{streak ? `${streak} day${streak === 1 ? "" : "s"}` : "Start a streak"}</span>
    </Link>
  );
}
