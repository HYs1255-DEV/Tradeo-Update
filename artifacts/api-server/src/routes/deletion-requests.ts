import { Router } from "express";
import { db, deletionRequestsTable, notificationsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

const deletionRequestsRouter = Router();

function formatRow(r: typeof deletionRequestsTable.$inferSelect, user: any) {
  return {
    id: String(r.id),
    userId: String(r.userId),
    userName: user?.displayName ?? "Unknown",
    userEmail: user?.email ?? "",
    requestDate: r.createdAt.toISOString().split("T")[0],
    status: r.status,
    reason: r.reason ?? undefined,
    adminNote: r.adminNote ?? undefined,
  };
}

deletionRequestsRouter.get("/", requireAuth, async (req, res) => {
  try {
    const user = (req as any).user;
    const rows = await db
      .select()
      .from(deletionRequestsTable)
      .where(eq(deletionRequestsTable.userId, user.id))
      .orderBy(desc(deletionRequestsTable.createdAt));
    res.json(rows.map(r => formatRow(r, user)));
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

deletionRequestsRouter.post("/", requireAuth, async (req, res) => {
  try {
    const user = (req as any).user;
    const { reason } = req.body;

    // Check for existing pending request
    const existing = await db.select().from(deletionRequestsTable).where(eq(deletionRequestsTable.userId, user.id));
    const pending = existing.find(r => r.status === "Pending");
    if (pending) return res.status(409).json({ error: "A pending deletion request already exists." });

    const result = await db.insert(deletionRequestsTable).values({
      userId: user.id,
      reason: reason ?? null,
      status: "Pending",
    }).returning();

    res.json(formatRow(result[0], user));
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

export default deletionRequestsRouter;
