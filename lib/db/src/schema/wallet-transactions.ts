import { pgTable, serial, integer, text, numeric, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const walletTransactionsTable = pgTable("wallet_transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  direction: text("direction").notNull(),
  amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
  balanceBeforeAvailable: numeric("balance_before_available", { precision: 14, scale: 2 }).notNull(),
  balanceAfterAvailable: numeric("balance_after_available", { precision: 14, scale: 2 }).notNull(),
  balanceBeforeLocked: numeric("balance_before_locked", { precision: 14, scale: 2 }).notNull(),
  balanceAfterLocked: numeric("balance_after_locked", { precision: 14, scale: 2 }).notNull(),
  referenceType: text("reference_type"),
  referenceId: text("reference_id"),
  description: text("description").notNull(),
  createdByAdminId: integer("created_by_admin_id").references(() => usersTable.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type WalletTransaction = typeof walletTransactionsTable.$inferSelect;
export type InsertWalletTransaction = typeof walletTransactionsTable.$inferInsert;
