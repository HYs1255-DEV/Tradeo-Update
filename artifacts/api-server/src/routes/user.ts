import { Router } from "express";
import { db, usersTable, userProfilesTable, botInstancesTable } from "@workspace/db";
import { eq, and, not } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

const userRouter = Router();

userRouter.get("/profile", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const profiles = await db.select().from(userProfilesTable).where(eq(userProfilesTable.userId, userId));
    const profile = profiles[0];
    const user = (req as any).user;
    res.json({
      id: userId,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
      balance: profile ? parseFloat(String(profile.balance)) : 0,
      accessLevel: profile?.accessLevel ?? "Standard",
      status: profile?.status ?? "Active",
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

userRouter.patch("/profile", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const { balance, accessLevel, status } = req.body;
    const updates: Record<string, any> = { updatedAt: new Date() };
    if (balance !== undefined) updates.balance = String(balance);
    if (accessLevel !== undefined) updates.accessLevel = accessLevel;
    if (status !== undefined) updates.status = status;
    await db.update(userProfilesTable).set(updates).where(eq(userProfilesTable.userId, userId));
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

userRouter.get("/stats", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const profiles = await db.select().from(userProfilesTable).where(eq(userProfilesTable.userId, userId));
    const profile = profiles[0];
    const balance = profile ? parseFloat(String(profile.balance)) : 0;

    const instances = await db.select().from(botInstancesTable).where(eq(botInstancesTable.userId, userId));
    const activeBots = instances.filter(i => i.status === "Active").length;
    const totalProfit = instances.reduce((sum, i) => sum + parseFloat(String(i.profit)), 0);
    const avgWinRate = instances.length > 0
      ? Math.round(instances.reduce((sum, i) => sum + i.winRate, 0) / instances.length)
      : 0;

    res.json({ balance, activeBots, totalProfit: parseFloat(totalProfit.toFixed(2)), winRate: avgWinRate });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

// Dashboard bot cards (simplified per-bot view)
userRouter.get("/bots", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const instances = await db.select().from(botInstancesTable).where(eq(botInstancesTable.userId, userId));

    // Group by groupId and aggregate
    const groups: Record<string, typeof instances> = {};
    for (const inst of instances) {
      if (!groups[inst.groupId]) groups[inst.groupId] = [];
      groups[inst.groupId].push(inst);
    }

    const CHART_DATA: Record<string, { day: string; value: number }[]> = {
      "sg-1": [{ day: "M", value: 400 }, { day: "T", value: 300 }, { day: "W", value: 550 }, { day: "T", value: 450 }, { day: "F", value: 700 }, { day: "S", value: 650 }, { day: "S", value: 800 }],
      "sg-2": [{ day: "M", value: 200 }, { day: "T", value: 250 }, { day: "W", value: 200 }, { day: "T", value: 350 }, { day: "F", value: 300 }, { day: "S", value: 450 }, { day: "S", value: 500 }],
      "sg-3": [{ day: "M", value: 600 }, { day: "T", value: 650 }, { day: "W", value: 600 }, { day: "T", value: 620 }, { day: "F", value: 610 }, { day: "S", value: 600 }, { day: "S", value: 600 }],
    };

    const result = Object.entries(groups).map(([groupId, insts]) => {
      const first = insts[0];
      const totalProfit = insts.reduce((s, i) => s + parseFloat(String(i.profit)), 0);
      const totalInvested = insts.reduce((s, i) => s + parseFloat(String(i.investedAmount)), 0);
      const avgWinRate = Math.round(insts.reduce((s, i) => s + i.winRate, 0) / insts.length);
      const anyActive = insts.some(i => i.status === "Active");
      const profitPct = totalInvested > 0 ? parseFloat(((totalProfit / totalInvested) * 100).toFixed(1)) : 0;
      return {
        id: groupId,
        name: first.botName,
        pair: first.pair,
        status: anyActive ? "Active" : "Paused",
        profit: parseFloat(totalProfit.toFixed(2)),
        profitPercent: profitPct,
        tradesToday: anyActive ? Math.floor(Math.random() * 50 + 10) : 0,
        winRate: avgWinRate,
        chartData: CHART_DATA[groupId] ?? [],
      };
    });

    res.json(result);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

export default userRouter;
