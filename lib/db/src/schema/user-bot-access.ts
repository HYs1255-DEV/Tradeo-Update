import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const userBotAccessTable = pgTable("user_bot_access", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  botName: text("bot_name").notNull(),
  botStrategyId: integer("bot_strategy_id"),
  status: text("status").notNull().default("active"),
  grantedAt: timestamp("granted_at").notNull().defaultNow(),
  grantedByAdminId: integer("granted_by_admin_id"),
  lastPaymentAt: timestamp("last_payment_at"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type UserBotAccessRow = typeof userBotAccessTable.$inferSelect;
export type InsertUserBotAccess = typeof userBotAccessTable.$inferInsert;
