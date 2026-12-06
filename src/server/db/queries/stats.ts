import { and, desc, eq, gte } from "drizzle-orm";
import { db } from "@/server/db";
import { transactions, userAchievements, userStats } from "@/server/db/schema";

export async function getUserStats(userId: string) {
  const [stats, achievements] = await Promise.all([
    db.select().from(userStats).where(eq(userStats.userId, userId)).limit(1),
    db.select().from(userAchievements).where(eq(userAchievements.userId, userId)).orderBy(desc(userAchievements.unlockedAt)),
  ]);
  return {
    currentStreak: stats[0]?.currentStreak ?? 0,
    longestStreak: stats[0]?.longestStreak ?? 0,
    totalXp: stats[0]?.totalXp ?? 0,
    lastActivityOn: stats[0]?.lastActivityOn ?? null,
    achievements,
  };
}

export async function getActivityCalendar(userId: string, days = 365) {
  const since = new Date();
  since.setDate(since.getDate() - Math.max(1, Math.min(days, 730)));
  const rows = await db.select({ date: transactions.date }).from(transactions).where(and(eq(transactions.userId, userId), gte(transactions.date, since)));
  const counts = new Map<string, number>();
  for (const row of rows) {
    const key = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(row.date);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return Array.from(counts, ([date, count]) => ({ date, count }));
}
