import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const bots = pgTable("bots", {
  id: serial("id").primaryKey(),
  host: text("host").notNull(),
  port: integer("port").default(25565).notNull(),
  username: text("username").notNull(),
  version: text("version").default("1.20.1"),
  isOnline: boolean("is_online").default(false),
  lastLog: text("last_log"), // Store the most recent log message
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertBotSchema = createInsertSchema(bots).omit({ 
  id: true, 
  createdAt: true,
  isOnline: true,
  lastLog: true 
});

export type Bot = typeof bots.$inferSelect;
export type InsertBot = z.infer<typeof insertBotSchema>;

export type CreateBotRequest = InsertBot;
export type UpdateBotRequest = Partial<InsertBot>;

// For WebSocket logs
export interface LogMessage {
  botId: number;
  message: string;
  timestamp: string;
  type: 'chat' | 'info' | 'error';
}
