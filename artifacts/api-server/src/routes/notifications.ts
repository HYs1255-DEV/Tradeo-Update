import { Router } from "express";
import { db, notificationsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

const notificationsRouter = Router();

notificationsRouter.get("/", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const rows = await db
      .select()
      .from(notificationsTable)
      .where(eq(notificationsTable.userId, userId))
      .orderBy(desc(notificationsTable.createdAt));
    res.json(rows.map(n => ({
      id: String(n.id),
      message: n.message,
      date: n.createdAt.toISOString().split("T")[0],
      type: n.type,
      read: n.read,
    })));
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

notificationsRouter.patch("/read-all", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    await db.update(notificationsTable).set({ read: true }).where(eq(notificationsTable.userId, userId));
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

notificationsRouter.patch("/:id/read", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const id = parseInt(req.params.id);
    await db.update(notificationsTable).set({ read: true })
      .where(eq(notificationsTable.id, id));
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

export default notificationsRouter;
