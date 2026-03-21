import { pgTable, serial, integer, text, numeric, timestamp, boolean } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const botInstancesTable = pgTable("bot_instances", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  groupId: text("group_id").notNull(),
  instanceNumber: integer("instance_number").notNull().default(1),
  botName: text("bot_name").notNull(),
  botStrategyId: integer("bot_strategy_id"),
  pair: text("pair").notNull(),
  strategyType: text("strategy_type").notNull(),
  riskLevel: text("risk_level").notNull(),
  description: text("description"),
  // Capital tracking
  investedAmount: numeric("invested_amount", { precision: 14, scale: 2 }).notNull(),
  lockedCapital: numeric("locked_capital", { precision: 14, scale: 2 }).notNull().default("0"),
  currentValue: numeric("current_value", { precision: 14, scale: 2 }).notNull(),
  // P&L
  profit: numeric("profit", { precision: 14, scale: 2 }).notNull(),
  profitPct: numeric("profit_pct", { precision: 8, scale: 2 }).notNull(),
  realizedPnl: numeric("realized_pnl", { precision: 14, scale: 2 }).notNull().default("0"),
  unrealizedPnl: numeric("unrealized_pnl", { precision: 14, scale: 2 }).notNull().default("0"),
  // Trading stats
  winRate: integer("win_rate").notNull().default(0),
  totalTrades: integer("total_trades").notNull().default(0),
  openPositions: integer("open_positions").notNull().default(0),
  closedPositions: integer("closed_positions").notNull().default(0),
  bestTrade: numeric("best_trade", { precision: 10, scale: 2 }),
  worstTrade: numeric("worst_trade", { precision: 10, scale: 2 }),
  // Status & lifecycle
  status: text("status").notNull().default("Active"),
  adminNote: text("admin_note"),
  entryDate: text("entry_date").notNull(),
  lastActivity: text("last_activity"),
  startedAt: timestamp("started_at"),
  pausedAt: timestamp("paused_at"),
  closedAt: timestamp("closed_at"),
  lastExecutionAt: timestamp("last_execution_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type BotInstanceRow = typeof botInstancesTable.$inferSelect;
export type InsertBotInstance = typeof botInstancesTable.$inferInsert;
