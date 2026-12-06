
import { db } from "@/server/db";
import { userPreferences } from "@/server/db/schema";

export async function saveDashboardWidgetPreferences(
  userId: string,
  dashboardWidgets: { order: string[]; hidden: string[] },
) {
  const now = new Date();
  await db.insert(userPreferences).values({
    userId,
    dashboardWidgets,
    updatedAt: now,
  }).onConflictDoUpdate({
    target: userPreferences.userId,
    set: { dashboardWidgets, updatedAt: now },
  });
}
