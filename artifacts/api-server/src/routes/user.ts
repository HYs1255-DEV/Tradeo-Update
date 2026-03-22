import { Router } from "express";
import { db, userProfilesTable, botInstancesTable, walletTransactionsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";
import { getFinancialSummary, refreshActiveInstance } from "../lib/financial-summary";
import { buildChartData } from "../lib/bot-simulation";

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

/**
 * GET /user/stats — authoritative financial summary for Dashboard.
 *
 * Always runs simulation for active instances before aggregating so the
 * values are guaranteed to match what My Bots / bot detail modal shows.
 *
 * Definitions enforced:
 *   withdrawableBalance = availableBalance  (locked funds are not withdrawable)
 *   totalRealizedProfit = settled trade P&L across ALL instances
 *   totalUnrealizedProfit = floating P&L on ACTIVE instances only
 */
userRouter.get("/stats", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const summary = await getFinancialSummary(userId);
    res.json({
      balance: summary.availableBalance,
      availableBalance: summary.availableBalance,
      lockedBalance: summary.lockedBalance,
      totalBalance: summary.totalBalance,
      activeBots: summary.activeBotCount,
      totalAllocatedCapital: summary.totalAllocatedCapital,
      totalRealizedProfit: summary.totalRealizedPnl,
      totalUnrealizedProfit: summary.totalUnrealizedPnl,
      totalProfit: parseFloat(
        (summary.totalRealizedPnl + summary.totalUnrealizedPnl).toFixed(2),
      ),
      winRate: summary.winRate,
    });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

/**
 * GET /user/bots — simplified group summary used by the Dashboard sidebar.
 *
 * Runs simulation for active instances so profit figures are fresh and
 * consistent with the stats endpoint and My Bots page.
 */
userRouter.get("/bots", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.id;

    const raw = await db
      .select()
      .from(botInstancesTable)
      .where(eq(botInstancesTable.userId, userId));

    await Promise.all(
      raw.filter((i) => i.status === "Active").map(refreshActiveInstance),
    );

    const instances = await db
      .select()
      .from(botInstancesTable)
      .where(eq(botInstancesTable.userId, userId));

    const groups: Record<string, typeof instances> = {};
    for (const inst of instances) {
      if (!groups[inst.groupId]) groups[inst.groupId] = [];
      groups[inst.groupId].push(inst);
    }

    const result = Object.entries(groups).map(([groupId, insts]) => {
      const first = insts[0];
      const totalRealizedPnl = insts.reduce(
        (s, i) => s + parseFloat(String(i.realizedPnl)),
        0,
      );
      const totalUnrealizedPnl = insts
        .filter((i) => i.status === "Active")
        .reduce((s, i) => s + parseFloat(String(i.unrealizedPnl)), 0);
      const totalProfit = totalRealizedPnl + totalUnrealizedPnl;
      const totalInvested = insts.reduce(
        (s, i) => s + parseFloat(String(i.investedAmount)),
        0,
      );
      const avgWinRate = Math.round(
        insts.reduce((s, i) => s + i.winRate, 0) / insts.length,
      );
      const anyActive = insts.some((i) => i.status === "Active");
      const profitPct =
        totalInvested > 0
          ? parseFloat(((totalProfit / totalInvested) * 100).toFixed(1))
          : 0;

      const activeInst = insts.find((i) => i.status === "Active") ?? insts[0];
      const capital = parseFloat(String(activeInst.investedAmount));

      return {
        id: groupId,
        name: first.botName,
        pair: first.pair,
        status: anyActive ? "Active" : "Paused",
        profit: parseFloat(totalProfit.toFixed(2)),
        profitPercent: profitPct,
        tradesToday: 0,
        winRate: avgWinRate,
        chartData: buildChartData(
          activeInst.id,
          activeInst.startedAt ?? activeInst.createdAt,
          capital,
          totalRealizedPnl,
          activeInst.riskLevel,
        ),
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

    res.json(
      rows.map((r) => ({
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
      })),
    );
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

export default userRouter;
