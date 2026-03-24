// Export your models here. Add one export per file
// export * from "./posts";
//
// Each model/table should ideally be split into different files.
// Each model/table should define a Drizzle table, insert schema, and types:
//
//   import { pgTable, text, serial } from "drizzle-orm/pg-core";
//   import { createInsertSchema } from "drizzle-zod";
//   import { z } from "zod/v4";
//
//   export const postsTable = pgTable("posts", {
//     id: serial("id").primaryKey(),
//     title: text("title").notNull(),
//   });
//
//   export const insertPostSchema = createInsertSchema(postsTable).omit({ id: true });
//   export type InsertPost = z.infer<typeof insertPostSchema>;
//   export type Post = typeof postsTable.$inferSelect;

export * from "./bots";
export * from "./users";
export * from "./sessions";
export * from "./password-reset-tokens";
export * from "./user-profiles";
export * from "./notifications";
export * from "./activity-log";
export * from "./bot-requests";
export * from "./bot-instances";
export * from "./withdrawal-requests";
export * from "./deletion-requests";
export * from "./payment-requests";
export * from "./transactions";
export * from "./admin-notifications";
export * from "./user-bot-access";
export * from "./bot-instance-events";
export * from "./wallet-transactions";
export * from "./deposit-requests";
export * from "./email-verification-tokens";