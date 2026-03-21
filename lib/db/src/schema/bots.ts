import { pgTable, serial, text, numeric, integer, boolean } from "drizzle-orm/pg-core";

export const botsTable = pgTable("bots", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  pair: text("pair").notNull(),
  strategy: text("strategy").notNull(),
  risk: text("risk").notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  winRate: integer("win_rate").notNull().default(0),
  avgMonthlyReturn: text("avg_monthly_return").notNull().default("—"),
  minDeposit: numeric("min_deposit", { precision: 10, scale: 2 }).notNull().default("500"),
  description: text("description").notNull().default(""),
  category: text("category").notNull().default("General"),
  vipOnly: boolean("vip_only").notNull().default(false),
  active: boolean("active").notNull().default(true),
});

export type Bot = typeof botsTable.$inferSelect;
export type InsertBot = typeof botsTable.$inferInsert;
