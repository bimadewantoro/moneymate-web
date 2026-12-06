"use server";

import { auth } from "@/auth";
import { saveDashboardWidgetPreferences } from "@/server/db/mutations/preferences";
import { type Result, okVoid, err } from "@/types";

const WIDGET_IDS = ["overview", "shortcuts", "spending", "budget-goals", "accounts", "activity", "calendar"] as const;

export async function saveDashboardWidgetsAction(
  input: { order: string[]; hidden: string[] },
): Promise<Result<void>> {
  const session = await auth();
  if (!session?.user?.id) return err("Sign in again to save your dashboard layout");

  const allowed = new Set<string>(WIDGET_IDS);
  const requestedOrder = Array.isArray(input?.order) ? input.order.filter((id): id is string => typeof id === "string") : [];
  const requestedHidden = Array.isArray(input?.hidden) ? input.hidden.filter((id): id is string => typeof id === "string") : [];
  const order = [...new Set(requestedOrder)].filter((id) => allowed.has(id));
  const hidden = [...new Set(requestedHidden)].filter((id) => allowed.has(id));
  if (order.length !== WIDGET_IDS.length) {
    for (const id of WIDGET_IDS) if (!order.includes(id)) order.push(id);
  }

  try {
    await saveDashboardWidgetPreferences(session.user.id, { order, hidden });
    return okVoid();
  } catch (error) {
    console.error("Failed to save dashboard widgets:", error);
    return err("Your layout could not be saved. Try again in a moment.");
  }
}
