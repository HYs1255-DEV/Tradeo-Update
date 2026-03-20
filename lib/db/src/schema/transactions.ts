import { pgTable, integer, text, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const transactionsTable = pgTable("transactions", {
  id: text("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  bot: text("bot").notNull(),
  pair: text("pair").notNull(),
  type: text("type").notNull(),
  amount: text("amount").notNull(),
  pnl: text("pnl").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type TransactionRow = typeof transactionsTable.$inferSelect;
export type InsertTransaction = typeof transactionsTable.$inferInsert;
