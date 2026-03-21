import { Router } from "express";
import { db, usersTable, userProfilesTable, withdrawalRequestsTable, botRequestsTable, deletionRequestsTable, paymentRequestsTable, notificationsTable, activityLogTable, adminNotificationsTable, botInstancesTable, botsTable, sessionsTable } from "@workspace/db";
import { eq, desc, asc, and, sql } from "drizzle-orm";
import { requireAdmin } from "../middleware/auth";
import crypto from "crypto";

const adminRouter = Router();
adminRouter.use(requireAdmin);

const PAYMENT_OPTIONS = [
  { method: "BTC", network: "Bitcoin (BTC)", address: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh" },
  { method: "ETH", network: "Ethereum (ERC-20)", address: "0x742d35Cc6634C0532925a3b8D4C9532925a3b84f" },
  { method: "LTC", network: "Litecoin (LTC)", address: "LcwEfbVSoWJ1VhXoFoPPKKpsDjh5YwRuPN" },
  { method: "USDT-ERC20", network: "USDT on Ethereum (ERC-20)", address: "0x742d35Cc6634C0532925a3b8D4C9532925a3b84f" },
  { method: "USDT-TRC20", network: "USDT on Tron (TRC-20)", address: "TN3W4H6rK2ce4vX9YnFQHwKx1qRK4rXbFk" },
];

async function logActivity(adminId: number, adminEmail: string, actionType: string, targetUser: string, targetUserId: string, result: string, details?: string) {
  await db.insert(activityLogTable).values({ adminUserId: adminId, adminEmail, actionType, targetUser, targetUserId, result, details: details ?? null });
}

async function notifyUser(userId: number, message: string, type: string) {
  await db.insert(notificationsTable).values({ userId, message, type, read: false });
}

// ── Stats ──────────────────────────────────────────────────────────────────────
adminRouter.get("/stats", async (_req, res) => {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const notifRows = await db.select().from(adminNotificationsTable)
      .where(sql`${adminNotificationsTable.createdAt} >= ${todayStart}`);
    res.json({ notificationsToday: notifRows.length });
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
      return {
        id: String(u.id),
        name: u.displayName,
        email: u.email,
        status: p?.status ?? "Active",
        accessLevel: p?.accessLevel ?? "Standard",
        activeBots: activeBotsMap[u.id] ?? 0,
        joinDate: u.createdAt.toISOString().split("T")[0],
        balance: p ? `$${parseFloat(String(p.balance)).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "$0.00",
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
    const { status, accessLevel, balance } = req.body;
    const updates: Record<string, any> = { updatedAt: new Date() };
    if (status !== undefined) updates.status = status;
    if (accessLevel !== undefined) updates.accessLevel = accessLevel;
    if (balance !== undefined) updates.balance = String(balance);
    await db.update(userProfilesTable).set(updates).where(eq(userProfilesTable.userId, userId));
    const targetUsers = await db.select().from(usersTable).where(eq(usersTable.id, userId));
    const target = targetUsers[0];
    if (target) {
      const changes = [];
      if (status) changes.push(`status→${status}`);
      if (accessLevel) changes.push(`accessLevel→${accessLevel}`);
      await logActivity(admin.id, admin.email, "User Updated", target.displayName, String(userId), "Success", changes.join(", "));
    }
    res.json({ success: true });
  } catch {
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
    const processedDate = ["Approved", "Sent", "Rejected"].includes(status) ? new Date().toISOString().split("T")[0] : null;
    await db.update(withdrawalRequestsTable).set({
      status, adminNote: adminNote ?? null,
      txHash: txHash ?? null, rejectionReason: rejectionReason ?? null,
      processedDate: processedDate ?? undefined, updatedAt: new Date(),
    }).where(eq(withdrawalRequestsTable.id, id));

    const rows = await db.select().from(withdrawalRequestsTable).where(eq(withdrawalRequestsTable.id, id));
    if (rows[0]) {
      const wd = rows[0];
      const users = await db.select().from(usersTable).where(eq(usersTable.id, wd.userId));
      const u = users[0];
      if (u) {
        const amt = `$${parseFloat(String(wd.amount)).toLocaleString()}`;
        const msg = status === "Sent"
          ? `Withdrawal ${id} of ${amt} in ${wd.method} sent to your wallet.`
          : status === "Rejected"
          ? `Withdrawal ${id} of ${amt} rejected. ${rejectionReason ?? adminNote ?? ""}`
          : `Withdrawal ${id} status updated to ${status}.`;
        await notifyUser(u.id, msg, status === "Rejected" ? "error" : "success");
        await logActivity(admin.id, admin.email, `Withdrawal ${status}`, u.displayName, String(u.id), status, `${id} — ${amt} ${wd.method}`);
      }
    }
    res.json({ success: true });
  } catch {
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
        // ── AwaitingPayment: request approved, awaiting payment — NO bot created yet ──
        if (status === "AwaitingPayment") {
          const msg = `Your bot request for ${br.botName} has been approved. Payment instructions will be sent shortly.${adminNote ? " " + adminNote : ""}`;
          await notifyUser(u.id, msg, "info");
          await logActivity(admin.id, admin.email, "Bot Request Approved — Awaiting Payment", u.displayName, String(u.id), "AwaitingPayment", `${br.botName} (${br.requestType})`);
        }

        // ── Approved = payment confirmed: create bot_instance NOW ─────────────
        if (status === "Approved") {
          const bots = await db.select().from(botsTable).where(eq(botsTable.name, br.botName));
          const bot = bots[0];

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

            const capitalAmount = br.capitalAmount ? parseFloat(String(br.capitalAmount)) : 0;
            const today = new Date().toISOString().split("T")[0];

            await db.insert(botInstancesTable).values({
              userId: u.id, groupId, instanceNumber,
              botName: bot.name, pair: bot.pair,
              strategyType: bot.strategy, riskLevel: bot.risk,
              description: bot.description,
              investedAmount: String(capitalAmount), currentValue: String(capitalAmount),
              profit: "0", profitPct: "0", winRate: bot.winRate,
              status: "Active", entryDate: today, lastActivity: today,
            });
          }

          await notifyUser(u.id, `Payment confirmed! ${br.botName} is now active on your account.${adminNote ? " " + adminNote : ""}`, "success");
          await logActivity(admin.id, admin.email, "Bot Request Payment Confirmed", u.displayName, String(u.id), "Approved", `${br.botName} (${br.requestType})`);
        }

        // ── Rejected ──────────────────────────────────────────────────────────
        if (status === "Rejected") {
          await notifyUser(u.id, `Your bot access request for ${br.botName} has been rejected.${adminNote ? " " + adminNote : ""}`, "error");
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
          // Archive the email so the same email can be re-registered later
          const archivedEmail = `${u.email}__CLOSED__${Date.now()}`;
          await db.update(usersTable).set({
            status: "closed",
            closedNote: adminNote ?? null,
            email: archivedEmail,
            updatedAt: new Date(),
          }).where(eq(usersTable.id, dr.userId));

          // Force logout: delete all active sessions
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
        // ── Payment received: also update linked bot_request + create bot_instance ──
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
                await db.insert(botInstancesTable).values({
                  userId: u.id, groupId, instanceNumber,
                  botName: bot.name, pair: bot.pair,
                  strategyType: bot.strategy, riskLevel: bot.risk,
                  description: bot.description,
                  investedAmount: String(capitalAmount), currentValue: String(capitalAmount),
                  profit: "0", profitPct: "0", winRate: bot.winRate,
                  status: "Active", entryDate: today, lastActivity: today,
                });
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
      id: String(r.id),
      title: r.title,
      message: r.message,
      date: r.createdAt.toISOString().split("T")[0],
      type: r.type,
      recipientScope: r.recipientScope,
      recipientName: r.recipientName ?? undefined,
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
      for (const u of allUsers) {
        await notifyUser(u.id, message, type);
      }
    } else if (recipientUserId) {
      await notifyUser(parseInt(recipientUserId), message, type);
    }

    await logActivity(admin.id, admin.email, "Notification Sent", recipientName ?? "All Users", recipientScope, "Delivered", title);
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

// ── Activity Log ──────────────────────────────────────────────────────────────
adminRouter.get("/activity", async (_req, res) => {
  try {
    const rows = await db.select().from(activityLogTable).orderBy(desc(activityLogTable.createdAt));
    res.json(rows.map(r => ({
      id: String(r.id),
      actionType: r.actionType,
      targetUser: r.targetUser,
      targetUserId: r.targetUserId,
      date: r.createdAt.toISOString().replace("T", " ").substring(0, 16),
      result: r.result,
      adminEmail: r.adminEmail ?? "admin@tradeo.io",
      details: r.details ?? undefined,
    })));
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

export default adminRouter;
