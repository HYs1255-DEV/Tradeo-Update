import { Request, Response, NextFunction } from "express";
import { db, usersTable, sessionsTable } from "@workspace/db";
import { eq, and, gt } from "drizzle-orm";

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const token = (req as any).cookies?.tradeo_session;
    if (!token) return res.status(401).json({ error: "Unauthorized" });
    const now = new Date();
    const sessions = await db
      .select()
      .from(sessionsTable)
      .where(and(eq(sessionsTable.sessionToken, token), gt(sessionsTable.expiresAt, now)));
    const session = sessions[0];
    if (!session) return res.status(401).json({ error: "Unauthorized" });
    const users = await db.select().from(usersTable).where(eq(usersTable.id, session.userId));
    const user = users[0];
    if (!user) return res.status(401).json({ error: "Unauthorized" });
    (req as any).user = user;
    next();
  } catch {
    res.status(500).json({ error: "Server error" });
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    if ((req as any).user?.role !== "admin") {
      return res.status(403).json({ error: "Forbidden" });
    }
    next();
  });
}
