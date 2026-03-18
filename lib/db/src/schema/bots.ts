import { pgTable, serial, text, numeric } from "drizzle-orm/pg-core";

export const botsTable = pgTable("bots", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  pair: text("pair").notNull(),
  strategy: text("strategy").notNull(),
  risk: text("risk").notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
});

export type Bot = typeof botsTable.$inferSelect;
export type InsertBot = typeof botsTable.$inferInsert;
