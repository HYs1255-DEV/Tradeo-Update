import { db, botInstancesTable, botsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { simulateInstance } from "./bot-simulation";
import { getWallet } from "./wallet";

/**
 * Runs the deterministic P&L simulation for one active instance and persists
 * the updated values to the database.  Paused / Closed instances are skipped.
 */
export async function refreshActiveInstance(
  inst: typeof botInstancesTable.$inferSelect,
): Promise<void> {
  if (inst.status !== "Active") return;
  const capital = parseFloat(String(inst.investedAmount));
  if (capital <= 0) return;

  let botWinRate = inst.winRate;
  let strategyType: string | undefined;
  if (inst.botStrategyId) {
    const rows = await db
      .select({ winRate: botsTable.winRate, strategy: botsTable.strategy })
      .from(botsTable)
      .where(eq(botsTable.id, inst.botStrategyId));
    if (rows[0]) {
      botWinRate = rows[0].winRate;
      strategyType = rows[0].strategy ?? undefined;
    }
  }

  const sim = simulateInstance({
    instanceId: inst.id,
    capital,
    riskLevel: inst.riskLevel,
    strategyType: inst.strategyType ?? strategyType ?? inst.botName,
    startedAt: inst.startedAt ?? inst.createdAt,
    lastExecutionAt: inst.lastExecutionAt,
    currentRealizedPnl: parseFloat(String(inst.realizedPnl)),
    currentTotalTrades: inst.totalTrades,
    currentWinRate: inst.winRate,
    botWinRateRef: botWinRate,
  });

  const newRealizedPnl = sim.realizedPnl;
  const newCurrentValue = capital + newRealizedPnl + sim.unrealizedPnl;
  const newProfitPct =
    capital > 0
      ? parseFloat(((newRealizedPnl / capital) * 100).toFixed(2))
      : 0;

  const updates: Record<string, unknown> = {
    realizedPnl: String(newRealizedPnl),
    unrealizedPnl: String(sim.unrealizedPnl),
    profit: String(newRealizedPnl),
    profitPct: String(newProfitPct),
    currentValue: String(Math.max(0, newCurrentValue)),
    totalTrades: sim.totalTrades,
    openPositions: sim.openPositions,
    closedPositions: sim.closedPositions,
    winRate: sim.winRate,
    lastExecutionAt: sim.lastExecutionAt,
    lastActivity: new Date().toISOString().split("T")[0],
    updatedAt: new Date(),
  };
  if (sim.bestTrade !== null) updates.bestTrade = String(sim.bestTrade);
  if (sim.worstTrade !== null) updates.worstTrade = String(sim.worstTrade);

  await db
    .update(botInstancesTable)
    .set(updates as any)
    .where(eq(botInstancesTable.id, inst.id));
}

export interface FinancialSummary {
  availableBalance: number;
  lockedBalance: number;
  withdrawableBalance: number;
  totalBalance: number;
  activeBotCount: number;
  totalAllocatedCapital: number;
  totalRealizedPnl: number;
  totalUnrealizedPnl: number;
  totalEquity: number;
  winRate: number;
}

/**
 * Single authoritative source for all financial metrics of a user.
 *
 * Rules enforced:
 * - withdrawableBalance  = availableBalance  (locked funds cannot be withdrawn)
 * - totalRealizedPnl     = settled trade gains/losses across ALL instances
 * - totalUnrealizedPnl   = floating P&L on ACTIVE instances only
 * - Simulation is always run for active instances before aggregating so
 *   Dashboard and My Bots always see the same figures.
 */
export async function getFinancialSummary(
  userId: number,
): Promise<FinancialSummary> {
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

  const wallet = await getWallet(userId);

  const activeInstances = instances.filter((i) => i.status === "Active");
  const nonClosed = instances.filter((i) => i.status !== "Closed");

  const totalRealizedPnl = instances.reduce(
    (s, i) => s + parseFloat(String(i.realizedPnl)),
    0,
  );

  const totalUnrealizedPnl = activeInstances.reduce(
    (s, i) => s + parseFloat(String(i.unrealizedPnl)),
    0,
  );

  const totalAllocatedCapital = nonClosed.reduce(
    (s, i) => s + parseFloat(String(i.investedAmount)),
    0,
  );

  const winRate =
    activeInstances.length > 0
      ? Math.round(
          activeInstances.reduce((s, i) => s + i.winRate, 0) /
            activeInstances.length,
        )
      : 0;

  return {
    availableBalance: wallet.available,
    lockedBalance: wallet.locked,
    withdrawableBalance: wallet.available,
    totalBalance: wallet.total,
    activeBotCount: activeInstances.length,
    totalAllocatedCapital: parseFloat(totalAllocatedCapital.toFixed(2)),
    totalRealizedPnl: parseFloat(totalRealizedPnl.toFixed(2)),
    totalUnrealizedPnl: parseFloat(totalUnrealizedPnl.toFixed(2)),
    totalEquity: parseFloat(
      (wallet.available + wallet.locked + totalUnrealizedPnl).toFixed(2),
    ),
    winRate,
  };
}
