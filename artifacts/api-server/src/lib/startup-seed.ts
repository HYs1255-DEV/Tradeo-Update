import { db, usersTable, botsTable, userProfilesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

const SALT_ROUNDS = 12;

const botMeta = [
  { name: "TitanFlow", winRate: 71, avgMonthlyReturn: "+8.7%", minDeposit: "2500", description: "Follows dominant market trends and deploys capital during strong directional phases with progressive position control.", category: "Multi-timeframe trend", vipOnly: false, pair: "BTC/USDT", risk: "Medium", price: 149, strategy: "Multi-timeframe trend engine" },
  { name: "NovaGrid X", winRate: 64, avgMonthlyReturn: "+5.4%", minDeposit: "1000", description: "Operates in structured grid cycles during ranging conditions and adapts its spacing to volatility.", category: "Adaptive smart grid", vipOnly: false, pair: "ETH/USDT", risk: "Low", price: 89, strategy: "Adaptive smart grid" },
  { name: "VoltaEdge", winRate: 67, avgMonthlyReturn: "+6.9%", minDeposit: "1500", description: "Detects impulsive breakout conditions and reacts to directional expansion with short-to-medium holding periods.", category: "Momentum breakout", vipOnly: false, pair: "SOL/USDT", risk: "Medium", price: 119, strategy: "Momentum breakout" },
  { name: "Apex Sniper", winRate: 58, avgMonthlyReturn: "+11.8%", minDeposit: "3000", description: "Executes rapid micro-opportunity trades with higher turnover and tighter reaction windows.", category: "Precision scalper", vipOnly: false, pair: "BTC/USDT", risk: "High", price: 199, strategy: "Precision scalper" },
  { name: "Orbit Reversal", winRate: 69, avgMonthlyReturn: "+4.8%", minDeposit: "1200", description: "Trades excess price deviation and seeks controlled reversion toward normalized levels.", category: "Mean reversion engine", vipOnly: false, pair: "BNB/USDT", risk: "Medium", price: 99, strategy: "Mean reversion engine" },
  { name: "BlackWave VIP", winRate: 61, avgMonthlyReturn: "+13.6%", minDeposit: "5000", description: "Premium high-volatility strategy designed for VIP profiles, reacting aggressively to major market regime changes.", category: "High-volatility AI", vipOnly: true, pair: "ETH/USDT", risk: "High", price: 299, strategy: "High-volatility discretionary AI style" },
];

export async function runStartupSeed() {
  try {
    const existingAdmin = await db.select().from(usersTable).where(eq(usersTable.email, "admin@tradeo.io"));
    if (existingAdmin.length === 0) {
      const passwordHash = await bcrypt.hash("Admin1234!", SALT_ROUNDS);
      const inserted = await db.insert(usersTable).values({
        email: "admin@tradeo.io",
        displayName: "Admin",
        passwordHash,
        role: "admin",
        emailVerified: true,
      }).returning();
      const adminId = inserted[0].id;

      const existingProfile = await db.select().from(userProfilesTable).where(eq(userProfilesTable.userId, adminId));
      if (existingProfile.length === 0) {
        await db.insert(userProfilesTable).values({ userId: adminId, balance: "0", accessLevel: "Admin", status: "Active" });
      }
      console.log("[startup-seed] Admin user created.");
    }

    const existingBots = await db.select().from(botsTable);
    if (existingBots.length === 0) {
      for (const bot of botMeta) {
        await db.insert(botsTable).values(bot);
      }
      console.log("[startup-seed] 6 bots created.");
    } else {
      for (const bot of existingBots) {
        const meta = botMeta.find(b => b.name === bot.name);
        if (meta) {
          await db.update(botsTable).set({
            winRate: meta.winRate,
            avgMonthlyReturn: meta.avgMonthlyReturn,
            minDeposit: meta.minDeposit,
            description: meta.description,
            category: meta.category,
            vipOnly: meta.vipOnly,
          }).where(eq(botsTable.id, bot.id));
        }
      }
    }

    console.log("[startup-seed] Seed check complete.");
  } catch (err) {
    console.error("[startup-seed] Error:", err);
  }
}
