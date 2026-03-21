import { Router } from "express";
import { db, usersTable, userProfilesTable, botInstancesTable, walletTransactionsTable } from "@workspace/db";
import { eq, desc, and } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";
import { getWallet } from "../lib/wallet";

const userRouter = Router();

userRouter.get("/profile", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const [profile] = await db.select().from(userProfilesTable).where(eq(userProfilesTable.userId, userId));
    const user = (req as any).user;
    const available = profile ? parseFloat(String(profile.balance)) : 0;
    const locked = profile ? parseFloat(String(profile.lockedBalance)) : 0;
    res.json({
      id: userId,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
      balance: available,
      availableBalance: available,
      lockedBalance: locked,
      totalBalance: available + locked,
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
    const { accessLevel, status } = req.body;
    const updates: Record<string, any> = { updatedAt: new Date() };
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
    const wallet = await getWallet(userId);

    const instances = await db.select().from(botInstancesTable).where(eq(botInstancesTable.userId, userId));
    const activeInstances = instances.filter(i => i.status === "Active");
    const activeBots = activeInstances.length;

    const totalAllocatedCapital = instances
      .filter(i => i.status !== "Closed")
      .reduce((s, i) => s + parseFloat(String(i.investedAmount)), 0);

    const totalRealizedProfit = instances.reduce((s, i) => s + parseFloat(String(i.realizedPnl)), 0);
    const totalUnrealizedProfit = instances.reduce((s, i) => s + parseFloat(String(i.unrealizedPnl)), 0);

    const avgWinRate = activeInstances.length > 0
      ? Math.round(activeInstances.reduce((s, i) => s + i.winRate, 0) / activeInstances.length)
      : 0;

    res.json({
      balance: wallet.available,
      availableBalance: wallet.available,
      lockedBalance: wallet.locked,
      totalBalance: wallet.total,
      activeBots,
      totalAllocatedCapital: parseFloat(totalAllocatedCapital.toFixed(2)),
      totalRealizedProfit: parseFloat(totalRealizedProfit.toFixed(2)),
      totalUnrealizedProfit: parseFloat(totalUnrealizedProfit.toFixed(2)),
      totalProfit: parseFloat((totalRealizedProfit + totalUnrealizedProfit).toFixed(2)),
      winRate: avgWinRate,
    });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

function generateChartData(groupId: string, totalInvested: number, totalProfit: number): { day: string; value: number }[] {
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  const seed = groupId.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0) % 3;
  const patterns = [
    [0, 0.15, 0.35, 0.25, 0.55, 0.7, 1],
    [0, -0.05, 0.2, 0.1, 0.45, 0.65, 1],
    [0, 0.25, 0.2, 0.45, 0.4, 0.75, 1],
  ];
  const base = totalInvested > 0 ? totalInvested : 1000;
  return patterns[seed].map((m, i) => ({
    day: days[i],
    value: Math.round(base + totalProfit * m),
  }));
}

userRouter.get("/bots", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const instances = await db.select().from(botInstancesTable).where(eq(botInstancesTable.userId, userId));

    const groups: Record<string, typeof instances> = {};
    for (const inst of instances) {
      if (!groups[inst.groupId]) groups[inst.groupId] = [];
      groups[inst.groupId].push(inst);
    }

    const result = Object.entries(groups).map(([groupId, insts]) => {
      const first = insts[0];
      const totalProfit = insts.reduce((s, i) => s + parseFloat(String(i.realizedPnl)), 0);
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
        tradesToday: 0,
        winRate: avgWinRate,
        chartData: generateChartData(groupId, totalInvested, totalProfit),
      };
    });

    res.json(result);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

userRouter.get("/wallet/transactions", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const rows = await db
      .select()
      .from(walletTransactionsTable)
      .where(eq(walletTransactionsTable.userId, userId))
      .orderBy(desc(walletTransactionsTable.createdAt))
      .limit(100);

    res.json(rows.map(r => ({
      id: r.id,
      type: r.type,
      direction: r.direction,
      amount: parseFloat(String(r.amount)),
      balanceBeforeAvailable: parseFloat(String(r.balanceBeforeAvailable)),
      balanceAfterAvailable: parseFloat(String(r.balanceAfterAvailable)),
      balanceBeforeLocked: parseFloat(String(r.balanceBeforeLocked)),
      balanceAfterLocked: parseFloat(String(r.balanceAfterLocked)),
      referenceType: r.referenceType,
      referenceId: r.referenceId,
      description: r.description,
      createdAt: r.createdAt.toISOString(),
    })));
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

export default userRouter;
