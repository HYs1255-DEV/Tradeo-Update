import { pgTable, integer, text, numeric, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const withdrawalRequestsTable = pgTable("withdrawal_requests", {
  id: text("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
  networkFee: numeric("network_fee", { precision: 14, scale: 4 }).notNull(),
  finalAmount: numeric("final_amount", { precision: 14, scale: 4 }).notNull(),
  method: text("method").notNull(),
  wallet: text("wallet").notNull(),
  notes: text("notes"),
  status: text("status").notNull().default("Submitted"),
  adminNote: text("admin_note"),
  processedDate: text("processed_date"),
  txHash: text("tx_hash"),
  rejectionReason: text("rejection_reason"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type WithdrawalRequestRow = typeof withdrawalRequestsTable.$inferSelect;
export type InsertWithdrawalRequest = typeof withdrawalRequestsTable.$inferInsert;
