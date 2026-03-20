import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const deletionRequestsTable = pgTable("deletion_requests", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  reason: text("reason"),
  status: text("status").notNull().default("Pending"),
  adminNote: text("admin_note"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type DeletionRequestRow = typeof deletionRequestsTable.$inferSelect;
export type InsertDeletionRequest = typeof deletionRequestsTable.$inferInsert;
