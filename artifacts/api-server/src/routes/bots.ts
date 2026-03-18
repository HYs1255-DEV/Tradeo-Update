import { Router } from "express";
import { db, botsTable } from "@workspace/db";

const botsRouter = Router();

botsRouter.get("/bots", async (_req, res) => {
  try {
    const bots = await db.select().from(botsTable);
    res.json(bots);
  } catch (err) {
    console.error("Failed to fetch bots:", err);
    res.status(500).json({ error: "Failed to fetch bots" });
  }
});

export default botsRouter;
