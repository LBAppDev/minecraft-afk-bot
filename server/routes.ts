import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { BotManager } from "./bot-manager";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const botManager = new BotManager();

  app.get(api.bots.list.path, async (req, res) => {
    const bots = await storage.getBots();
    res.json(bots);
  });

  app.get(api.bots.get.path, async (req, res) => {
    const bot = await storage.getBot(Number(req.params.id));
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    res.json(bot);
  });

  app.post(api.bots.create.path, async (req, res) => {
    try {
      const input = api.bots.create.input.parse(req.body);
      const bot = await storage.createBot(input);
      res.status(201).json(bot);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.bots.delete.path, async (req, res) => {
    const id = Number(req.params.id);
    const bot = await storage.getBot(id);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    
    // Stop bot if running
    botManager.stopBot(id);
    
    await storage.deleteBot(id);
    res.status(204).send();
  });

  app.post(api.bots.start.path, async (req, res) => {
    const id = Number(req.params.id);
    const bot = await storage.getBot(id);
    
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }

    if (botManager.isBotRunning(id)) {
      return res.status(409).json({ message: 'Bot is already running' });
    }

    try {
      botManager.startBot(bot);
      res.json({ message: 'Bot started' });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post(api.bots.stop.path, async (req, res) => {
    const id = Number(req.params.id);
    const bot = await storage.getBot(id);

    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }

    botManager.stopBot(id);
    res.json({ message: 'Bot stopped' });
  });

  // Seed data
  const existingBots = await storage.getBots();
  if (existingBots.length === 0) {
    await storage.createBot({
      host: 'localhost',
      port: 25565,
      username: 'AFK_Bot_1',
      version: '1.20.1',
    });
  }

  return httpServer;
}
