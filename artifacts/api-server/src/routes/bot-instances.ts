import { Router } from "express";
import { db, botInstancesTable, userProfilesTable, notificationsTable, botInstanceEventsTable, botsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";
import { simulateInstance, buildChartData } from "../lib/bot-simulation";
import { refreshActiveInstance } from "../lib/financial-summary";
import { creditAvailable, consumeLocked } from "../lib/wallet";
import { getPnlRateForBot } from "../engine/botEngine.js";

const botInstancesRouter = Router();

async function logEvent(instanceId: number, userId: number, eventType: string, description: string, metadata?: object) {
  await db.insert(botInstanceEventsTable).values({
    instanceId,
    userId,
    eventType,
    description,
    metadata: metadata ? JSON.stringify(metadata) : null,
  });
}

async function runSimulationIfActive(inst: typeof botInstancesTable.$inferSelect) {
  if (inst.status !== "Active") return null;
  const capital = parseFloat(String(inst.investedAmount));
  if (capital <= 0) return null;

  // Fetch bot strategy for reference win rate
  let botWinRate = inst.winRate;
  if (inst.botStrategyId) {
    const bots = await db.select({ winRate: botsTable.winRate }).from(botsTable).where(eq(botsTable.id, inst.botStrategyId));
    if (bots[0]) botWinRate = bots[0].winRate;
  }

  const simResult = simulateInstance({
    instanceId: inst.id,
    capital,
    riskLevel: inst.riskLevel,
    strategyType: inst.strategyType,
    startedAt: inst.startedAt ?? inst.createdAt,
    lastExecutionAt: inst.lastExecutionAt,
    currentRealizedPnl: parseFloat(String(inst.realizedPnl)),
    currentTotalTrades: inst.totalTrades,
    currentWinRate: inst.winRate,
    botWinRateRef: botWinRate,
  });

  const newRealizedPnl = simResult.realizedPnl;
  const newTotalPnl = newRealizedPnl + simResult.unrealizedPnl;
  const newCurrentValue = capital + newTotalPnl;
  const newProfitPct = capital > 0 ? parseFloat(((newRealizedPnl / capital) * 100).toFixed(2)) : 0;

  const updates: Partial<typeof botInstancesTable.$inferSelect> = {
    realizedPnl: String(newRealizedPnl) as any,
    unrealizedPnl: String(simResult.unrealizedPnl) as any,
    profit: String(newRealizedPnl) as any,
    profitPct: String(newProfitPct) as any,
    currentValue: String(Math.max(0, newCurrentValue)) as any,
    totalTrades: simResult.totalTrades,
    openPositions: simResult.openPositions,
    closedPositions: simResult.closedPositions,
    winRate: simResult.winRate,
    lastExecutionAt: simResult.lastExecutionAt,
    lastActivity: new Date().toISOString().split("T")[0],
    updatedAt: new Date(),
  };

  if (simResult.bestTrade !== null) updates.bestTrade = String(simResult.bestTrade) as any;
  if (simResult.worstTrade !== null) updates.worstTrade = String(simResult.worstTrade) as any;

  await db.update(botInstancesTable).set(updates).where(eq(botInstancesTable.id, inst.id));
  return { ...inst, ...updates, realizedPnl: String(newRealizedPnl) };
}

function formatInstance(inst: typeof botInstancesTable.$inferSelect) {
  const capital = parseFloat(String(inst.investedAmount));
  const realizedPnl = parseFloat(String(inst.realizedPnl));
  const unrealizedPnl = parseFloat(String(inst.unrealizedPnl));
  const currentValue = parseFloat(String(inst.currentValue));
  const profit = parseFloat(String(inst.profit));
  const profitPct = parseFloat(String(inst.profitPct));

  return {
    instanceId: String(inst.id),
    instanceNumber: inst.instanceNumber,
    status: inst.status,
    capital,
    lockedCapital: parseFloat(String(inst.lockedCapital)),
    currentValue: Math.max(0, currentValue),
    realizedPnl,
    unrealizedPnl,
    totalPnl: realizedPnl + unrealizedPnl,
    profit,
    profitPercent: profitPct,
    winRate: inst.winRate,
    totalTrades: inst.totalTrades,
    openPositions: inst.openPositions,
    closedPositions: inst.closedPositions,
    bestTrade: inst.bestTrade ? parseFloat(String(inst.bestTrade)) : null,
    worstTrade: inst.worstTrade ? parseFloat(String(inst.worstTrade)) : null,
    entryDate: inst.entryDate,
    lastActivity: inst.lastActivity ?? "—",
    startedAt: inst.startedAt?.toISOString() ?? null,
    lastExecutionAt: inst.lastExecutionAt?.toISOString() ?? null,
    adminNote: inst.adminNote ?? null,
    // Backwards-compatible aliases
    investedAmount: capital,
    chartData: [],
  };
}

function formatGroup(instances: typeof botInstancesTable.$inferSelect[]) {
  const first = instances[0];
  const formatted = instances.sort((a, b) => a.instanceNumber - b.instanceNumber).map(formatInstance);

  const nonClosed = formatted.filter(i => i.status !== "Closed");
  const activeInstances = formatted.filter(i => i.status === "Active");

  // totalCapital = only deployed capital (not counting closed/returned capital)
  const totalCapital = nonClosed.reduce((s, i) => s + i.capital, 0);
  // realizedPnl = across ALL instances (closed ones have settled realized P&L)
  const totalRealizedPnl = formatted.reduce((s, i) => s + i.realizedPnl, 0);
  // unrealizedPnl = floating P&L on ACTIVE instances only
  const totalUnrealizedPnl = activeInstances.reduce((s, i) => s + i.unrealizedPnl, 0);
  const activeCount = activeInstances.length;
  const pausedCount = formatted.filter(i => i.status === "Paused").length;
  const closedCount = formatted.filter(i => i.status === "Closed").length;
  // avgWinRate = only over non-closed instances (closed ones no longer trading)
  const avgWinRate = nonClosed.length > 0
    ? Math.round(nonClosed.reduce((s, i) => s + i.winRate, 0) / nonClosed.length)
    : Math.round(formatted.reduce((s, i) => s + i.winRate, 0) / formatted.length);

  return {
    id: first.groupId,
    name: first.botName,
    pair: first.pair,
    strategyType: first.strategyType,
    riskLevel: first.riskLevel,
    description: first.description ?? "",
    botStrategyId: first.botStrategyId,
    // Aggregate stats
    totalInstances: formatted.length,
    activeCount,
    pausedCount,
    closedCount,
    totalCapital: parseFloat(totalCapital.toFixed(2)),
    totalRealizedPnl: parseFloat(totalRealizedPnl.toFixed(2)),
    totalUnrealizedPnl: parseFloat(totalUnrealizedPnl.toFixed(2)),
    totalPnl: parseFloat((totalRealizedPnl + totalUnrealizedPnl).toFixed(2)),
    avgWinRate,
    instances: formatted,
  };
}

// GET /bot-instances — all groups for logged-in user
botInstancesRouter.get("/", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const instances = await db.select().from(botInstancesTable).where(eq(botInstancesTable.userId, userId));

    // Run simulation for each active instance (uses shared utility)
    await Promise.all(
      instances.filter((i) => i.status === "Active").map(refreshActiveInstance),
    );

    // Re-fetch updated instances
    const updated = await db.select().from(botInstancesTable).where(eq(botInstancesTable.userId, userId));

    const groupMap: Record<string, typeof updated> = {};
    for (const inst of updated) {
      if (!groupMap[inst.groupId]) groupMap[inst.groupId] = [];
      groupMap[inst.groupId].push(inst);
    }

    res.json(Object.values(groupMap).map(insts => formatGroup(insts)));
  } catch (err) {
    console.error("bot-instances GET error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// GET /bot-instances/:id/events — activity timeline for one instance
botInstancesRouter.get("/:id/events", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const instId = parseInt(req.params.id);

    // Verify ownership
    const rows = await db.select().from(botInstancesTable).where(and(eq(botInstancesTable.id, instId), eq(botInstancesTable.userId, userId)));
    if (!rows[0]) return res.status(404).json({ error: "Instance not found" });

    const events = await db.select().from(botInstanceEventsTable)
      .where(eq(botInstanceEventsTable.instanceId, instId));

    res.json(events.map(e => ({
      id: String(e.id),
      eventType: e.eventType,
      description: e.description,
      metadata: e.metadata ? JSON.parse(e.metadata) : null,
      createdAt: e.createdAt.toISOString(),
      date: e.createdAt.toISOString().split("T")[0],
    })).sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

// PATCH /bot-instances/:id/status — toggle Active/Paused
botInstancesRouter.patch("/:id/status", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const instId = parseInt(req.params.id);

    const rows = await db.select().from(botInstancesTable)
      .where(and(eq(botInstancesTable.id, instId), eq(botInstancesTable.userId, userId)));
    if (!rows[0]) return res.status(404).json({ error: "Instance not found" });

    const current = rows[0];
    if (current.status === "Locked" || current.status === "Closed") {
      return res.status(400).json({ error: `Cannot toggle a ${current.status} instance` });
    }

    const newStatus = current.status === "Active" ? "Paused" : "Active";
    const today = new Date().toISOString().split("T")[0];
    const now = new Date();

    const statusUpdate: any = {
      status: newStatus,
      lastActivity: today,
      updatedAt: now,
    };
    if (newStatus === "Paused") {
      statusUpdate.pausedAt = now;
      const capital = parseFloat(String(current.investedAmount));
      const pnlRate = getPnlRateForBot(current.botName);
      const frozenPnl = parseFloat((capital * pnlRate).toFixed(2));
      statusUpdate.unrealizedPnl = String(frozenPnl) as any;
      statusUpdate.currentValue = String(parseFloat((capital + parseFloat(String(current.realizedPnl)) + frozenPnl).toFixed(2))) as any;
    }
    if (newStatus === "Active") {
      statusUpdate.pausedAt = null;
      statusUpdate.unrealizedPnl = "0" as any;
      if (!current.startedAt) statusUpdate.startedAt = now;
    }

    await db.update(botInstancesTable).set(statusUpdate).where(eq(botInstancesTable.id, instId));

    await logEvent(instId, userId,
      newStatus === "Paused" ? "paused" : "resumed",
      newStatus === "Paused"
        ? `Instance #${current.instanceNumber} paused by user.`
        : `Instance #${current.instanceNumber} resumed by user.`
    );

    res.json({ success: true, status: newStatus });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

// PATCH /bot-instances/:id/funds — add funds
botInstancesRouter.patch("/:id/funds", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const instId = parseInt(req.params.id);
    const amount = parseFloat(req.body.amount);

    if (!amount || amount < 50) return res.status(400).json({ error: "Minimum add-funds amount is $50" });

    const rows = await db.select().from(botInstancesTable)
      .where(and(eq(botInstancesTable.id, instId), eq(botInstancesTable.userId, userId)));
    if (!rows[0]) return res.status(404).json({ error: "Instance not found" });

    if (rows[0].status === "Closed") return res.status(400).json({ error: "Cannot add funds to a closed instance" });

    const profiles = await db.select().from(userProfilesTable).where(eq(userProfilesTable.userId, userId));
    const profile = profiles[0];
    const balance = profile ? parseFloat(String(profile.balance)) : 0;
    if (balance < amount) {
      return res.status(400).json({ error: `Insufficient balance. Available: $${balance.toLocaleString("en-US", { minimumFractionDigits: 2 })}` });
    }

    const inst = rows[0];
    const newInvested = parseFloat(String(inst.investedAmount)) + amount;
    const newValue = parseFloat(String(inst.currentValue)) + amount;
    const realizedPnl = parseFloat(String(inst.realizedPnl));
    const newProfitPct = newInvested > 0 ? parseFloat(((realizedPnl / newInvested) * 100).toFixed(2)) : 0;
    const today = new Date().toISOString().split("T")[0];

    await db.update(botInstancesTable).set({
      investedAmount: String(newInvested),
      currentValue: String(newValue),
      profitPct: String(newProfitPct),
      lastActivity: today,
      updatedAt: new Date(),
    }).where(eq(botInstancesTable.id, instId));

    const newBalance = parseFloat((balance - amount).toFixed(2));
    await db.update(userProfilesTable).set({ balance: String(newBalance), updatedAt: new Date() })
      .where(eq(userProfilesTable.userId, userId));

    await db.insert(notificationsTable).values({
      userId,
      message: `$${amount.toLocaleString("en-US", { minimumFractionDigits: 2 })} added to ${inst.botName} #${inst.instanceNumber}. New capital: $${newInvested.toLocaleString("en-US", { minimumFractionDigits: 2 })}.`,
      type: "success",
      read: false,
    });

    await logEvent(instId, userId, "funds_added", `$${amount.toLocaleString()} added to capital. New total: $${newInvested.toLocaleString()}.`, { amount, newInvested });

    res.json({ success: true, newInvested, newValue, newBalance });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE /bot-instances/:id — close instance, return capital to balance
botInstancesRouter.delete("/:id", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const instId = parseInt(req.params.id);

    const rows = await db.select().from(botInstancesTable)
      .where(and(eq(botInstancesTable.id, instId), eq(botInstancesTable.userId, userId)));
    if (!rows[0]) return res.status(404).json({ error: "Instance not found" });

    let inst = rows[0];
    if (inst.status === "Closed") {
      return res.status(400).json({ error: "Instance is already closed" });
    }

    const realizedPnl = parseFloat(String(inst.realizedPnl));

    const investedAmountVal = parseFloat(String(inst.investedAmount));
    const livePnlRate = getPnlRateForBot(inst.botName);
    const liveUnrealizedPnl = inst.status === "Active"
      ? parseFloat((investedAmountVal * livePnlRate).toFixed(2))
      : parseFloat(String(inst.unrealizedPnl));

    const returnValue = parseFloat((investedAmountVal + realizedPnl + liveUnrealizedPnl).toFixed(2));

    const finalRealizedPnl = parseFloat((realizedPnl + liveUnrealizedPnl).toFixed(2));

    const { available: newBalance } = await creditAvailable({
      userId,
      amount: returnValue,
      type: "capital_returned",
      refType: "bot_instance",
      refId: String(instId),
      description: `${inst.botName} #${inst.instanceNumber} closed — $${returnValue.toFixed(2)} returned to balance`,
    });

    // Mark instance as closed and settle the P&L figures
    await db.update(botInstancesTable).set({
      status: "Closed",
      closedAt: new Date(),
      lastActivity: new Date().toISOString().split("T")[0],
      updatedAt: new Date(),
      realizedPnl: String(finalRealizedPnl) as any,
      unrealizedPnl: "0" as any,
      profit: String(finalRealizedPnl) as any,
      openPositions: 0,
    }).where(eq(botInstancesTable.id, instId));

    await logEvent(instId, userId, "closed", `Instance #${inst.instanceNumber} closed. $${returnValue.toLocaleString()} returned to balance.`, { returnValue, newBalance });

    await db.insert(notificationsTable).values({
      userId,
      message: `${inst.botName} #${inst.instanceNumber} closed. $${returnValue.toLocaleString("en-US", { minimumFractionDigits: 2 })} returned to your balance.`,
      type: "info",
      read: false,
    });

    res.json({ success: true, returnValue, newBalance });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

// POST /bot-instances/:id/duplicate — new instance in same group
botInstancesRouter.post("/:id/duplicate", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const instId = parseInt(req.params.id);
    const amount = parseFloat(req.body.amount);

    if (!amount || amount < 100) return res.status(400).json({ error: "Minimum capital is $100" });

    const rows = await db.select().from(botInstancesTable)
      .where(and(eq(botInstancesTable.id, instId), eq(botInstancesTable.userId, userId)));
    if (!rows[0]) return res.status(404).json({ error: "Instance not found" });

    const botRows = await db.select().from(botsTable).where(eq(botsTable.name, rows[0].botName));
    const botMinDeposit = botRows[0] ? parseFloat(String(botRows[0].minDeposit)) : 100;
    if (amount < botMinDeposit) {
      return res.status(400).json({ error: `Minimum capital for ${rows[0].botName} is $${botMinDeposit.toLocaleString()}` });
    }

    const profiles = await db.select().from(userProfilesTable).where(eq(userProfilesTable.userId, userId));
    const profile = profiles[0];
    const balance = profile ? parseFloat(String(profile.balance)) : 0;
    if (balance < amount) {
      return res.status(400).json({ error: `Insufficient balance. Available: $${balance.toLocaleString("en-US", { minimumFractionDigits: 2 })}` });
    }

    const src = rows[0];
    const groupInstances = await db.select().from(botInstancesTable)
      .where(and(eq(botInstancesTable.userId, userId), eq(botInstancesTable.groupId, src.groupId)));
    const nextNumber = Math.max(...groupInstances.map(i => i.instanceNumber)) + 1;
    const today = new Date().toISOString().split("T")[0];
    const now = new Date();

    const inserted = await db.insert(botInstancesTable).values({
      userId,
      groupId: src.groupId,
      instanceNumber: nextNumber,
      botName: src.botName,
      botStrategyId: src.botStrategyId,
      pair: src.pair,
      strategyType: src.strategyType,
      riskLevel: src.riskLevel,
      description: src.description,
      investedAmount: String(amount),
      lockedCapital: "0",
      currentValue: String(amount),
      profit: "0",
      profitPct: "0",
      realizedPnl: "0",
      unrealizedPnl: "0",
      winRate: src.winRate,
      totalTrades: 0,
      openPositions: 0,
      closedPositions: 0,
      status: "Active",
      entryDate: today,
      lastActivity: today,
      startedAt: now,
      lastExecutionAt: now,
    }).returning();

    const newBalance = parseFloat((balance - amount).toFixed(2));
    await db.update(userProfilesTable).set({ balance: String(newBalance), updatedAt: new Date() })
      .where(eq(userProfilesTable.userId, userId));

    await logEvent(inserted[0].id, userId, "created", `New instance #${nextNumber} created for ${src.botName} with $${amount.toLocaleString()} capital.`, { amount, instanceNumber: nextNumber });

    await db.insert(notificationsTable).values({
      userId,
      message: `New instance #${nextNumber} created for ${src.botName} with $${amount.toLocaleString("en-US", { minimumFractionDigits: 2 })} capital.`,
      type: "success",
      read: false,
    });

    res.json({ success: true, instanceId: inserted[0].id, instanceNumber: nextNumber, newBalance });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

export default botInstancesRouter;
