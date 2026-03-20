import { Router } from "express";
import { db, transactionsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

const transactionsRouter = Router();

transactionsRouter.get("/", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const rows = await db
      .select()
      .from(transactionsTable)
      .where(eq(transactionsTable.userId, userId))
      .orderBy(desc(transactionsTable.createdAt));
    res.json(rows.map(r => ({
      id: r.id,
      date: r.createdAt.toISOString().replace("T", " ").substring(0, 16),
      bot: r.bot,
      pair: r.pair,
      type: r.type,
      amount: r.amount,
      pnl: r.pnl,
    })));
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

export default transactionsRouter;
