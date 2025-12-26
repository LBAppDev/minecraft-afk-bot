import { createBot, type Bot as MineflayerBot } from "mineflayer";
import { storage } from "./storage";
import type { Bot } from "@shared/schema";

export class BotManager {
  private activeBots: Map<number, MineflayerBot> = new Map();

  isBotRunning(id: number): boolean {
    return this.activeBots.has(id);
  }

  startBot(botConfig: Bot) {
    if (this.activeBots.has(botConfig.id)) return;

    console.log(`Starting bot ${botConfig.username} on ${botConfig.host}:${botConfig.port}`);

    const bot = createBot({
      host: botConfig.host,
      port: botConfig.port,
      username: botConfig.username,
      version: botConfig.version || undefined,
      // Useful for avoiding some anti-bot checks or just stability
      checkTimeoutInterval: 60 * 1000, 
    });

    this.activeBots.set(botConfig.id, bot);
    storage.updateBotStatus(botConfig.id, true);

    this.setupBotEvents(bot, botConfig.id);
  }

  stopBot(id: number) {
    const bot = this.activeBots.get(id);
    if (bot) {
      console.log(`Stopping bot ${id}`);
      bot.quit();
      this.activeBots.delete(id);
      storage.updateBotStatus(id, false);
    }
  }

  private setupBotEvents(bot: MineflayerBot, id: number) {
    bot.on('spawn', () => {
      this.log(id, 'Bot spawned and is ready');
    });

    bot.on('chat', (username, message) => {
      if (username === bot.username) return;
      this.log(id, `[Chat] ${username}: ${message}`);
    });

    bot.on('error', (err) => {
      this.log(id, `[Error] ${err.message}`);
    });

    bot.on('kicked', (reason) => {
      this.log(id, `[Kicked] ${reason}`);
      this.activeBots.delete(id);
      storage.updateBotStatus(id, false);
    });

    bot.on('end', () => {
      this.log(id, 'Bot disconnected');
      this.activeBots.delete(id);
      storage.updateBotStatus(id, false);
    });
  }

  private log(id: number, message: string) {
    console.log(`[Bot ${id}] ${message}`);
    // In a real app we'd push to WS here
    storage.updateBotLastLog(id, message);
  }
}
