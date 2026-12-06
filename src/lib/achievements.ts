export const XP_REWARDS = {
  transaction: 10,
  streakDay: 5,
  goalCreated: 50,
  goalCompleted: 100,
} as const;

export const LEVELS = [
  { xp: 0, title: "Kitten" },
  { xp: 100, title: "Curious Cat" },
  { xp: 250, title: "Coin Collector" },
  { xp: 500, title: "Budget Boss" },
  { xp: 1000, title: "Money Master" },
  { xp: 2000, title: "Mochi Mentor" },
] as const;

export const ACHIEVEMENTS = [
  { key: "first_step", name: "First step", description: "Log your first transaction", xp: 20 },
  { key: "streak_3", name: "Three in a row", description: "Track money three days running", xp: 30 },
  { key: "streak_7", name: "A whole week", description: "Keep a seven-day streak", xp: 60 },
  { key: "streak_30", name: "Monthly rhythm", description: "Track money for 30 days", xp: 150 },
  { key: "first_goal", name: "A goal in sight", description: "Create your first savings goal", xp: 30 },
  { key: "goal_getter", name: "Goal getter", description: "Reach a savings goal", xp: 100 },
  { key: "budget_boss", name: "Budget boss", description: "Stay within every budget for a month", xp: 100 },
  { key: "savings_star", name: "Savings star", description: "Save at least 20% in a month", xp: 75 },
  { key: "categorizer", name: "Neat and tidy", description: "Categorize ten transactions", xp: 40 },
  { key: "century", name: "One hundred", description: "Log 100 transactions", xp: 100 },
] as const;

export function getLevel(totalXp: number) {
  type Level = (typeof LEVELS)[number];
  let current: Level = LEVELS[0];
  let next: Level = LEVELS[LEVELS.length - 1];
  for (let i = 0; i < LEVELS.length; i++) {
    if (totalXp >= LEVELS[i].xp) current = LEVELS[i];
    else {
      next = LEVELS[i];
      break;
    }
  }
  const progress = current === next ? 100 : Math.min(100, ((totalXp - current.xp) / (next.xp - current.xp)) * 100);
  return { current, next, progress };
}
