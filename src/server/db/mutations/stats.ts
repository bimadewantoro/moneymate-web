import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { transactions, userAchievements, userPreferences, userStats } from "@/server/db/schema";
import { ACHIEVEMENTS, XP_REWARDS } from "@/lib/achievements";
import { getCurrentMonthStats, getBudgetStatus } from "@/server/db/queries/analytics";
import { getGoals } from "@/server/db/queries/goals";

function dayKey(date: Date, timezone: string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

function offsetDay(key: string, offset: number) {
  const [year, month, day] = key.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + offset, 12));
  return date.toISOString().slice(0, 10);
}

export async function evaluateAchievements(userId: string) {
  const [allTransactions, goals, [stats], budgets, monthStats, unlocked] = await Promise.all([
    db.select({ id: transactions.id, categoryId: transactions.categoryId }).from(transactions).where(eq(transactions.userId, userId)),
    getGoals(userId),
    db.select().from(userStats).where(eq(userStats.userId, userId)).limit(1),
    getBudgetStatus(userId),
    getCurrentMonthStats(userId),
    db.select({ key: userAchievements.key }).from(userAchievements).where(eq(userAchievements.userId, userId)),
  ]);
  const unlockedKeys = new Set(unlocked.map((item) => item.key));
  const candidates = new Set<string>();
  if (allTransactions.length >= 1) candidates.add("first_step");
  if ((stats?.currentStreak ?? 0) >= 3) candidates.add("streak_3");
  if ((stats?.currentStreak ?? 0) >= 7) candidates.add("streak_7");
  if ((stats?.currentStreak ?? 0) >= 30) candidates.add("streak_30");
  if (goals.length > 0) candidates.add("first_goal");
  if (goals.some((goal) => goal.currentAmount >= goal.targetAmount)) candidates.add("goal_getter");
  if (allTransactions.filter((transaction) => transaction.categoryId).length >= 10) candidates.add("categorizer");
  if (allTransactions.length >= 100) candidates.add("century");
  if (budgets.length > 0 && budgets.every((budget) => budget.percentage < 100) && monthStats.transactionCount > 0) candidates.add("budget_boss");
  if (monthStats.income > 0 && monthStats.savingsRate >= 20) candidates.add("savings_star");

  const newlyUnlocked: Array<{ key: string; name: string; description: string; xp: number }> = [];
  for (const achievement of ACHIEVEMENTS) {
    if (!candidates.has(achievement.key) || unlockedKeys.has(achievement.key)) continue;
    const [inserted] = await db.insert(userAchievements).values({ userId, key: achievement.key }).onConflictDoNothing().returning({ key: userAchievements.key });
    if (inserted) newlyUnlocked.push(achievement);
  }
  if (newlyUnlocked.length) {
    const xp = newlyUnlocked.reduce((sum, item) => sum + item.xp, 0);
    await db.update(userStats).set({ totalXp: (stats?.totalXp ?? 0) + xp, updatedAt: new Date() }).where(eq(userStats.userId, userId));
  }
  return newlyUnlocked;
}

export async function recordActivity(userId: string) {
  const now = new Date();
  await db.insert(userPreferences).values({ userId }).onConflictDoNothing();
  const [preference] = await db.select({ timezone: userPreferences.timezone }).from(userPreferences).where(eq(userPreferences.userId, userId)).limit(1);
  const timezone = preference?.timezone ?? "Asia/Jakarta";
  const today = dayKey(now, timezone);
  const yesterday = offsetDay(today, -1);
  const [existing] = await db.select().from(userStats).where(eq(userStats.userId, userId)).limit(1);
  const isNewDay = existing?.lastActivityOn !== today;
  const currentStreak = !isNewDay
    ? existing?.currentStreak ?? 1
    : existing?.lastActivityOn === yesterday
      ? (existing.currentStreak ?? 0) + 1
      : 1;
  const xpGained = XP_REWARDS.transaction + (isNewDay ? XP_REWARDS.streakDay : 0);
  const totalXp = (existing?.totalXp ?? 0) + xpGained;
  const [stats] = await db.insert(userStats).values({
    userId,
    currentStreak,
    longestStreak: Math.max(existing?.longestStreak ?? 0, currentStreak),
    lastActivityOn: today,
    totalXp,
    updatedAt: now,
  }).onConflictDoUpdate({
    target: userStats.userId,
    set: {
      currentStreak,
      longestStreak: Math.max(existing?.longestStreak ?? 0, currentStreak),
      lastActivityOn: today,
      totalXp,
      updatedAt: now,
    },
  }).returning();
  const unlocked = await evaluateAchievements(userId);
  return { currentStreak: stats.currentStreak, longestStreak: stats.longestStreak, totalXp: stats.totalXp, xpGained: xpGained + unlocked.reduce((sum, item) => sum + item.xp, 0), unlocked };
}

export async function awardGoalXp(userId: string, amount: number) {
  const [stats] = await db.select().from(userStats).where(eq(userStats.userId, userId)).limit(1);
  const totalXp = (stats?.totalXp ?? 0) + amount;
  await db.insert(userStats).values({ userId, totalXp }).onConflictDoUpdate({ target: userStats.userId, set: { totalXp, updatedAt: new Date() } });
}
