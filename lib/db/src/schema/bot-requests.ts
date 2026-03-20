import { pgTable, serial, integer, text, numeric, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const botRequestsTable = pgTable("bot_requests", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  botName: text("bot_name").notNull(),
  requestType: text("request_type").notNull().default("access"),
  capitalAmount: numeric("capital_amount", { precision: 14, scale: 2 }),
  status: text("status").notNull().default("Pending"),
  adminNote: text("admin_note"),
  assignedDate: text("assigned_date"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type BotRequestRow = typeof botRequestsTable.$inferSelect;
export type InsertBotRequest = typeof botRequestsTable.$inferInsert;
