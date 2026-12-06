import { auth } from "@/auth";
import { db } from "@/server/db";
import { transactions } from "@/server/db/schema";
import { and, desc, eq, like } from "drizzle-orm";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(request.url);
  const query = url.searchParams.get("q")?.trim().slice(0, 80) ?? "";
  if (query.length < 2) return Response.json([]);

  try {
    const matches = await db
      .select({
        id: transactions.id,
        description: transactions.description,
        date: transactions.date,
        amount: transactions.amount,
        type: transactions.type,
      })
      .from(transactions)
      .where(and(eq(transactions.userId, session.user.id), like(transactions.description, `%${query}%`)))
      .orderBy(desc(transactions.date))
      .limit(20);

    return Response.json(matches.map((row) => ({
      id: row.id,
      description: row.description || "Untitled transaction",
      date: row.date,
      amount: row.amount,
      type: row.type,
    })), {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    console.error("Transaction search failed:", error);
    return Response.json({ error: "Search is unavailable right now" }, { status: 500 });
  }
}
