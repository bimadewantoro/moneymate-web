import { BadgeCheck, CalendarCheck, Cat, Check, CircleDollarSign, Flame, Goal, ListChecks, Trophy, Wallet } from "lucide-react";
import { ACHIEVEMENTS } from "@/lib/achievements";

const ICONS = [Cat, Flame, CalendarCheck, Trophy, Goal, BadgeCheck, Wallet, CircleDollarSign, ListChecks, Check];

export function AchievementsGrid({ unlockedKeys, compact = false }: { unlockedKeys: string[]; compact?: boolean }) {
  const unlocked = new Set(unlockedKeys);
  const items = compact ? ACHIEVEMENTS.filter((achievement) => unlocked.has(achievement.key)).slice(0, 4) : ACHIEVEMENTS;
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((achievement) => {
        const index = ACHIEVEMENTS.indexOf(achievement);
        const Icon = ICONS[index] ?? BadgeCheck;
        const isUnlocked = unlocked.has(achievement.key);
        return (
          <article className={`flex items-center gap-3 rounded-2xl border p-4 ${isUnlocked ? "border-border bg-surface" : "border-border/70 bg-surface-2/50 opacity-70"}`} key={achievement.key}>
            <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${isUnlocked ? "bg-accent/45 text-foreground" : "bg-surface-2 text-muted-foreground"}`}>
              <Icon aria-hidden="true" className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-sm font-bold">{achievement.name}</h3>
              <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{achievement.description}</p>
            </div>
            <span className="shrink-0 text-right text-[11px] font-bold text-brand">{isUnlocked ? "Unlocked" : `+${achievement.xp} XP`}</span>
          </article>
        );
      })}
      {compact && items.length === 0 && <p className="text-sm text-muted-foreground">Your first badge is waiting. Log a transaction to get started.</p>}
    </div>
  );
}
