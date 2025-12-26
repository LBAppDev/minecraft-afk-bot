import { db } from "./db";
import {
  bots,
  type InsertBot,
  type Bot,
} from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getBots(): Promise<Bot[]>;
  getBot(id: number): Promise<Bot | undefined>;
  createBot(bot: InsertBot): Promise<Bot>;
  deleteBot(id: number): Promise<void>;
  updateBotStatus(id: number, isOnline: boolean): Promise<Bot>;
  updateBotLastLog(id: number, log: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getBots(): Promise<Bot[]> {
    return await db.select().from(bots).orderBy(bots.createdAt);
  }

  async getBot(id: number): Promise<Bot | undefined> {
    const [bot] = await db.select().from(bots).where(eq(bots.id, id));
    return bot;
  }

  async createBot(insertBot: InsertBot): Promise<Bot> {
    const [bot] = await db.insert(bots).values(insertBot).returning();
    return bot;
  }

  async deleteBot(id: number): Promise<void> {
    await db.delete(bots).where(eq(bots.id, id));
  }

  async updateBotStatus(id: number, isOnline: boolean): Promise<Bot> {
    const [bot] = await db
      .update(bots)
      .set({ isOnline })
      .where(eq(bots.id, id))
      .returning();
    return bot;
  }

  async updateBotLastLog(id: number, log: string): Promise<void> {
    await db
      .update(bots)
      .set({ lastLog: log })
      .where(eq(bots.id, id));
  }
}

export const storage = new DatabaseStorage();
