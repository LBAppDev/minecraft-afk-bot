import { createBot, type Bot as MineflayerBot } from "mineflayer";
import { storage } from "./storage";
import type { Bot } from "@shared/schema";

export class BotManager {
  private activeBots: Map<number, MineflayerBot> = new Map();
  private afkIntervals: Map<number, NodeJS.Timeout> = new Map();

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
      
      // Clear AFK interval
      const interval = this.afkIntervals.get(id);
      if (interval) {
        clearInterval(interval);
        this.afkIntervals.delete(id);
      }
      
      bot.quit();
      this.activeBots.delete(id);
      storage.updateBotStatus(id, false);
    }
  }

  private setupBotEvents(bot: MineflayerBot, id: number) {
    bot.on('spawn', () => {
      this.log(id, 'Bot spawned and is ready');
      
      // Start AFK behavior: jump, move, rotate head, and attack every 10 seconds
      const afkInterval = setInterval(() => {
        try {
          this.performAfkActions(bot, id);
        } catch (err: any) {
          this.log(id, `[AFK Error] ${err.message}`);
        }
      }, 10000);
      
      this.afkIntervals.set(id, afkInterval);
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
      
      // Clear AFK interval
      const interval = this.afkIntervals.get(id);
      if (interval) {
        clearInterval(interval);
        this.afkIntervals.delete(id);
      }
      
      this.activeBots.delete(id);
      storage.updateBotStatus(id, false);
    });

    bot.on('end', () => {
      this.log(id, 'Bot disconnected');
      
      // Clear AFK interval
      const interval = this.afkIntervals.get(id);
      if (interval) {
        clearInterval(interval);
        this.afkIntervals.delete(id);
      }
      
      this.activeBots.delete(id);
      storage.updateBotStatus(id, false);
    });
  }

  private performAfkActions(bot: MineflayerBot, id: number) {
    // Jump
    bot.setControlState('jump', true);
    setTimeout(() => {
      bot.setControlState('jump', false);
    }, 100);

    // Move forward 1 block
    bot.setControlState('forward', true);
    setTimeout(() => {
      bot.setControlState('forward', false);
    }, 400);

    // Move backward 1 block
    setTimeout(() => {
      bot.setControlState('back', true);
      setTimeout(() => {
        bot.setControlState('back', false);
      }, 400);
    }, 500);

    // Rotate head randomly
    setTimeout(() => {
      const yaw = Math.random() * Math.PI * 2;
      const pitch = (Math.random() - 0.5) * Math.PI / 2;
      bot.look(yaw, pitch, false);
    }, 1000);

    // Attack with main hand
    setTimeout(() => {
      if (bot.entity && bot.entity.isValid) {
        bot.attack(bot.entity);
      } else {
        // Try to punch if no entity nearby
        bot.swingArm();
      }
    }, 1500);
  }

  private log(id: number, message: string) {
    console.log(`[Bot ${id}] ${message}`);
    // In a real app we'd push to WS here
    storage.updateBotLastLog(id, message);
  }
}
