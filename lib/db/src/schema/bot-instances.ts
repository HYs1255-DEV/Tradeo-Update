import { pgTable, serial, integer, text, numeric, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const botInstancesTable = pgTable("bot_instances", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  groupId: text("group_id").notNull(),
  instanceNumber: integer("instance_number").notNull().default(1),
  botName: text("bot_name").notNull(),
  pair: text("pair").notNull(),
  strategyType: text("strategy_type").notNull(),
  riskLevel: text("risk_level").notNull(),
  description: text("description"),
  investedAmount: numeric("invested_amount", { precision: 14, scale: 2 }).notNull(),
  currentValue: numeric("current_value", { precision: 14, scale: 2 }).notNull(),
  profit: numeric("profit", { precision: 14, scale: 2 }).notNull(),
  profitPct: numeric("profit_pct", { precision: 8, scale: 2 }).notNull(),
  winRate: integer("win_rate").notNull().default(0),
  status: text("status").notNull().default("Active"),
  entryDate: text("entry_date").notNull(),
  lastActivity: text("last_activity"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type BotInstanceRow = typeof botInstancesTable.$inferSelect;
export type InsertBotInstance = typeof botInstancesTable.$inferInsert;
