import { Router } from "express";
import { db, botInstancesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

const botInstancesRouter = Router();

function generateChartData(groupId: string, investedAmount: number, currentValue: number) {
  const patterns = [
    [0, 0.2, 0.45, 0.3, 0.6, 0.75, 1],
    [0, -0.1, 0.15, 0.1, 0.4, 0.6, 1],
    [0, 0.3, 0.25, 0.5, 0.45, 0.7, 1],
  ];
  const seed = groupId.charCodeAt(groupId.length - 1) % patterns.length;
  const diff = currentValue - investedAmount;
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  return patterns[seed].map((m, i) => ({
    t: days[i],
    v: Math.round(investedAmount + diff * m),
  }));
}

botInstancesRouter.get("/", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const instances = await db.select().from(botInstancesTable).where(eq(botInstancesTable.userId, userId));

    // Group by groupId to form BotStrategyGroup[]
    const groupMap: Record<string, typeof instances> = {};
    for (const inst of instances) {
      if (!groupMap[inst.groupId]) groupMap[inst.groupId] = [];
      groupMap[inst.groupId].push(inst);
    }

    const result = Object.entries(groupMap).map(([groupId, insts]) => {
      const first = insts[0];
      return {
        id: groupId,
        name: first.botName,
        pair: first.pair,
        strategyType: first.strategyType,
        riskLevel: first.riskLevel,
        description: first.description ?? "",
        instances: insts
          .sort((a, b) => a.instanceNumber - b.instanceNumber)
          .map(inst => ({
            instanceId: String(inst.id),
            instanceNumber: inst.instanceNumber,
            investedAmount: parseFloat(String(inst.investedAmount)),
            currentValue: parseFloat(String(inst.currentValue)),
            profit: parseFloat(String(inst.profit)),
            profitPercent: parseFloat(String(inst.profitPct)),
            winRate: inst.winRate,
            status: inst.status,
            entryDate: inst.entryDate,
            lastActivity: inst.lastActivity ?? "—",
            chartData: generateChartData(
              String(inst.id),
              parseFloat(String(inst.investedAmount)),
              parseFloat(String(inst.currentValue))
            ),
          })),
      };
    });

    res.json(result);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

export default botInstancesRouter;
