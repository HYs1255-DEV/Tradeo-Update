import { Router } from "express";
import {
  db, usersTable, userProfilesTable, withdrawalRequestsTable,
  botRequestsTable, deletionRequestsTable, paymentRequestsTable,
  notificationsTable, activityLogTable, adminNotificationsTable,
  botInstancesTable, botsTable, sessionsTable,
  userBotAccessTable, botInstanceEventsTable, walletTransactionsTable,
} from "@workspace/db";
import { eq, desc, asc, and, sql, sum } from "drizzle-orm";
import { requireAdmin } from "../middleware/auth";
import { creditAvailable, debitAvailable, unlockFunds, consumeLocked, getWallet } from "../lib/wallet";
import crypto from "crypto";

const adminRouter = Router();
adminRouter.use(requireAdmin);

const PAYMENT_OPTIONS = [
  { method: "BTC", network: "Bitcoin (BTC)", address: "bc1qp75d7c0dnzxd3a9l2qlatd09gjkmhlkqnc7487", logo: "/crypto-btc.png" },
  { method: "ETH", network: "Ethereum (ERC-20)", address: "0x1b809863341A1517526B89530f5bD5f7178A71F3", logo: "/crypto-eth.png" },
  { method: "USDT", network: "USDT (ERC-20)", address: "0x1b809863341A1517526B89530f5bD5f7178A71F3", logo: "/crypto-usdt.png" },
  { method: "USDC", network: "USDC (ERC-20)", address: "0x1b809863341A1517526B89530f5bD5f7178A71F3", logo: "/crypto-usdc.png" },
  { method: "LTC", network: "Litecoin (LTC)", address: "ltc1qgnshrg5m59us9ds3d0sgc7szgc82n8yu29vu76", logo: "/crypto-ltc.png" },
  { method: "SOL", network: "Solana (SOL)", address: "8kp8pV3BxnbajBTPcKB37bgMsKu5Y9gLE6zkB1bPo1bm", logo: "/crypto-sol.png" },
  { method: "BNB", network: "BNB (BEP-20)", address: "0xF2172efC4e8F7bBD214fe4b0932004bc43d639cF", logo: "/crypto-bnb.png" },
];

async function logActivity(adminId: number, adminEmail: string, actionType: string, targetUser: string, targetUserId: string, result: string, details?: string) {
  await db.insert(activityLogTable).values({ adminUserId: adminId, adminEmail, actionType, targetUser, targetUserId, result, details: details ?? null });
}

async function notifyUser(userId: number, message: string, type: string) {
  await db.insert(notificationsTable).values({ userId, message, type, read: false });
}

async function logInstanceEvent(instanceId: number, userId: number, eventType: string, description: string, metadata?: object) {
  await db.insert(botInstanceEventsTable).values({
    instanceId, userId, eventType, description,
    metadata: metadata ? JSON.stringify(metadata) : null,
  });
}

async function upsertUserBotAccess(userId: number, botName: string, botStrategyId: number | null, adminId: number) {
  const existing = await db.select().from(userBotAccessTable)
    .where(and(eq(userBotAccessTable.userId, userId), eq(userBotAccessTable.botName, botName)));

  const now = new Date();
  if (existing.length > 0) {
    await db.update(userBotAccessTable).set({
      status: "active",
      lastPaymentAt: now,
      updatedAt: now,
    }).where(and(eq(userBotAccessTable.userId, userId), eq(userBotAccessTable.botName, botName)));
  } else {
    await db.insert(userBotAccessTable).values({
      userId,
      botName,
      botStrategyId,
      status: "active",
      grantedAt: now,
      grantedByAdminId: adminId,
      lastPaymentAt: now,
    });
  }
}

// ── Stats ──────────────────────────────────────────────────────────────────────
adminRouter.get("/stats", async (_req, res) => {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const notifRows = await db.select().from(adminNotificationsTable)
      .where(sql`${adminNotificationsTable.createdAt} >= ${todayStart}`);

    const allInstances = await db.select().from(botInstancesTable);
    const totalCapital = allInstances.reduce((s, i) => s + parseFloat(String(i.investedAmount)), 0);
    const totalRealizedPnl = allInstances.reduce((s, i) => s + parseFloat(String(i.realizedPnl)), 0);
    const totalPnl = allInstances.reduce((s, i) => s + parseFloat(String(i.profit)), 0);
    const activeInstances = allInstances.filter(i => i.status === "Active").length;
    const pausedInstances = allInstances.filter(i => i.status === "Paused").length;

    const allProfiles = await db.select().from(userProfilesTable);
    const platformAvailable = allProfiles.reduce((s, p) => s + parseFloat(String(p.balance)), 0);
    const platformLocked = allProfiles.reduce((s, p) => s + parseFloat(String(p.lockedBalance)), 0);

    res.json({
      notificationsToday: notifRows.length,
      totalCapital: parseFloat(totalCapital.toFixed(2)),
      totalPnl: parseFloat(totalPnl.toFixed(2)),
      totalRealizedPnl: parseFloat(totalRealizedPnl.toFixed(2)),
      activeInstances,
      pausedInstances,
      totalInstances: allInstances.length,
      platformAvailableBalance: parseFloat(platformAvailable.toFixed(2)),
      platformLockedBalance: parseFloat(platformLocked.toFixed(2)),
      platformTotalBalance: parseFloat((platformAvailable + platformLocked).toFixed(2)),
    });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

// ── Users ─────────────────────────────────────────────────────────────────────
adminRouter.get("/users", async (_req, res) => {
  try {
    const users = await db.select().from(usersTable).orderBy(asc(usersTable.createdAt));
    const profiles = await db.select().from(userProfilesTable);
    const allInstances = await db.select().from(botInstancesTable);

    const profileMap: Record<number, typeof userProfilesTable.$inferSelect> = {};
    for (const p of profiles) profileMap[p.userId] = p;

    const activeBotsMap: Record<number, number> = {};
    for (const inst of allInstances) {
      if (inst.status === "Active") {
        activeBotsMap[inst.userId] = (activeBotsMap[inst.userId] ?? 0) + 1;
      }
    }

    res.json(users.map(u => {
      const p = profileMap[u.id];
      const available = p ? parseFloat(String(p.balance)) : 0;
      const locked = p ? parseFloat(String(p.lockedBalance)) : 0;
      return {
        id: String(u.id),
        name: u.displayName,
        email: u.email,
        status: p?.status ?? "Active",
        accessLevel: p?.accessLevel ?? "Standard",
        activeBots: activeBotsMap[u.id] ?? 0,
        joinDate: u.createdAt.toISOString().split("T")[0],
        balance: `$${available.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        availableBalance: available,
        lockedBalance: locked,
        totalBalance: available + locked,
      };
    }));
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

adminRouter.patch("/users/:id", async (req, res) => {
  try {
    const admin = (req as any).user;
    const userId = parseInt(req.params.id);
    const { status, accessLevel, creditAmount, debitAmount, creditNote, debitNote } = req.body;

    const profileUpdates: Record<string, any> = { updatedAt: new Date() };
    if (status !== undefined) profileUpdates.status = status;
    if (accessLevel !== undefined) profileUpdates.accessLevel = accessLevel;

    if (Object.keys(profileUpdates).length > 1) {
      await db.update(userProfilesTable).set(profileUpdates).where(eq(userProfilesTable.userId, userId));
    }

    const targetUsers = await db.select().from(usersTable).where(eq(usersTable.id, userId));
    const target = targetUsers[0];
    const changes: string[] = [];

    if (creditAmount && parseFloat(creditAmount) > 0) {
      const amt = parseFloat(creditAmount);
      await creditAvailable({
        userId,
        amount: amt,
        type: "admin_credit",
        refType: "admin_action",
        refId: String(admin.id),
        description: creditNote ?? `Admin credit of $${amt.toFixed(2)} by ${admin.email}`,
        adminId: admin.id,
      });
      changes.push(`credited +$${amt.toFixed(2)}`);
      if (target) {
        await db.insert(notificationsTable).values({
          userId,
          message: `$${amt.toFixed(2)} has been credited to your account by admin.${creditNote ? ` Note: ${creditNote}` : ""}`,
          type: "success",
          read: false,
        });
      }
    }

    if (debitAmount && parseFloat(debitAmount) > 0) {
      const amt = parseFloat(debitAmount);
      await debitAvailable({
        userId,
        amount: amt,
        type: "admin_debit",
        refType: "admin_action",
        refId: String(admin.id),
        description: debitNote ?? `Admin debit of $${amt.toFixed(2)} by ${admin.email}`,
        adminId: admin.id,
      });
      changes.push(`debited -$${amt.toFixed(2)}`);
      if (target) {
        await db.insert(notificationsTable).values({
          userId,
          message: `$${amt.toFixed(2)} has been debited from your account by admin.${debitNote ? ` Note: ${debitNote}` : ""}`,
          type: "info",
          read: false,
        });
      }
    }

    if (status) changes.push(`status→${status}`);
    if (accessLevel) changes.push(`accessLevel→${accessLevel}`);

    if (target && changes.length > 0) {
      await logActivity(admin.id, admin.email, "User Updated", target.displayName, String(userId), "Success", changes.join(", "));
    }
    res.json({ success: true });
  } catch (err: any) {
    if (err.message?.includes("Insufficient")) return res.status(400).json({ error: err.message });
    res.status(500).json({ error: "Server error" });
  }
});

// ── Withdrawals ───────────────────────────────────────────────────────────────
adminRouter.get("/withdrawals", async (_req, res) => {
  try {
    const rows = await db.select().from(withdrawalRequestsTable).orderBy(desc(withdrawalRequestsTable.createdAt));
    const allUsers = await db.select().from(usersTable);
    const userMap: Record<number, typeof usersTable.$inferSelect> = {};
    for (const u of allUsers) userMap[u.id] = u;

    res.json(rows.map(r => {
      const u = userMap[r.userId];
      return {
        id: r.id, userId: String(r.userId), userName: u?.displayName ?? "Unknown", userEmail: u?.email ?? "",
        amount: parseFloat(String(r.amount)), networkFee: parseFloat(String(r.networkFee)), finalAmount: parseFloat(String(r.finalAmount)),
        method: r.method, wallet: r.wallet, date: r.createdAt.toISOString().split("T")[0],
        status: r.status, notes: r.notes ?? undefined, adminNote: r.adminNote ?? undefined,
        processedDate: r.processedDate ?? undefined, txHash: r.txHash ?? undefined, rejectionReason: r.rejectionReason ?? undefined,
      };
    }));
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

adminRouter.patch("/withdrawals/:id", async (req, res) => {
  try {
    const admin = (req as any).user;
    const { id } = req.params;
    const { status, adminNote, txHash, rejectionReason } = req.body;

    const existing = await db.select().from(withdrawalRequestsTable).where(eq(withdrawalRequestsTable.id, id));
    if (!existing[0]) return res.status(404).json({ error: "Withdrawal not found" });

    const wd = existing[0];
    const processedDate = ["Approved", "Sent", "Rejected"].includes(status) ? new Date().toISOString().split("T")[0] : null;

    await db.update(withdrawalRequestsTable).set({
      status, adminNote: adminNote ?? null,
      txHash: txHash ?? null, rejectionReason: rejectionReason ?? null,
      processedDate: processedDate ?? undefined, updatedAt: new Date(),
    }).where(eq(withdrawalRequestsTable.id, id));

    const parsedAmount = parseFloat(String(wd.amount));

    if (status === "Sent" || status === "Approved") {
      await consumeLocked({
        userId: wd.userId,
        amount: parsedAmount,
        type: "withdrawal_approved",
        refType: "withdrawal_request",
        refId: id,
        description: `Withdrawal ${id} finalized — $${parsedAmount.toFixed(2)} sent via ${wd.method}`,
        adminId: admin.id,
      });
    } else if (status === "Rejected") {
      await unlockFunds({
        userId: wd.userId,
        amount: parsedAmount,
        type: "withdrawal_rejected",
        refType: "withdrawal_request",
        refId: id,
        description: `Withdrawal ${id} rejected — $${parsedAmount.toFixed(2)} returned to available balance`,
        adminId: admin.id,
      });
    }

    const users = await db.select().from(usersTable).where(eq(usersTable.id, wd.userId));
    const u = users[0];
    if (u) {
      const amt = `$${parsedAmount.toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
      const msg = status === "Sent"
        ? `Withdrawal ${id} of ${amt} in ${wd.method} sent to your wallet.`
        : status === "Rejected"
        ? `Withdrawal ${id} of ${amt} rejected. Funds returned to your available balance. ${rejectionReason ?? adminNote ?? ""}`
        : `Withdrawal ${id} status updated to ${status}.`;
      await notifyUser(u.id, msg, status === "Rejected" ? "error" : "success");
      await logActivity(admin.id, admin.email, `Withdrawal ${status}`, u.displayName, String(u.id), status, `${id} — ${amt} ${wd.method}`);
    }
    res.json({ success: true });
  } catch (err: any) {
    console.error("Withdrawal patch error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ── Bot Requests ──────────────────────────────────────────────────────────────
adminRouter.get("/bot-requests", async (_req, res) => {
  try {
    const rows = await db.select().from(botRequestsTable).orderBy(desc(botRequestsTable.createdAt));
    const allUsers = await db.select().from(usersTable);
    const userMap: Record<number, typeof usersTable.$inferSelect> = {};
    for (const u of allUsers) userMap[u.id] = u;

    res.json(rows.map(r => {
      const u = userMap[r.userId];
      return {
        id: String(r.id), userId: String(r.userId), userName: u?.displayName ?? "Unknown", userEmail: u?.email ?? "",
        botName: r.botName, requestDate: r.createdAt.toISOString().split("T")[0],
        status: r.status, requestType: r.requestType,
        capitalAmount: r.capitalAmount ? parseFloat(String(r.capitalAmount)) : undefined,
        adminNote: r.adminNote ?? undefined, assignedDate: r.assignedDate ?? undefined,
      };
    }));
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

adminRouter.patch("/bot-requests/:id", async (req, res) => {
  try {
    const admin = (req as any).user;
    const id = parseInt(req.params.id);
    const { status, adminNote } = req.body;
    const assignedDate = status === "Approved" ? new Date().toISOString().split("T")[0] : null;

    const beforeRows = await db.select().from(botRequestsTable).where(eq(botRequestsTable.id, id));
    if (!beforeRows[0]) return res.status(404).json({ error: "Bot request not found" });
    const previousStatus = beforeRows[0].status;

    if ((status === "Approved" || status === "Rejected") && previousStatus !== "Pending" && previousStatus !== "AwaitingPayment") {
      return res.json({ success: true });
    }

    await db.update(botRequestsTable).set({
      status, adminNote: adminNote ?? null,
      assignedDate: assignedDate ?? undefined, updatedAt: new Date(),
    }).where(eq(botRequestsTable.id, id));

    const rows = await db.select().from(botRequestsTable).where(eq(botRequestsTable.id, id));
    if (rows[0]) {
      const br = rows[0];

      const users = await db.select().from(usersTable).where(eq(usersTable.id, br.userId));
      const u = users[0];
      if (u) {
        if (status === "AwaitingPayment") {
          const msg = `Your bot request for ${br.botName} has been approved. Payment instructions will be sent shortly.${adminNote ? " " + adminNote : ""}`;
          await notifyUser(u.id, msg, "info");
          await logActivity(admin.id, admin.email, "Bot Request Approved — Awaiting Payment", u.displayName, String(u.id), "AwaitingPayment", `${br.botName} (${br.requestType})`);
        }

        if (status === "Approved") {
          const bots = await db.select().from(botsTable).where(eq(botsTable.name, br.botName));
          const bot = bots[0];

          const capitalAmount = br.capitalAmount ? parseFloat(String(br.capitalAmount)) : 0;

          if (capitalAmount > 0) {
            await consumeLocked({
              userId: u.id,
              amount: capitalAmount,
              type: "access_payment_confirmed",
              refType: "bot_request",
              refId: String(br.id),
              description: `$${capitalAmount.toLocaleString()} consumed for ${br.botName} — request approved`,
              adminId: admin.id,
            });
          }

          if (bot) {
            const existingInstances = await db.select().from(botInstancesTable)
              .where(and(eq(botInstancesTable.userId, u.id), eq(botInstancesTable.botName, br.botName)));

            let groupId: string;
            let instanceNumber: number;
            if (existingInstances.length > 0) {
              groupId = existingInstances[0].groupId;
              instanceNumber = Math.max(...existingInstances.map(i => i.instanceNumber)) + 1;
            } else {
              groupId = `u${u.id}-b${bot.id}`;
              instanceNumber = 1;
            }

            const today = new Date().toISOString().split("T")[0];
            const now = new Date();

            const inserted = await db.insert(botInstancesTable).values({
              userId: u.id, groupId, instanceNumber,
              botName: bot.name, botStrategyId: bot.id, pair: bot.pair,
              strategyType: bot.strategy, riskLevel: bot.risk,
              description: bot.description,
              investedAmount: String(capitalAmount), lockedCapital: "0",
              currentValue: String(capitalAmount),
              profit: "0", profitPct: "0",
              realizedPnl: "0", unrealizedPnl: "0",
              winRate: bot.winRate, totalTrades: 0, openPositions: 0, closedPositions: 0,
              status: "Active", entryDate: today, lastActivity: today,
              startedAt: now, lastExecutionAt: now,
            }).returning();

            if (inserted[0]) {
              await logInstanceEvent(inserted[0].id, u.id, "created",
                `Instance #${instanceNumber} created for ${bot.name} with $${capitalAmount.toLocaleString()} capital.`,
                { capitalAmount, source: "admin_approval" }
              );
            }

            await upsertUserBotAccess(u.id, bot.name, bot.id, admin.id);
          }

          await notifyUser(u.id, `Payment confirmed! ${br.botName} is now active on your account.${adminNote ? " " + adminNote : ""}`, "success");
          await logActivity(admin.id, admin.email, "Bot Request Payment Confirmed", u.displayName, String(u.id), "Approved", `${br.botName} (${br.requestType})`);
        }

        if (status === "Rejected") {
          const capitalAmount = br.capitalAmount ? parseFloat(String(br.capitalAmount)) : 0;
          if (capitalAmount > 0) {
            await unlockFunds({
              userId: u.id,
              amount: capitalAmount,
              type: "access_payment_rejected",
              refType: "bot_request",
              refId: String(br.id),
              description: `$${capitalAmount.toLocaleString()} unlocked — ${br.botName} request rejected`,
              adminId: admin.id,
            });
          }

          await notifyUser(u.id, `Your bot access request for ${br.botName} has been rejected.${adminNote ? " " + adminNote : ""} ${capitalAmount > 0 ? `$${capitalAmount.toLocaleString()} has been returned to your available balance.` : ""}`, "error");
          await logActivity(admin.id, admin.email, "Bot Request Rejected", u.displayName, String(u.id), "Rejected", `${br.botName} (${br.requestType})`);
        }
      }
    }
    res.json({ success: true });
  } catch (err) {
    console.error("Bot request patch error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ── Admin Bot Instances ────────────────────────────────────────────────────────
adminRouter.get("/bot-instances", async (_req, res) => {
  try {
    const instances = await db.select().from(botInstancesTable).orderBy(desc(botInstancesTable.createdAt));
    const allUsers = await db.select().from(usersTable);
    const userMap: Record<number, typeof usersTable.$inferSelect> = {};
    for (const u of allUsers) userMap[u.id] = u;

    res.json(instances.map(inst => {
      const u = userMap[inst.userId];
      return {
        id: String(inst.id),
        userId: String(inst.userId),
        userName: u?.displayName ?? "Unknown",
        userEmail: u?.email ?? "",
        botName: inst.botName,
        pair: inst.pair,
        riskLevel: inst.riskLevel,
        instanceNumber: inst.instanceNumber,
        status: inst.status,
        capital: parseFloat(String(inst.investedAmount)),
        currentValue: parseFloat(String(inst.currentValue)),
        realizedPnl: parseFloat(String(inst.realizedPnl)),
        unrealizedPnl: parseFloat(String(inst.unrealizedPnl)),
        profit: parseFloat(String(inst.profit)),
        profitPct: parseFloat(String(inst.profitPct)),
        winRate: inst.winRate,
        totalTrades: inst.totalTrades,
        openPositions: inst.openPositions,
        entryDate: inst.entryDate,
        lastActivity: inst.lastActivity ?? "—",
        startedAt: inst.startedAt?.toISOString() ?? null,
        lastExecutionAt: inst.lastExecutionAt?.toISOString() ?? null,
        adminNote: inst.adminNote ?? null,
        createdAt: inst.createdAt.toISOString().split("T")[0],
      };
    }));
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

adminRouter.patch("/bot-instances/:id", async (req, res) => {
  try {
    const admin = (req as any).user;
    const instId = parseInt(req.params.id);
    const { status, adminNote, capitalAdjustment, pnlAdjustment } = req.body;

    const rows = await db.select().from(botInstancesTable).where(eq(botInstancesTable.id, instId));
    if (!rows[0]) return res.status(404).json({ error: "Instance not found" });

    const inst = rows[0];
    const users = await db.select().from(usersTable).where(eq(usersTable.id, inst.userId));
    const u = users[0];
    const updates: any = { updatedAt: new Date() };
    const events: string[] = [];

    if (status && status !== inst.status) {
      updates.status = status;
      updates.lastActivity = new Date().toISOString().split("T")[0];
      if (status === "Paused") updates.pausedAt = new Date();
      if (status === "Active") updates.pausedAt = null;
      if (status === "Closed") updates.closedAt = new Date();
      events.push(`Status changed from ${inst.status} to ${status}`);
    }

    if (adminNote !== undefined) {
      updates.adminNote = adminNote;
      events.push(`Admin note updated`);
    }

    if (capitalAdjustment) {
      const adj = parseFloat(String(capitalAdjustment));
      const newCapital = Math.max(0, parseFloat(String(inst.investedAmount)) + adj);
      const newValue = Math.max(0, parseFloat(String(inst.currentValue)) + adj);
      updates.investedAmount = String(newCapital);
      updates.currentValue = String(newValue);
      events.push(`Capital adjusted by ${adj >= 0 ? "+" : ""}$${adj.toLocaleString()}`);
    }

    if (pnlAdjustment) {
      const adj = parseFloat(String(pnlAdjustment));
      const newRealizedPnl = parseFloat(String(inst.realizedPnl)) + adj;
      const newProfit = parseFloat(String(inst.profit)) + adj;
      const newCurrentValue = parseFloat(String(inst.currentValue)) + adj;
      updates.realizedPnl = String(newRealizedPnl);
      updates.profit = String(newProfit);
      updates.currentValue = String(Math.max(0, newCurrentValue));
      events.push(`P&L adjusted by ${adj >= 0 ? "+" : ""}$${adj.toLocaleString()}`);
    }

    await db.update(botInstancesTable).set(updates).where(eq(botInstancesTable.id, instId));

    for (const eventDesc of events) {
      await logInstanceEvent(instId, inst.userId, "admin_adjustment", eventDesc, { adminId: admin.id, adminEmail: admin.email });
    }

    if (u && events.length > 0) {
      await logActivity(admin.id, admin.email, "Instance Updated", u.displayName, String(u.id), "Success", `Instance #${inst.instanceNumber} (${inst.botName}): ${events.join("; ")}`);
    }

    if (status && u) {
      const statusMsg: Record<string, string> = {
        Paused: `Your ${inst.botName} instance #${inst.instanceNumber} has been paused by admin.`,
        Active: `Your ${inst.botName} instance #${inst.instanceNumber} has been resumed by admin.`,
        Locked: `Your ${inst.botName} instance #${inst.instanceNumber} has been locked by admin.`,
        Closed: `Your ${inst.botName} instance #${inst.instanceNumber} has been closed by admin.`,
      };
      if (statusMsg[status]) {
        await notifyUser(u.id, statusMsg[status] + (adminNote ? ` Note: ${adminNote}` : ""), status === "Closed" ? "error" : "info");
      }
    }

    res.json({ success: true });
  } catch (err) {
    console.error("Admin instance patch error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ── Bot Access Grants ──────────────────────────────────────────────────────────
adminRouter.get("/bot-access", async (_req, res) => {
  try {
    const rows = await db.select().from(userBotAccessTable).orderBy(desc(userBotAccessTable.grantedAt));
    const allUsers = await db.select().from(usersTable);
    const userMap: Record<number, typeof usersTable.$inferSelect> = {};
    for (const u of allUsers) userMap[u.id] = u;

    res.json(rows.map(r => {
      const u = userMap[r.userId];
      return {
        id: String(r.id),
        userId: String(r.userId),
        userName: u?.displayName ?? "Unknown",
        userEmail: u?.email ?? "",
        botName: r.botName,
        status: r.status,
        grantedAt: r.grantedAt.toISOString().split("T")[0],
        lastPaymentAt: r.lastPaymentAt?.toISOString().split("T")[0] ?? null,
      };
    }));
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

// ── Deletion Requests ─────────────────────────────────────────────────────────
adminRouter.get("/deletion-requests", async (_req, res) => {
  try {
    const rows = await db.select().from(deletionRequestsTable).orderBy(desc(deletionRequestsTable.createdAt));
    const allUsers = await db.select().from(usersTable);
    const userMap: Record<number, typeof usersTable.$inferSelect> = {};
    for (const u of allUsers) userMap[u.id] = u;

    res.json(rows.map(r => {
      const u = userMap[r.userId];
      return {
        id: String(r.id), userId: String(r.userId), userName: u?.displayName ?? "Unknown", userEmail: u?.email ?? "",
        requestDate: r.createdAt.toISOString().split("T")[0], status: r.status,
        reason: r.reason ?? undefined, adminNote: r.adminNote ?? undefined,
      };
    }));
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

adminRouter.patch("/deletion-requests/:id", async (req, res) => {
  try {
    const admin = (req as any).user;
    const id = parseInt(req.params.id);
    const { status, adminNote } = req.body;
    await db.update(deletionRequestsTable).set({ status, adminNote: adminNote ?? null, updatedAt: new Date() }).where(eq(deletionRequestsTable.id, id));

    const rows = await db.select().from(deletionRequestsTable).where(eq(deletionRequestsTable.id, id));
    if (rows[0]) {
      const dr = rows[0];
      const users = await db.select().from(usersTable).where(eq(usersTable.id, dr.userId));
      const u = users[0];
      if (u) {
        if (status === "Approved") {
          const archivedEmail = `${u.email}__CLOSED__${Date.now()}`;
          await db.update(usersTable).set({
            status: "closed",
            closedNote: adminNote ?? null,
            email: archivedEmail,
            updatedAt: new Date(),
          }).where(eq(usersTable.id, dr.userId));
          await db.delete(sessionsTable).where(eq(sessionsTable.userId, dr.userId));
          await logActivity(admin.id, admin.email, "Account Deleted", u.displayName, String(u.id), "Closed", adminNote ?? "");
        } else {
          await notifyUser(u.id, `Your account deletion request has been rejected.${adminNote ? ` ${adminNote}` : " Your account remains active."}`, "info");
          await logActivity(admin.id, admin.email, "Deletion Rejected", u.displayName, String(u.id), "Rejected", adminNote ?? "");
        }
      }
    }
    res.json({ success: true });
  } catch (err) {
    console.error("Deletion patch error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ── Payment Requests ──────────────────────────────────────────────────────────
adminRouter.get("/payment-requests", async (_req, res) => {
  try {
    const rows = await db.select().from(paymentRequestsTable).orderBy(desc(paymentRequestsTable.createdAt));
    const allUsers = await db.select().from(usersTable);
    const userMap: Record<number, typeof usersTable.$inferSelect> = {};
    for (const u of allUsers) userMap[u.id] = u;

    res.json(rows.map(r => {
      const u = userMap[r.userId];
      return {
        id: r.id, botRequestId: r.botRequestId ?? "",
        userId: String(r.userId), userName: u?.displayName ?? "Unknown", userEmail: u?.email ?? "",
        botName: r.botName, monthlyPrice: parseFloat(String(r.monthlyPrice)),
        status: r.status, generatedDate: r.createdAt.toISOString().split("T")[0],
        expiryDate: r.expiryDate ?? "", adminNote: r.adminNote ?? undefined,
        paymentOptions: PAYMENT_OPTIONS,
      };
    }));
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

adminRouter.post("/payment-requests", async (req, res) => {
  try {
    const admin = (req as any).user;
    const { userId, botName, monthlyPrice, adminNote, botRequestId } = req.body;
    if (!userId || !botName || !monthlyPrice) return res.status(400).json({ error: "userId, botName, monthlyPrice required" });
    const id = `PAY-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const expiryDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
    await db.insert(paymentRequestsTable).values({
      id, botRequestId: botRequestId ?? null, userId: parseInt(userId),
      botName, monthlyPrice: String(monthlyPrice), status: "AwaitingPayment",
      adminNote: adminNote ?? null, expiryDate,
    });
    const users = await db.select().from(usersTable).where(eq(usersTable.id, parseInt(userId)));
    const u = users[0];
    if (u) {
      await notifyUser(u.id, `Payment instructions available for ${botName} — $${monthlyPrice}/mo. Please complete payment to activate.`, "info");
      await logActivity(admin.id, admin.email, "Payment Request Generated", u.displayName, String(u.id), "Sent", `${botName} ($${monthlyPrice}/mo)`);
    }
    res.json({ id, success: true });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

adminRouter.patch("/payment-requests/:id", async (req, res) => {
  try {
    const admin = (req as any).user;
    const { id } = req.params;
    const { status, adminNote } = req.body;
    await db.update(paymentRequestsTable).set({ status, adminNote: adminNote ?? null, updatedAt: new Date() }).where(eq(paymentRequestsTable.id, id));
    const rows = await db.select().from(paymentRequestsTable).where(eq(paymentRequestsTable.id, id));
    if (rows[0]) {
      const pr = rows[0];
      const users = await db.select().from(usersTable).where(eq(usersTable.id, pr.userId));
      const u = users[0];
      if (u) {
        if (status === "PaymentReceived" && pr.botRequestId) {
          const brId = parseInt(pr.botRequestId);
          if (!isNaN(brId)) {
            const brRows = await db.select().from(botRequestsTable).where(eq(botRequestsTable.id, brId));
            const br = brRows[0];
            if (br && br.status !== "Approved") {
              await db.update(botRequestsTable).set({ status: "Approved", assignedDate: new Date().toISOString().split("T")[0], updatedAt: new Date() }).where(eq(botRequestsTable.id, brId));
              const bots = await db.select().from(botsTable).where(eq(botsTable.name, pr.botName));
              const bot = bots[0];
              if (bot) {
                const existingInstances = await db.select().from(botInstancesTable)
                  .where(and(eq(botInstancesTable.userId, u.id), eq(botInstancesTable.botName, pr.botName)));
                let groupId: string;
                let instanceNumber: number;
                if (existingInstances.length > 0) {
                  groupId = existingInstances[0].groupId;
                  instanceNumber = Math.max(...existingInstances.map(i => i.instanceNumber)) + 1;
                } else {
                  groupId = `u${u.id}-b${bot.id}`;
                  instanceNumber = 1;
                }
                const capitalAmount = br.capitalAmount ? parseFloat(String(br.capitalAmount)) : 0;
                const today = new Date().toISOString().split("T")[0];
                const now = new Date();
                const inserted = await db.insert(botInstancesTable).values({
                  userId: u.id, groupId, instanceNumber,
                  botName: bot.name, botStrategyId: bot.id, pair: bot.pair,
                  strategyType: bot.strategy, riskLevel: bot.risk,
                  description: bot.description,
                  investedAmount: String(capitalAmount), lockedCapital: "0",
                  currentValue: String(capitalAmount),
                  profit: "0", profitPct: "0",
                  realizedPnl: "0", unrealizedPnl: "0",
                  winRate: bot.winRate, totalTrades: 0, openPositions: 0, closedPositions: 0,
                  status: "Active", entryDate: today, lastActivity: today,
                  startedAt: now, lastExecutionAt: now,
                }).returning();

                if (inserted[0]) {
                  await logInstanceEvent(inserted[0].id, u.id, "created",
                    `Instance created for ${bot.name} via payment confirmation.`,
                    { capitalAmount, paymentRequestId: id }
                  );
                }

                await upsertUserBotAccess(u.id, bot.name, bot.id, admin.id);
              }
            }
          }
        }

        const msg = status === "PaymentReceived"
          ? `Payment confirmed for ${pr.botName}! Your bot is now active on your account.`
          : `Payment request for ${pr.botName} has been ${status === "Cancelled" ? "cancelled" : "updated"}.`;
        await notifyUser(u.id, msg, status === "PaymentReceived" ? "success" : "info");
        await logActivity(admin.id, admin.email, `Payment ${status}`, u.displayName, String(u.id), status, pr.botName);
      }
    }
    res.json({ success: true });
  } catch (err) {
    console.error("Payment patch error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ── Admin Notifications ───────────────────────────────────────────────────────
adminRouter.get("/notifications", async (_req, res) => {
  try {
    const rows = await db.select().from(adminNotificationsTable).orderBy(desc(adminNotificationsTable.createdAt));
    res.json(rows.map(r => ({
      id: String(r.id), title: r.title, message: r.message,
      date: r.createdAt.toISOString().split("T")[0], type: r.type,
      recipientScope: r.recipientScope, recipientName: r.recipientName ?? undefined,
    })));
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

adminRouter.post("/notifications", async (req, res) => {
  try {
    const admin = (req as any).user;
    const { title, message, type = "info", recipientScope = "all", recipientUserId, recipientName } = req.body;
    if (!title || !message) return res.status(400).json({ error: "title and message required" });

    await db.insert(adminNotificationsTable).values({
      title, message, type, recipientScope,
      recipientUserId: recipientUserId ? parseInt(recipientUserId) : null,
      recipientName: recipientName ?? null,
      sentByAdminId: admin.id,
    });

    if (recipientScope === "all") {
      const allUsers = await db.select().from(usersTable);
      for (const u of allUsers) await notifyUser(u.id, message, type);
    } else if (recipientUserId) {
      await notifyUser(parseInt(recipientUserId), message, type);
    }

    await logActivity(admin.id, admin.email, "Notification Sent", recipientName ?? "All Users", recipientScope, "Delivered", title);
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

// ── Finance Ledger ────────────────────────────────────────────────────────────
adminRouter.get("/finance/transactions", async (req, res) => {
  try {
    const { userId } = req.query;
    const rows = await db
      .select()
      .from(walletTransactionsTable)
      .orderBy(desc(walletTransactionsTable.createdAt))
      .limit(200);

    const allUsers = await db.select().from(usersTable);
    const userMap: Record<number, typeof usersTable.$inferSelect> = {};
    for (const u of allUsers) userMap[u.id] = u;

    const filtered = userId ? rows.filter(r => r.userId === parseInt(String(userId))) : rows;

    res.json(filtered.map(r => ({
      id: r.id,
      userId: r.userId,
      userName: userMap[r.userId]?.displayName ?? "Unknown",
      userEmail: userMap[r.userId]?.email ?? "",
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

// ── Activity Log ──────────────────────────────────────────────────────────────
adminRouter.get("/activity", async (_req, res) => {
  try {
    const rows = await db.select().from(activityLogTable).orderBy(desc(activityLogTable.createdAt));
    res.json(rows.map(r => ({
      id: String(r.id), actionType: r.actionType, targetUser: r.targetUser,
      targetUserId: r.targetUserId,
      date: r.createdAt.toISOString().replace("T", " ").substring(0, 16),
      result: r.result, adminEmail: r.adminEmail ?? "admin@tradeo.io",
      details: r.details ?? undefined,
    })));
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

export default adminRouter;
