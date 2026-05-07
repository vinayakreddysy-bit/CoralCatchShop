import { pgTable, serial, integer, text, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { ordersTable } from "./orders";

export const returnTypeEnum = pgEnum("return_type", ["return", "exchange"]);
export const returnStatusEnum = pgEnum("return_status", ["pending", "approved", "rejected"]);

export const returnRequestsTable = pgTable("return_requests", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull().references(() => ordersTable.id),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  type: returnTypeEnum("type").notNull(),
  reason: text("reason").notNull(),
  status: returnStatusEnum("status").notNull().default("pending"),
  adminReply: text("admin_reply"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertReturnRequestSchema = createInsertSchema(returnRequestsTable).omit({ id: true, createdAt: true });
export type InsertReturnRequest = z.infer<typeof insertReturnRequestSchema>;
export type ReturnRequest = typeof returnRequestsTable.$inferSelect;
