import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./models";
import { seedDatabase } from "./seed";
import { handleDemo } from "./routes/demo";
import { getMessages, sendMessage, updateMessageStatus } from "./routes/messages";
import { getChats, updateChat, createChat } from "./routes/chats";
import { handleWebhook, verifyWebhook, processWebhookFile } from "./routes/webhook";

// Initialize database connection and seed data
connectDB().then(() => {
  seedDatabase().catch(console.error);
}).catch(console.error);

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json({ limit: '10mb' })); // Increased limit for webhook payloads
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // WhatsApp API routes
  // Messages
  app.get("/api/messages", getMessages);
  app.post("/api/messages", sendMessage);
  app.put("/api/messages/:id/status", updateMessageStatus);

  // Chats
  app.get("/api/chats", getChats);
  app.put("/api/chats/:wa_id", updateChat);
  app.post("/api/chats", createChat);

  // Webhook
  app.get("/api/webhook", verifyWebhook);
  app.post("/api/webhook", handleWebhook);
  app.post("/api/webhook/process-file", processWebhookFile);

  return app;
}
