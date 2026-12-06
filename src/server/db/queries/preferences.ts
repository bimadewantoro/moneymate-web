import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { userPreferences } from "@/server/db/schema";

export const DEFAULT_DASHBOARD_WIDGETS = { order: [] as string[], hidden: [] as string[] };

export async function getDashboardWidgetPreferences(userId: string) {
  const [preferences] = await db.select({ dashboardWidgets: userPreferences.dashboardWidgets })
    .from(userPreferences)
    .where(eq(userPreferences.userId, userId))
    .limit(1);
  return preferences?.dashboardWidgets ?? DEFAULT_DASHBOARD_WIDGETS;
}
