"use server";

import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/server/db";
import { insights } from "@/server/db/schema";
import { getCurrentMonthStats, getBudgetStatus, getSpendingByCategory } from "@/server/db/queries/analytics";
import { getRecentTransactions } from "@/server/db/queries/transactions";
import { formatCurrency } from "@/lib/format";
import { getGoogleGenerativeModelId } from "@/features/ai/models";
import { type Result, ok, err } from "@/types";

const recapSchema = z.object({
  headline: z.string().min(3).max(90),
  summary: z.string().min(10).max(400),
  mood: z.enum(["happy", "proud", "worried", "sleepy"]),
  tips: z.array(z.string().min(3).max(140)).max(3),
});
export type InsightPayload = z.infer<typeof recapSchema> & { source: "google" | "local" };

function cleanJson(text: string) {
  const stripped = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const first = stripped.indexOf("{");
  const last = stripped.lastIndexOf("}");
  return first >= 0 && last > first ? stripped.slice(first, last + 1) : stripped;
}

async function getMoneyContext(userId: string) {
  const [month, categories, budgets, transactions] = await Promise.all([
    getCurrentMonthStats(userId),
    getSpendingByCategory(userId),
    getBudgetStatus(userId),
    getRecentTransactions(userId, 20),
  ]);
  return {
    month: {
      income: month.income,
      expenses: month.expenses,
      net: month.net,
      savingsRate: Math.round(month.savingsRate),
      transactionCount: month.transactionCount,
    },
    topCategories: categories.slice(0, 5).map(({ name, total }) => ({ name, spent: total })),
    budgets: budgets.slice(0, 8).map(({ categoryName, monthlyBudget, spent, percentage }) => ({ categoryName, budget: monthlyBudget, spent, percentage: Math.round(percentage) })),
    recentTransactions: transactions.slice(0, 12).map(({ description, amount, type, date }) => ({ description: description || "Unlabelled transaction", amount, type, date: new Date(date).toISOString().slice(0, 10) })),
  };
}

function localRecap(context: Awaited<ReturnType<typeof getMoneyContext>>): InsightPayload {
  const top = context.topCategories[0];
  const over = context.budgets.filter((budget) => budget.percentage >= 100);
  const headline = over.length
    ? `A gentle nudge for ${over[0].categoryName}`
    : context.month.savingsRate >= 20
      ? "You're making room for future you"
      : context.month.transactionCount
        ? "Your money has a rhythm"
        : "Your month is ready to begin";
  const summary = context.month.transactionCount
    ? `You've logged ${context.month.transactionCount} transaction${context.month.transactionCount === 1 ? "" : "s"} this month, with ${formatCurrency(context.month.expenses)} in spending${top ? `. ${top.name} is your largest tracked category at ${formatCurrency(top.spent)}` : ""}.`
    : "Once you add a few transactions, MoneyMate can help you spot patterns in your month.";
  const tips = [
    over.length ? `Take a look at the ${over[0].categoryName} budget and adjust it if your plans have changed.` : "Give your largest category a quick glance before your next purchase.",
    context.month.income ? `Your current savings rate is ${context.month.savingsRate}%. A small regular transfer can help make that progress stick.` : "Add income when it arrives to get a clearer picture of your month.",
    "A quick note on unusual purchases can make next month's review more useful.",
  ];
  return { headline, summary, mood: over.length ? "worried" : context.month.savingsRate >= 20 ? "proud" : context.month.transactionCount ? "happy" : "sleepy", tips, source: "local" };
}

export async function generateInsight(): Promise<Result<InsightPayload>> {
  const session = await auth();
  if (!session?.user?.id) return err("Unauthorized");
  try {
    const context = await getMoneyContext(session.user.id);
    let payload = localRecap(context);
    if (process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
      try {
        const { text } = await generateText({
          model: google(getGoogleGenerativeModelId()),
          system: "You are MoneyMate, a concise, non-judgmental personal finance coach. Only use the supplied numbers. Do not infer or invent transactions, accounts, identity, or financial advice. Return valid JSON only.",
          prompt: `Write a short month-to-date money recap using only this data. Mention uncertainty when there is little data. Give at most 3 practical, kind tips. Do not shame. JSON shape: {\"headline\": string, \"summary\": string, \"mood\": \"happy\"|\"proud\"|\"worried\"|\"sleepy\", \"tips\": string[]}. Data: ${JSON.stringify(context)}`,
          temperature: 0.3,
        });
        const parsed = recapSchema.safeParse(JSON.parse(cleanJson(text)));
        if (parsed.success) payload = { ...parsed.data, source: "google" };
      } catch (error) {
        console.error("AI insight generation failed; using local recap:", error);
      }
    }

    const periodKey = new Date().toISOString().slice(0, 7);
    await db.insert(insights).values({ userId: session.user.id, periodKey, kind: "monthly", payload })
      .onConflictDoUpdate({ target: [insights.userId, insights.periodKey, insights.kind], set: { payload, updatedAt: new Date() } });
    return ok(payload);
  } catch (error) {
    console.error("Could not build an insight:", error);
    return err("Your recap isn't available right now. Try again in a moment.");
  }
}

function localAskFallback(context: Awaited<ReturnType<typeof getMoneyContext>>) {
  const topCategory = context.topCategories[0];
  const categorySummary = topCategory
    ? ` Your largest tracked category is ${topCategory.name} at ${formatCurrency(topCategory.spent)}.`
    : " You don't have a top spending category recorded yet.";
  return `I couldn't reach Google AI just now, but here's a quick summary of your recorded numbers: ${context.month.transactionCount} transactions and ${formatCurrency(context.month.expenses)} in expenses this month.${categorySummary} Try again later for a more detailed answer.`;
}

export async function askMoneyMate(question: string): Promise<Result<string>> {
  const session = await auth();
  if (!session?.user?.id) return err("Unauthorized");
  const cleanQuestion = question.trim().slice(0, 500);
  if (cleanQuestion.length < 3) return err("Ask a little more so Mochi knows what to look at.");
  try {
    const context = await getMoneyContext(session.user.id);
    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
      return ok(`I can see ${context.month.transactionCount} transactions this month, with ${formatCurrency(context.month.expenses)} in expenses. Add a Google AI key to ask me for a more detailed, data-grounded answer. You can also explore your ${context.topCategories[0]?.name ?? "spending"} in Insights.`);
    }
    try {
      const { text } = await generateText({
        model: google(getGoogleGenerativeModelId()),
        system: "You are Mochi, MoneyMate's kind finance companion. Be concise and non-judgmental. Only state numbers in the supplied data. Never ask for bank details, account numbers, passwords, or API keys. If the data cannot answer, say so. Give general education, not professional financial advice.",
        prompt: `Data: ${JSON.stringify(context)}\n\nQuestion: ${cleanQuestion}`,
        temperature: 0.25,
      });
      return ok(text.slice(0, 1500));
    } catch (error) {
      console.error("Ask MoneyMate AI request failed; using local summary:", error);
      return ok(localAskFallback(context));
    }
  } catch (error) {
    console.error("Ask MoneyMate failed:", error);
    return err("Mochi couldn't answer just now. Try again later.");
  }
}
