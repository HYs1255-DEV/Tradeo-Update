import {
  db, usersTable, botsTable, userProfilesTable, notificationsTable, activityLogTable,
  botRequestsTable, botInstancesTable, withdrawalRequestsTable, deletionRequestsTable,
  paymentRequestsTable, transactionsTable, adminNotificationsTable,
} from "./index";
import { eq, inArray } from "drizzle-orm";

async function seedData() {
  console.log("[seed-data] Starting...");

  const adminUser = (await db.select().from(usersTable).where(eq(usersTable.email, "admin@tradeo.io")))[0];
  const alexUser = (await db.select().from(usersTable).where(eq(usersTable.email, "alex@tradeo.io")))[0];

  if (!adminUser || !alexUser) {
    console.error("[seed-data] Admin or alex user not found. Run seed-auth.ts first.");
    process.exit(1);
  }

  const adminId = adminUser.id;
  const alexId = alexUser.id;
  console.log(`[seed-data] admin.id=${adminId}, alex.id=${alexId}`);

  const botMeta: Record<string, { winRate: number; avgMonthlyReturn: string; minDeposit: number; description: string; category: string; vipOnly: boolean; pair: string; risk: string; price: number; strategy: string }> = {
    "TitanFlow": { winRate: 71, avgMonthlyReturn: "+8.7%", minDeposit: 2500, description: "Follows dominant market trends and deploys capital during strong directional phases with progressive position control.", category: "Multi-timeframe trend", vipOnly: false, pair: "BTC/USDT", risk: "Medium", price: 149, strategy: "Multi-timeframe trend engine" },
    "NovaGrid X": { winRate: 64, avgMonthlyReturn: "+5.4%", minDeposit: 1000, description: "Operates in structured grid cycles during ranging conditions and adapts its spacing to volatility.", category: "Adaptive smart grid", vipOnly: false, pair: "ETH/USDT", risk: "Low", price: 89, strategy: "Adaptive smart grid" },
    "VoltaEdge": { winRate: 67, avgMonthlyReturn: "+6.9%", minDeposit: 1500, description: "Detects impulsive breakout conditions and reacts to directional expansion with short-to-medium holding periods.", category: "Momentum breakout", vipOnly: false, pair: "SOL/USDT", risk: "Medium", price: 119, strategy: "Momentum breakout" },
    "Apex Sniper": { winRate: 58, avgMonthlyReturn: "+11.8%", minDeposit: 3000, description: "Executes rapid micro-opportunity trades with higher turnover and tighter reaction windows.", category: "Precision scalper", vipOnly: false, pair: "BTC/USDT", risk: "High", price: 199, strategy: "Precision scalper" },
    "Orbit Reversal": { winRate: 69, avgMonthlyReturn: "+4.8%", minDeposit: 1200, description: "Trades excess price deviation and seeks controlled reversion toward normalized levels.", category: "Mean reversion engine", vipOnly: false, pair: "BNB/USDT", risk: "Medium", price: 99, strategy: "Mean reversion engine" },
    "BlackWave VIP": { winRate: 61, avgMonthlyReturn: "+13.6%", minDeposit: 5000, description: "Premium high-volatility strategy designed for VIP profiles, reacting aggressively to major market regime changes.", category: "High-volatility AI", vipOnly: true, pair: "ETH/USDT", risk: "High", price: 299, strategy: "High-volatility discretionary AI style" },
  };

  const existingBots = await db.select().from(botsTable);
  for (const bot of existingBots) {
    const meta = botMeta[bot.name];
    if (meta) {
      await db.update(botsTable).set({
        winRate: meta.winRate,
        avgMonthlyReturn: meta.avgMonthlyReturn,
        minDeposit: String(meta.minDeposit),
        description: meta.description,
        category: meta.category,
        vipOnly: meta.vipOnly,
      }).where(eq(botsTable.id, bot.id));
    }
  }
  console.log("[seed-data] Bots updated.");

  const existingAdminProfile = await db.select().from(userProfilesTable).where(eq(userProfilesTable.userId, adminId));
  if (existingAdminProfile.length === 0) {
    await db.insert(userProfilesTable).values({ userId: adminId, balance: "0", accessLevel: "Admin", status: "Active" });
    console.log("[seed-data] Admin profile created.");
  }
  const existingAlexProfile = await db.select().from(userProfilesTable).where(eq(userProfilesTable.userId, alexId));
  if (existingAlexProfile.length === 0) {
    await db.insert(userProfilesTable).values({ userId: alexId, balance: "24850.00", accessLevel: "Standard", status: "Active" });
    console.log("[seed-data] Alex profile created.");
  }

  const existingNotifs = await db.select().from(notificationsTable).where(eq(notificationsTable.userId, alexId));
  if (existingNotifs.length === 0) {
    const notifData = [
      { message: "Bot access approved: TitanFlow is now active.", type: "success", read: true, createdAt: new Date("2023-09-10") },
      { message: "Bot access approved: NovaGrid X is now active.", type: "success", read: true, createdAt: new Date("2023-09-22") },
      { message: "Bot access approved: Orbit Reversal is now active.", type: "success", read: true, createdAt: new Date("2023-10-01") },
      { message: "Withdrawal WD-0014 of $950 in BTC has been approved and processed.", type: "success", read: true, createdAt: new Date("2023-10-06") },
      { message: "Bot access rejected: BlackWave VIP is restricted to VIP accounts.", type: "error", read: true, createdAt: new Date("2023-11-05") },
      { message: "Withdrawal WD-0017 of $500 in LTC sent to your wallet.", type: "success", read: true, createdAt: new Date("2023-11-11") },
      { message: "Bot access approved: VoltaEdge. Payment instructions have been sent.", type: "success", read: false, createdAt: new Date("2024-03-17") },
      { message: "Payment instructions available for VoltaEdge — $119/mo. Please complete payment to activate.", type: "info", read: false, createdAt: new Date("2024-03-17") },
      { message: "New instance request submitted for Apex Sniper ($2,000 capital). Pending admin review.", type: "info", read: false, createdAt: new Date("2024-03-18") },
    ];
    for (const n of notifData) {
      await db.insert(notificationsTable).values({ userId: alexId, message: n.message, type: n.type, read: n.read, createdAt: n.createdAt });
    }
    console.log("[seed-data] Alex notifications created.");
  }

  const existingBotReqs = await db.select().from(botRequestsTable).where(eq(botRequestsTable.userId, alexId));
  if (existingBotReqs.length === 0) {
    const reqData = [
      { botName: "TitanFlow", requestType: "access", status: "Approved", adminNote: "Welcome to Tradeo. TitanFlow activated.", assignedDate: "2023-09-10", createdAt: new Date("2023-09-08") },
      { botName: "NovaGrid X", requestType: "access", status: "Approved", adminNote: "Approved. Excellent trading history.", assignedDate: "2023-09-22", createdAt: new Date("2023-09-20") },
      { botName: "Orbit Reversal", requestType: "access", status: "Approved", adminNote: "Granted access based on account standing.", assignedDate: "2023-10-01", createdAt: new Date("2023-09-29") },
      { botName: "BlackWave VIP", requestType: "access", status: "Rejected", adminNote: "BlackWave VIP is restricted to VIP accounts.", assignedDate: null, createdAt: new Date("2023-11-05") },
      { botName: "VoltaEdge", requestType: "access", status: "Approved", adminNote: "Approved. Payment instructions have been sent.", assignedDate: "2024-03-17", createdAt: new Date("2024-03-16") },
      { botName: "Apex Sniper", requestType: "instance", capitalAmount: "2000", status: "Pending", adminNote: null, assignedDate: null, createdAt: new Date("2024-03-18") },
    ];
    for (const r of reqData) {
      await db.insert(botRequestsTable).values({
        userId: alexId,
        botName: r.botName,
        requestType: r.requestType,
        capitalAmount: (r as any).capitalAmount ?? null,
        status: r.status,
        adminNote: r.adminNote,
        assignedDate: r.assignedDate,
        createdAt: r.createdAt,
        updatedAt: r.createdAt,
      });
    }
    console.log("[seed-data] Alex bot requests created.");
  }

  const existingInstances = await db.select().from(botInstancesTable).where(eq(botInstancesTable.userId, alexId));
  if (existingInstances.length === 0) {
    const instanceData = [
      { groupId: "sg-titan-1", instanceNumber: 1, botName: "TitanFlow", pair: "BTC/USDT", strategyType: "Multi-timeframe trend engine", riskLevel: "Medium", description: "Follows dominant market trends and deploys capital during strong directional phases.", investedAmount: "5000", currentValue: "5412", profit: "412", profitPct: "8.24", winRate: 71, status: "Active", entryDate: "2024-01-15", lastActivity: "2 min ago" },
      { groupId: "sg-nova-1", instanceNumber: 1, botName: "NovaGrid X", pair: "ETH/USDT", strategyType: "Adaptive smart grid", riskLevel: "Low", description: "Operates in structured grid cycles during ranging conditions.", investedAmount: "4000", currentValue: "4204", profit: "204", profitPct: "5.10", winRate: 64, status: "Active", entryDate: "2023-09-22", lastActivity: "34 min ago" },
      { groupId: "sg-orbit-1", instanceNumber: 1, botName: "Orbit Reversal", pair: "BNB/USDT", strategyType: "Mean reversion engine", riskLevel: "Medium", description: "Trades excess price deviation and seeks controlled reversion.", investedAmount: "3500", currentValue: "3633", profit: "133", profitPct: "3.80", winRate: 69, status: "Active", entryDate: "2023-10-01", lastActivity: "1 day ago" },
    ];
    for (const inst of instanceData) {
      await db.insert(botInstancesTable).values({ userId: alexId, ...inst });
    }
    console.log("[seed-data] Alex bot instances created.");
  }

  const existingWds = await db.select().from(withdrawalRequestsTable).where(eq(withdrawalRequestsTable.userId, alexId));
  if (existingWds.length === 0) {
    const wdData = [
      { id: "WD-0041", amount: "1200", networkFee: "0.36", finalAmount: "1199.64", method: "BTC", wallet: "bc1qp75d7c0dnzxd3a9l2qlatd09gjkmhlkqnc7487", notes: "Monthly withdrawal", status: "Submitted", adminNote: null, processedDate: null, txHash: null, rejectionReason: null, createdAt: new Date("2024-03-15") },
      { id: "WD-0038", amount: "800", networkFee: "1.6", finalAmount: "798.40", method: "ETH", wallet: "0x1b809863341A1517526B89530f5bD5f7178A71F3", notes: null, status: "Sent", adminNote: "Verified wallet address. Transfer completed.", processedDate: "2024-03-01", txHash: "0xa1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456", rejectionReason: null, createdAt: new Date("2024-02-28") },
    ];
    for (const wd of wdData) {
      await db.insert(withdrawalRequestsTable).values({ ...wd, userId: alexId });
    }
    console.log("[seed-data] Alex withdrawal requests created.");
  }

  const existingPayments = await db.select().from(paymentRequestsTable).where(eq(paymentRequestsTable.userId, alexId));
  if (existingPayments.length === 0) {
    await db.insert(paymentRequestsTable).values({
      id: "PAY-001",
      botRequestId: null,
      userId: alexId,
      botName: "VoltaEdge",
      monthlyPrice: "119",
      status: "AwaitingPayment",
      adminNote: "Access approved. Please complete the monthly subscription payment to activate your bot.",
      expiryDate: "2024-03-24",
      createdAt: new Date("2024-03-17"),
      updatedAt: new Date("2024-03-17"),
    });
    console.log("[seed-data] Alex payment requests created.");
  }

  const existingTxs = await db.select().from(transactionsTable).where(eq(transactionsTable.userId, alexId));
  if (existingTxs.length === 0) {
    const txData = [
      { id: "tx-1", bot: "Apex Sniper", pair: "BTC/USDT", type: "Buy", amount: "$1,200.00", pnl: "+$42.50", createdAt: new Date("2024-03-15T14:32:00") },
      { id: "tx-2", bot: "Apex Sniper", pair: "BTC/USDT", type: "Sell", amount: "$850.00", pnl: "-$12.20", createdAt: new Date("2024-03-15T12:15:00") },
      { id: "tx-3", bot: "TitanFlow", pair: "BTC/USDT", type: "Buy", amount: "$2,400.00", pnl: "+$105.00", createdAt: new Date("2024-03-15T09:41:00") },
      { id: "tx-4", bot: "Orbit Reversal", pair: "BNB/USDT", type: "Sell", amount: "$500.00", pnl: "+$8.40", createdAt: new Date("2024-03-14T18:20:00") },
      { id: "tx-5", bot: "Apex Sniper", pair: "BTC/USDT", type: "Buy", amount: "$1,500.00", pnl: "+$65.80", createdAt: new Date("2024-03-14T15:05:00") },
      { id: "tx-6", bot: "TitanFlow", pair: "BTC/USDT", type: "Sell", amount: "$1,100.00", pnl: "-$5.50", createdAt: new Date("2024-03-14T10:10:00") },
    ];
    for (const tx of txData) {
      await db.insert(transactionsTable).values({ ...tx, userId: alexId });
    }
    console.log("[seed-data] Alex transactions created.");
  }

  const existingActivity = await db.select().from(activityLogTable);
  if (existingActivity.length === 0) {
    const actData = [
      { adminEmail: "admin@tradeo.io", actionType: "Bot Request Approved", targetUser: "Alex Morgan", targetUserId: String(alexId), result: "Success", details: "TitanFlow approved for user.", createdAt: new Date("2023-09-10T09:00:00") },
      { adminEmail: "admin@tradeo.io", actionType: "Notification Sent", targetUser: "All Users", targetUserId: "all", result: "Delivered", details: "System maintenance warning sent to all users.", createdAt: new Date("2024-03-16T08:00:00") },
      { adminEmail: "admin@tradeo.io", actionType: "Payment Request Generated", targetUser: "Alex Morgan", targetUserId: String(alexId), result: "Sent", details: "Payment instructions generated for VoltaEdge ($119/mo).", createdAt: new Date("2024-03-17T09:30:00") },
    ];
    for (const act of actData) {
      await db.insert(activityLogTable).values({ adminUserId: adminId, ...act });
    }
    console.log("[seed-data] Activity log created.");
  }

  const existingAdminNotifs = await db.select().from(adminNotificationsTable);
  if (existingAdminNotifs.length === 0) {
    const adminNotifData = [
      { title: "System Maintenance", message: "Scheduled maintenance on March 20 at 03:00 UTC. All bots will be paused briefly.", type: "warning", recipientScope: "all", recipientUserId: null, recipientName: null, createdAt: new Date("2024-03-16") },
      { title: "Bot Access Approved", message: "Your request to access TitanFlow has been approved and activated.", type: "success", recipientScope: String(alexId), recipientUserId: alexId, recipientName: "Alex Morgan", createdAt: new Date("2023-09-10") },
      { title: "Welcome to Tradeo", message: "Your account is now active. Start by exploring our premium trading bots.", type: "info", recipientScope: "all", recipientUserId: null, recipientName: null, createdAt: new Date("2024-03-14") },
    ];
    for (const an of adminNotifData) {
      await db.insert(adminNotificationsTable).values({ sentByAdminId: adminId, ...an });
    }
    console.log("[seed-data] Admin notifications created.");
  }

  console.log("[seed-data] Done.");
  process.exit(0);
}

seedData().catch((err) => {
  console.error("[seed-data] Error:", err);
  process.exit(1);
});
