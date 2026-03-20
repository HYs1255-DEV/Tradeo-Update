import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const activityLogTable = pgTable("activity_log", {
  id: serial("id").primaryKey(),
  adminUserId: integer("admin_user_id").references(() => usersTable.id),
  adminEmail: text("admin_email"),
  actionType: text("action_type").notNull(),
  targetUser: text("target_user").notNull(),
  targetUserId: text("target_user_id").notNull(),
  result: text("result").notNull().default("Success"),
  details: text("details"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type ActivityLogRow = typeof activityLogTable.$inferSelect;
export type InsertActivityLog = typeof activityLogTable.$inferInsert;
