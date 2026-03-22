import { Router } from "express";
import { db, botRequestsTable, notificationsTable, botsTable, userProfilesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";
import { lockFunds } from "../lib/wallet";

const botRequestsRouter = Router();

function formatRow(r: typeof botRequestsTable.$inferSelect, user: any) {
  return {
    id: String(r.id),
    userId: String(r.userId),
    userName: user?.displayName ?? "Unknown",
    userEmail: user?.email ?? "",
    botName: r.botName,
    requestDate: r.createdAt.toISOString().split("T")[0],
    status: r.status,
    requestType: r.requestType,
    capitalAmount: r.capitalAmount ? parseFloat(String(r.capitalAmount)) : undefined,
    adminNote: r.adminNote ?? undefined,
    assignedDate: r.assignedDate ?? undefined,
  };
}

botRequestsRouter.get("/", requireAuth, async (req, res) => {
  try {
    const user = (req as any).user;
    const rows = await db
      .select()
      .from(botRequestsTable)
      .where(eq(botRequestsTable.userId, user.id))
      .orderBy(desc(botRequestsTable.createdAt));
    res.json(rows.map(r => formatRow(r, user)));
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

botRequestsRouter.post("/", requireAuth, async (req, res) => {
  try {
    const user = (req as any).user;
    const { botName, requestType = "access", capitalAmount } = req.body;
    if (!botName) return res.status(400).json({ error: "botName required" });

    // VIP-only bot enforcement
    const bots = await db.select().from(botsTable).where(eq(botsTable.name, botName));
    const bot = bots[0];
    if (bot?.vipOnly) {
      const profiles = await db.select().from(userProfilesTable).where(eq(userProfilesTable.userId, user.id));
      const profile = profiles[0];
      if (profile?.accessLevel !== "VIP") {
        return res.status(403).json({ error: "This bot is only available to VIP members. Upgrade your account to access it." });
      }
    }

    // Check for duplicate pending request
    const existing = await db.select().from(botRequestsTable).where(eq(botRequestsTable.userId, user.id));
    const dupPending = existing.find(r => r.botName === botName && r.requestType === requestType && (r.status === "Pending" || r.status === "AwaitingPayment"));
    if (dupPending) return res.status(409).json({ error: "A pending request already exists for this bot." });

    const parsedCapital = capitalAmount ? parseFloat(capitalAmount) : 0;

    const botMinDeposit = bot ? parseFloat(String(bot.minDeposit)) : 100;
    if (parsedCapital > 0 && parsedCapital < botMinDeposit) {
      return res.status(400).json({ error: `Minimum capital for ${botName} is $${botMinDeposit.toLocaleString()}` });
    }

    if (parsedCapital > 0) {
      try {
        await lockFunds({
          userId: user.id,
          amount: parsedCapital,
          type: "instance_allocation_locked",
          refType: "bot_request",
          refId: botName,
          description: `$${parsedCapital.toLocaleString()} locked for ${botName} request — pending admin review`,
        });
      } catch (err: any) {
        return res.status(400).json({ error: err.message || "Insufficient balance to lock funds for this request." });
      }
    }

    const result = await db.insert(botRequestsTable).values({
      userId: user.id,
      botName,
      requestType,
      capitalAmount: capitalAmount ? String(capitalAmount) : null,
      status: "Pending",
    }).returning();

    await db.insert(notificationsTable).values({
      userId: user.id,
      message: requestType === "instance"
        ? `New instance request submitted for ${botName}${parsedCapital > 0 ? ` ($${parsedCapital.toLocaleString()} capital locked)` : ""}. Pending admin review.`
        : `Bot access request submitted: ${botName} is under review by our team.${parsedCapital > 0 ? ` $${parsedCapital.toLocaleString()} has been locked from your balance.` : ""}`,
      type: "info",
      read: false,
    });

    res.json(formatRow(result[0], user));
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

export default botRequestsRouter;
