import { Router } from "express";
import { db, botInstancesTable, userProfilesTable, notificationsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

const botInstancesRouter = Router();

function generateChartData(instanceId: number, investedAmount: number, currentValue: number) {
  const patterns = [
    [0, 0.2, 0.45, 0.3, 0.6, 0.75, 1],
    [0, -0.1, 0.15, 0.1, 0.4, 0.6, 1],
    [0, 0.3, 0.25, 0.5, 0.45, 0.7, 1],
  ];
  const seed = instanceId % patterns.length;
  const diff = currentValue - investedAmount;
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  return patterns[seed].map((m, i) => ({
    t: days[i],
    v: Math.round(investedAmount + diff * m),
  }));
}

function formatGroup(instances: (typeof botInstancesTable.$inferSelect)[]) {
  const first = instances[0];
  return {
    id: first.groupId,
    name: first.botName,
    pair: first.pair,
    strategyType: first.strategyType,
    riskLevel: first.riskLevel,
    description: first.description ?? "",
    instances: instances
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
          inst.id,
          parseFloat(String(inst.investedAmount)),
          parseFloat(String(inst.currentValue))
        ),
      })),
  };
}

// GET /bot-instances — all groups for logged-in user
botInstancesRouter.get("/", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const instances = await db.select().from(botInstancesTable).where(eq(botInstancesTable.userId, userId));

    const groupMap: Record<string, typeof instances> = {};
    for (const inst of instances) {
      if (!groupMap[inst.groupId]) groupMap[inst.groupId] = [];
      groupMap[inst.groupId].push(inst);
    }

    res.json(Object.values(groupMap).map(insts => formatGroup(insts)));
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
    const newStatus = current.status === "Active" ? "Paused" : "Active";
    const today = new Date().toISOString().split("T")[0];

    await db.update(botInstancesTable).set({ status: newStatus, lastActivity: today, updatedAt: new Date() })
      .where(eq(botInstancesTable.id, instId));

    res.json({ success: true, status: newStatus });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

// PATCH /bot-instances/:id/funds — add funds (deducts from user balance)
botInstancesRouter.patch("/:id/funds", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const instId = parseInt(req.params.id);
    const amount = parseFloat(req.body.amount);

    if (!amount || amount < 50) return res.status(400).json({ error: "Minimum add-funds amount is $50" });

    const rows = await db.select().from(botInstancesTable)
      .where(and(eq(botInstancesTable.id, instId), eq(botInstancesTable.userId, userId)));
    if (!rows[0]) return res.status(404).json({ error: "Instance not found" });

    const profiles = await db.select().from(userProfilesTable).where(eq(userProfilesTable.userId, userId));
    const profile = profiles[0];
    const balance = profile ? parseFloat(String(profile.balance)) : 0;

    if (balance < amount) {
      return res.status(400).json({ error: `Insufficient balance. Available: $${balance.toLocaleString("en-US", { minimumFractionDigits: 2 })}` });
    }

    const inst = rows[0];
    const newInvested = parseFloat(String(inst.investedAmount)) + amount;
    const newValue = parseFloat(String(inst.currentValue)) + amount;
    const newProfit = parseFloat(String(inst.profit));
    const newProfitPct = newInvested > 0 ? parseFloat(((newProfit / newInvested) * 100).toFixed(2)) : 0;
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

    res.json({ success: true, newInvested, newValue, newBalance });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE /bot-instances/:id — withdraw and close instance (returns value to user balance)
botInstancesRouter.delete("/:id", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const instId = parseInt(req.params.id);

    const rows = await db.select().from(botInstancesTable)
      .where(and(eq(botInstancesTable.id, instId), eq(botInstancesTable.userId, userId)));
    if (!rows[0]) return res.status(404).json({ error: "Instance not found" });

    const inst = rows[0];
    const returnValue = parseFloat(String(inst.currentValue));

    // Return value to user balance
    const profiles = await db.select().from(userProfilesTable).where(eq(userProfilesTable.userId, userId));
    const profile = profiles[0];
    const balance = profile ? parseFloat(String(profile.balance)) : 0;
    const newBalance = parseFloat((balance + returnValue).toFixed(2));

    await db.update(userProfilesTable).set({ balance: String(newBalance), updatedAt: new Date() })
      .where(eq(userProfilesTable.userId, userId));

    await db.delete(botInstancesTable).where(eq(botInstancesTable.id, instId));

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

// POST /bot-instances/:id/duplicate — create a new instance in the same group
botInstancesRouter.post("/:id/duplicate", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const instId = parseInt(req.params.id);
    const amount = parseFloat(req.body.amount);

    if (!amount || amount < 100) return res.status(400).json({ error: "Minimum capital is $100" });

    const rows = await db.select().from(botInstancesTable)
      .where(and(eq(botInstancesTable.id, instId), eq(botInstancesTable.userId, userId)));
    if (!rows[0]) return res.status(404).json({ error: "Instance not found" });

    const profiles = await db.select().from(userProfilesTable).where(eq(userProfilesTable.userId, userId));
    const profile = profiles[0];
    const balance = profile ? parseFloat(String(profile.balance)) : 0;

    if (balance < amount) {
      return res.status(400).json({ error: `Insufficient balance. Available: $${balance.toLocaleString("en-US", { minimumFractionDigits: 2 })}` });
    }

    const src = rows[0];
    // Find max instance number in this group
    const groupInstances = await db.select().from(botInstancesTable)
      .where(and(eq(botInstancesTable.userId, userId), eq(botInstancesTable.groupId, src.groupId)));
    const nextNumber = Math.max(...groupInstances.map(i => i.instanceNumber)) + 1;
    const today = new Date().toISOString().split("T")[0];

    const inserted = await db.insert(botInstancesTable).values({
      userId,
      groupId: src.groupId,
      instanceNumber: nextNumber,
      botName: src.botName,
      pair: src.pair,
      strategyType: src.strategyType,
      riskLevel: src.riskLevel,
      description: src.description,
      investedAmount: String(amount),
      currentValue: String(amount),
      profit: "0",
      profitPct: "0",
      winRate: src.winRate,
      status: "Active",
      entryDate: today,
      lastActivity: today,
    }).returning();

    const newBalance = parseFloat((balance - amount).toFixed(2));
    await db.update(userProfilesTable).set({ balance: String(newBalance), updatedAt: new Date() })
      .where(eq(userProfilesTable.userId, userId));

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
