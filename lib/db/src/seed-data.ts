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

  // ── 1. Update bots with full metadata ────────────────────────────────────────
  const botMeta: Record<string, { winRate: number; avgMonthlyReturn: string; minDeposit: number; description: string; category: string; vipOnly: boolean }> = {
    "Alpha Scalper": { winRate: 72, avgMonthlyReturn: "+8.2%", minDeposit: 1000, description: "Ultra-fast BTC scalper exploiting micro price movements. Runs 24/7 with tight stop-losses and dynamic position sizing.", category: "Scalping", vipOnly: false },
    "Momentum Pro": { winRate: 65, avgMonthlyReturn: "+5.1%", minDeposit: 500, description: "ETH trend-follower using RSI + volume confirmation. Lower trade frequency, higher per-trade accuracy.", category: "Trend", vipOnly: false },
    "Grid Master": { winRate: 61, avgMonthlyReturn: "+3.8%", minDeposit: 500, description: "Places buy/sell orders at regular price intervals on BNB. Performs best in sideways, low-volatility markets.", category: "Grid", vipOnly: false },
    "Night Owl": { winRate: 58, avgMonthlyReturn: "+12.4%", minDeposit: 2000, description: "Aggressive overnight SOL trader targeting low-liquidity hour volatility. High risk, high reward. Requires VIP approval.", category: "Aggressive", vipOnly: true },
    "Quantum Pulse": { winRate: 77, avgMonthlyReturn: "+15.6%", minDeposit: 5000, description: "AI-powered MATIC bot using proprietary ML signal engine. Exclusive to VIP accounts. Real-time market regime detection.", category: "AI/ML", vipOnly: true },
    "Apex Trend": { winRate: 69, avgMonthlyReturn: "+7.3%", minDeposit: 1000, description: "Combines daily and 4H trend analysis on ADA. Holds positions for 1–5 days, capturing medium-term momentum swings.", category: "Swing", vipOnly: false },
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

  // ── 2. User profiles ──────────────────────────────────────────────────────────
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

  // ── 3. Notifications for alex ─────────────────────────────────────────────────
  const existingNotifs = await db.select().from(notificationsTable).where(eq(notificationsTable.userId, alexId));
  if (existingNotifs.length === 0) {
    const notifData = [
      { message: "Bot access approved: Alpha Scalper is now active.", type: "success", read: true, createdAt: new Date("2023-09-10") },
      { message: "Bot access approved: Momentum Pro is now active.", type: "success", read: true, createdAt: new Date("2023-09-22") },
      { message: "Bot access approved: Grid Master is now active.", type: "success", read: true, createdAt: new Date("2023-10-01") },
      { message: "Withdrawal WD-0014 of $950 in BTC has been approved and processed.", type: "success", read: true, createdAt: new Date("2023-10-06") },
      { message: "Bot access rejected: Quantum Pulse is restricted to VIP accounts.", type: "error", read: true, createdAt: new Date("2023-11-05") },
      { message: "Withdrawal WD-0017 of $500 in LTC sent to your wallet.", type: "success", read: true, createdAt: new Date("2023-11-11") },
      { message: "Withdrawal WD-0022 of $15,000 rejected: exceeds daily limit.", type: "error", read: true, createdAt: new Date("2023-12-19") },
      { message: "Withdrawal WD-0031 of $2,500 in BTC sent. Funds on the way.", type: "success", read: true, createdAt: new Date("2024-01-21") },
      { message: "Withdrawal WD-0038 of $800 in ETH approved and sent.", type: "success", read: true, createdAt: new Date("2024-03-01") },
      { message: "Bot access request submitted: Night Owl is under review by our team.", type: "info", read: true, createdAt: new Date("2024-03-10") },
      { message: "Withdrawal WD-0041 of $1,200 in BTC submitted. Processing may take 24–48h.", type: "info", read: true, createdAt: new Date("2024-03-15") },
      { message: "Bot access approved: Apex Trend. Payment instructions have been sent.", type: "success", read: false, createdAt: new Date("2024-03-17") },
      { message: "Payment instructions available for Apex Trend — $129/mo. Please complete payment to activate.", type: "info", read: false, createdAt: new Date("2024-03-17") },
      { message: "New instance request submitted for Alpha Scalper ($2,000 capital). Pending admin review.", type: "info", read: false, createdAt: new Date("2024-03-18") },
      { message: "System maintenance scheduled for March 20, 2024 at 03:00 UTC. Bots will be paused briefly.", type: "warning", read: false, createdAt: new Date("2024-03-20") },
    ];
    for (const n of notifData) {
      await db.insert(notificationsTable).values({ userId: alexId, message: n.message, type: n.type, read: n.read, createdAt: n.createdAt });
    }
    console.log("[seed-data] Alex notifications created.");
  }

  // ── 4. Bot requests for alex ──────────────────────────────────────────────────
  const existingBotReqs = await db.select().from(botRequestsTable).where(eq(botRequestsTable.userId, alexId));
  if (existingBotReqs.length === 0) {
    const reqData = [
      { botName: "Alpha Scalper", requestType: "access", status: "Approved", adminNote: "Welcome to Tradeo. Alpha Scalper activated.", assignedDate: "2023-09-10", createdAt: new Date("2023-09-08") },
      { botName: "Momentum Pro", requestType: "access", status: "Approved", adminNote: "Approved. Excellent trading history.", assignedDate: "2023-09-22", createdAt: new Date("2023-09-20") },
      { botName: "Grid Master", requestType: "access", status: "Approved", adminNote: "Granted access based on account standing.", assignedDate: "2023-10-01", createdAt: new Date("2023-09-29") },
      { botName: "Quantum Pulse", requestType: "access", status: "Rejected", adminNote: "Quantum Pulse is restricted to VIP accounts.", assignedDate: null, createdAt: new Date("2023-11-05") },
      { botName: "Night Owl", requestType: "access", status: "Pending", adminNote: null, assignedDate: null, createdAt: new Date("2024-03-10") },
      { botName: "Apex Trend", requestType: "access", status: "Approved", adminNote: "Approved. Payment instructions have been sent.", assignedDate: "2024-03-17", createdAt: new Date("2024-03-16") },
      { botName: "Alpha Scalper", requestType: "instance", capitalAmount: "2000", status: "Pending", adminNote: null, assignedDate: null, createdAt: new Date("2024-03-18") },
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

  // ── 5. Bot instances for alex ─────────────────────────────────────────────────
  const existingInstances = await db.select().from(botInstancesTable).where(eq(botInstancesTable.userId, alexId));
  if (existingInstances.length === 0) {
    const instanceData = [
      { groupId: "sg-1", instanceNumber: 1, botName: "Alpha Scalper", pair: "BTC/USDT", strategyType: "Scalping", riskLevel: "Medium", description: "High-frequency scalping on BTC/USDT. Tight stop-losses, consistent micro-profits 24/7.", investedAmount: "5000", currentValue: "5412", profit: "412", profitPct: "8.24", winRate: 72, status: "Active", entryDate: "2024-01-15", lastActivity: "2 min ago" },
      { groupId: "sg-1", instanceNumber: 2, botName: "Alpha Scalper", pair: "BTC/USDT", strategyType: "Scalping", riskLevel: "Medium", description: "High-frequency scalping on BTC/USDT. Tight stop-losses, consistent micro-profits 24/7.", investedAmount: "3000", currentValue: "3153", profit: "153", profitPct: "5.10", winRate: 68, status: "Paused", entryDate: "2024-02-20", lastActivity: "3 days ago" },
      { groupId: "sg-2", instanceNumber: 1, botName: "Momentum Pro", pair: "ETH/USDT", strategyType: "Trend", riskLevel: "Low", description: "ETH trend-follower using RSI + volume confirmation. Lower frequency, higher per-trade accuracy.", investedAmount: "4000", currentValue: "4204", profit: "204", profitPct: "5.10", winRate: 65, status: "Active", entryDate: "2023-09-22", lastActivity: "34 min ago" },
      { groupId: "sg-2", instanceNumber: 2, botName: "Momentum Pro", pair: "ETH/USDT", strategyType: "Trend", riskLevel: "Low", description: "ETH trend-follower using RSI + volume confirmation. Lower frequency, higher per-trade accuracy.", investedAmount: "2500", currentValue: "2372", profit: "-128", profitPct: "-5.12", winRate: 52, status: "Paused", entryDate: "2024-03-01", lastActivity: "3 days ago" },
      { groupId: "sg-3", instanceNumber: 1, botName: "Grid Master", pair: "BNB/USDT", strategyType: "Grid", riskLevel: "Low", description: "Places buy/sell orders at regular price intervals on BNB. Best in sideways, low-volatility markets.", investedAmount: "3500", currentValue: "3633", profit: "133", profitPct: "3.80", winRate: 61, status: "Paused", entryDate: "2023-10-01", lastActivity: "1 day ago" },
    ];
    for (const inst of instanceData) {
      await db.insert(botInstancesTable).values({ userId: alexId, ...inst });
    }
    console.log("[seed-data] Alex bot instances created.");
  }

  // ── 6. Withdrawal requests for alex ──────────────────────────────────────────
  const existingWds = await db.select().from(withdrawalRequestsTable).where(eq(withdrawalRequestsTable.userId, alexId));
  if (existingWds.length === 0) {
    const wdData = [
      { id: "WD-0041", amount: "1200", networkFee: "0.36", finalAmount: "1199.64", method: "BTC", wallet: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh", notes: "Monthly withdrawal", status: "Submitted", adminNote: null, processedDate: null, txHash: null, rejectionReason: null, createdAt: new Date("2024-03-15") },
      { id: "WD-0038", amount: "800", networkFee: "1.6", finalAmount: "798.40", method: "ETH", wallet: "0x742d35Cc6634C0532925a3b8D4C9532925a3b84f", notes: null, status: "Sent", adminNote: "Verified wallet address. Transfer completed.", processedDate: "2024-03-01", txHash: "0xa1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456", rejectionReason: null, createdAt: new Date("2024-02-28") },
      { id: "WD-0031", amount: "2500", networkFee: "0.75", finalAmount: "2499.25", method: "BTC", wallet: "bc1qm34lsc65921cmu2493p83kkfjhx0wlh", notes: "Urgent", status: "Sent", adminNote: "Fast-tracked per VIP protocol.", processedDate: "2024-01-21", txHash: "3d6e4f8a2b1c5d7e9f0a2b4c6d8e0f2a4b6c8d0e2f4a6b8c0d2e4f6a8b0c2d4", rejectionReason: null, createdAt: new Date("2024-01-20") },
      { id: "WD-0022", amount: "15000", networkFee: "4.5", finalAmount: "14995.5", method: "ETH", wallet: "0x3a2D4c3F8E1A9b7C6d5E4f2A1b0C9D8E7F6A5B4", notes: "Year-end withdrawal", status: "Rejected", adminNote: "Exceeds daily limit of $10,000. Please split into multiple requests.", processedDate: "2023-12-19", txHash: null, rejectionReason: "Daily withdrawal limit exceeded ($10,000 max).", createdAt: new Date("2023-12-18") },
      { id: "WD-0017", amount: "500", networkFee: "0.5", finalAmount: "499.5", method: "LTC", wallet: "LcwEfbVSoWJ1VhXoFoPPKKpsDjh5YwRuPN", notes: null, status: "Sent", adminNote: "All checks passed.", processedDate: "2023-11-11", txHash: "a9f3e6d2b8c1047f5a3e7d9b2c4f6a8e0d2b4c6f8a0d2b4c6e8f0a2b4c6d8e0f", rejectionReason: null, createdAt: new Date("2023-11-10") },
      { id: "WD-0014", amount: "950", networkFee: "0.285", finalAmount: "949.715", method: "BTC", wallet: "1A1zP1eP5QGefi2DMPTfTL5SLmv7Divf", notes: null, status: "Sent", adminNote: "Standard processing completed.", processedDate: "2023-10-06", txHash: "f0e1d2c3b4a5968778695a4b3c2d1e0f9e8d7c6b5a4938271605f4e3d2c1b0a9", rejectionReason: null, createdAt: new Date("2023-10-05") },
    ];
    for (const wd of wdData) {
      await db.insert(withdrawalRequestsTable).values({ ...wd, userId: alexId });
    }
    console.log("[seed-data] Alex withdrawal requests created.");
  }

  // ── 7. Payment requests for alex ──────────────────────────────────────────────
  const existingPayments = await db.select().from(paymentRequestsTable).where(eq(paymentRequestsTable.userId, alexId));
  if (existingPayments.length === 0) {
    await db.insert(paymentRequestsTable).values({
      id: "PAY-001",
      botRequestId: null,
      userId: alexId,
      botName: "Apex Trend",
      monthlyPrice: "129",
      status: "AwaitingPayment",
      adminNote: "Access approved. Please complete the monthly subscription payment to activate your bot.",
      expiryDate: "2024-03-24",
      createdAt: new Date("2024-03-17"),
      updatedAt: new Date("2024-03-17"),
    });
    console.log("[seed-data] Alex payment requests created.");
  }

  // ── 8. Transactions for alex ──────────────────────────────────────────────────
  const existingTxs = await db.select().from(transactionsTable).where(eq(transactionsTable.userId, alexId));
  if (existingTxs.length === 0) {
    const txData = [
      { id: "tx-1", bot: "Alpha Scalper", pair: "BTC/USDT", type: "Buy", amount: "$1,200.00", pnl: "+$42.50", createdAt: new Date("2024-03-15T14:32:00") },
      { id: "tx-2", bot: "Alpha Scalper", pair: "BTC/USDT", type: "Sell", amount: "$850.00", pnl: "-$12.20", createdAt: new Date("2024-03-15T12:15:00") },
      { id: "tx-3", bot: "Momentum Pro", pair: "ETH/USDT", type: "Buy", amount: "$2,400.00", pnl: "+$105.00", createdAt: new Date("2024-03-15T09:41:00") },
      { id: "tx-4", bot: "Grid Master", pair: "BNB/USDT", type: "Sell", amount: "$500.00", pnl: "+$8.40", createdAt: new Date("2024-03-14T18:20:00") },
      { id: "tx-5", bot: "Alpha Scalper", pair: "BTC/USDT", type: "Buy", amount: "$1,500.00", pnl: "+$65.80", createdAt: new Date("2024-03-14T15:05:00") },
      { id: "tx-6", bot: "Momentum Pro", pair: "ETH/USDT", type: "Sell", amount: "$1,100.00", pnl: "-$5.50", createdAt: new Date("2024-03-14T10:10:00") },
    ];
    for (const tx of txData) {
      await db.insert(transactionsTable).values({ ...tx, userId: alexId });
    }
    console.log("[seed-data] Alex transactions created.");
  }

  // ── 9. Activity log ───────────────────────────────────────────────────────────
  const existingActivity = await db.select().from(activityLogTable);
  if (existingActivity.length === 0) {
    const actData = [
      { adminEmail: "admin@tradeo.io", actionType: "Withdrawal Approved", targetUser: "Marcus Johnson", targetUserId: "u-3", result: "Success", details: "Approved $25,000 BTC withdrawal. VIP client.", createdAt: new Date("2024-03-12T10:15:00") },
      { adminEmail: "admin@tradeo.io", actionType: "Notification Sent", targetUser: "All Users", targetUserId: "all", result: "Delivered", details: "System maintenance warning sent to all users.", createdAt: new Date("2024-03-16T08:00:00") },
      { adminEmail: "admin@tradeo.io", actionType: "Withdrawal Approved", targetUser: "David Kim", targetUserId: "u-5", result: "Success", details: "Approved $8,000 BTC withdrawal after KYC.", createdAt: new Date("2024-02-26T09:00:00") },
      { adminEmail: "admin@tradeo.io", actionType: "Deletion Approved", targetUser: "Lucas Ferreira", targetUserId: "u-7", result: "Success", details: "Account deletion approved. Data scheduled for purge.", createdAt: new Date("2024-03-01T16:45:00") },
      { adminEmail: "admin@tradeo.io", actionType: "User Suspended", targetUser: "Lucas Ferreira", targetUserId: "u-7", result: "Success", details: "Account suspended due to policy violation.", createdAt: new Date("2024-03-01T16:40:00") },
      { adminEmail: "admin@tradeo.io", actionType: "Withdrawal Rejected", targetUser: "Elena Rostova", targetUserId: "u-4", result: "Rejected", details: "Rejected $500 ETH — account KYC incomplete.", createdAt: new Date("2024-03-09T11:30:00") },
      { adminEmail: "admin@tradeo.io", actionType: "Bot Assigned Manually", targetUser: "Alex Morgan", targetUserId: String(alexId), result: "Success", details: "Alpha Scalper manually assigned after account review.", createdAt: new Date("2023-09-10T09:00:00") },
      { adminEmail: "admin@tradeo.io", actionType: "Deletion Rejected", targetUser: "Sarah Chen", targetUserId: "u-2", result: "Rejected", details: "Deletion rejected — offered account pause. User accepted.", createdAt: new Date("2024-02-15T15:00:00") },
      { adminEmail: "admin@tradeo.io", actionType: "Bot Request Rejected", targetUser: "Elena Rostova", targetUserId: "u-4", result: "Rejected", details: "Night Owl rejected — account must be reactivated first.", createdAt: new Date("2024-02-20T12:00:00") },
      { adminEmail: "admin@tradeo.io", actionType: "Withdrawal Approved", targetUser: "Priya Nair", targetUserId: "u-6", result: "Success", details: "Approved $5,500 LTC withdrawal.", createdAt: new Date("2024-02-15T10:00:00") },
      { adminEmail: "admin@tradeo.io", actionType: "Notification Sent", targetUser: "Alex Morgan", targetUserId: String(alexId), result: "Delivered", details: "Rejection notice sent for $15,000 ETH withdrawal.", createdAt: new Date("2023-12-19T09:00:00") },
      { adminEmail: "admin@tradeo.io", actionType: "Bot Request Approved", targetUser: "Marcus Johnson", targetUserId: "u-3", result: "Success", details: "Apex Trend approved for VIP user.", createdAt: new Date("2024-02-05T11:00:00") },
      { adminEmail: "admin@tradeo.io", actionType: "Payment Request Generated", targetUser: "Alex Morgan", targetUserId: String(alexId), result: "Sent", details: "Payment instructions generated for Apex Trend ($129/mo).", createdAt: new Date("2024-03-17T09:30:00") },
    ];
    for (const act of actData) {
      await db.insert(activityLogTable).values({ adminUserId: adminId, ...act });
    }
    console.log("[seed-data] Activity log created.");
  }

  // ── 10. Admin notification log ────────────────────────────────────────────────
  const existingAdminNotifs = await db.select().from(adminNotificationsTable);
  if (existingAdminNotifs.length === 0) {
    const adminNotifData = [
      { title: "System Maintenance", message: "Scheduled maintenance on March 20 at 03:00 UTC. All bots will be paused briefly.", type: "warning", recipientScope: "all", recipientUserId: null, recipientName: null, createdAt: new Date("2024-03-16") },
      { title: "Bot Access Approved", message: "Your request to access Alpha Scalper has been approved and activated.", type: "success", recipientScope: String(alexId), recipientUserId: alexId, recipientName: "Alex Morgan", createdAt: new Date("2023-09-10") },
      { title: "Withdrawal Rejected", message: "Your withdrawal of $15,000 was rejected. Daily limit exceeded.", type: "error", recipientScope: String(alexId), recipientUserId: alexId, recipientName: "Alex Morgan", createdAt: new Date("2023-12-19") },
      { title: "VIP Upgrade", message: "Your account has been upgraded to VIP status.", type: "success", recipientScope: "u-3", recipientUserId: null, recipientName: "Marcus Johnson", createdAt: new Date("2023-09-01") },
      { title: "Account Suspended", message: "Your account has been suspended due to a policy violation. Contact support.", type: "error", recipientScope: "u-7", recipientUserId: null, recipientName: "Lucas Ferreira", createdAt: new Date("2024-03-01") },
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
