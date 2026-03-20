import { pgTable, integer, text, numeric, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const paymentRequestsTable = pgTable("payment_requests", {
  id: text("id").primaryKey(),
  botRequestId: text("bot_request_id"),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  botName: text("bot_name").notNull(),
  monthlyPrice: numeric("monthly_price", { precision: 10, scale: 2 }).notNull(),
  status: text("status").notNull().default("AwaitingPayment"),
  adminNote: text("admin_note"),
  expiryDate: text("expiry_date"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type PaymentRequestRow = typeof paymentRequestsTable.$inferSelect;
export type InsertPaymentRequest = typeof paymentRequestsTable.$inferInsert;
