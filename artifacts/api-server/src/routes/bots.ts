import { Router } from "express";
import { db, botsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const botsRouter = Router();

botsRouter.get("/bots", async (_req, res) => {
  try {
    const bots = await db.select().from(botsTable).where(eq(botsTable.active, true));
    res.json(bots.map(b => ({
      id: String(b.id),
      name: b.name,
      pair: b.pair,
      strategy: b.strategy,
      riskLevel: b.risk as "Low" | "Medium" | "High",
      monthlyPrice: parseFloat(String(b.price)),
      winRate: b.winRate,
      avgMonthlyReturn: b.avgMonthlyReturn,
      minDeposit: parseFloat(String(b.minDeposit)),
      description: b.description,
      category: b.category,
      vipOnly: b.vipOnly,
      active: b.active,
    })));
  } catch (err) {
    console.error("Failed to fetch bots:", err);
    res.status(500).json({ error: "Failed to fetch bots" });
  }
});

export default botsRouter;
