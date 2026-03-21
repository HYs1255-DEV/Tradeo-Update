import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";

export const botInstanceEventsTable = pgTable("bot_instance_events", {
  id: serial("id").primaryKey(),
  instanceId: integer("instance_id").notNull(),
  userId: integer("user_id").notNull(),
  eventType: text("event_type").notNull(),
  description: text("description").notNull(),
  metadata: text("metadata"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type BotInstanceEventRow = typeof botInstanceEventsTable.$inferSelect;
export type InsertBotInstanceEvent = typeof botInstanceEventsTable.$inferInsert;
