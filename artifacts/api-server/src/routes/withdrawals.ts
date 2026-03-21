import { Router } from "express";
import { db, withdrawalRequestsTable, usersTable, notificationsTable, userProfilesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";
import crypto from "crypto";

const withdrawalsRouter = Router();

const FEE_RATES: Record<string, number> = { BTC: 0.0003, ETH: 0.002, LTC: 0.001, USDT: 2 };
function calcFee(amount: number, method: string): number {
  if (method === "USDT") return 2;
  return parseFloat((amount * (FEE_RATES[method] ?? 0.001)).toFixed(4));
}
function generateWdId(): string {
  return `WD-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
}

function formatRow(w: typeof withdrawalRequestsTable.$inferSelect, user: any) {
  return {
    id: w.id,
    userId: String(w.userId),
    userName: user?.displayName ?? "Unknown",
    userEmail: user?.email ?? "",
    amount: parseFloat(String(w.amount)),
    networkFee: parseFloat(String(w.networkFee)),
    finalAmount: parseFloat(String(w.finalAmount)),
    method: w.method,
    wallet: w.wallet,
    date: w.createdAt.toISOString().split("T")[0],
    status: w.status,
    notes: w.notes ?? undefined,
    adminNote: w.adminNote ?? undefined,
    processedDate: w.processedDate ?? undefined,
    txHash: w.txHash ?? undefined,
    rejectionReason: w.rejectionReason ?? undefined,
  };
}

withdrawalsRouter.get("/", requireAuth, async (req, res) => {
  try {
    const user = (req as any).user;
    const rows = await db
      .select()
      .from(withdrawalRequestsTable)
      .where(eq(withdrawalRequestsTable.userId, user.id))
      .orderBy(desc(withdrawalRequestsTable.createdAt));
    res.json(rows.map(r => formatRow(r, user)));
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

withdrawalsRouter.post("/", requireAuth, async (req, res) => {
  try {
    const user = (req as any).user;
    const { amount, method, wallet, notes } = req.body;
    if (!amount || !method || !wallet) return res.status(400).json({ error: "Missing required fields" });

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) return res.status(400).json({ error: "Invalid amount" });

    // Server-side balance validation
    const profiles = await db.select().from(userProfilesTable).where(eq(userProfilesTable.userId, user.id));
    const profile = profiles[0];
    const balance = profile ? parseFloat(String(profile.balance)) : 0;

    if (parsedAmount > balance) {
      return res.status(400).json({
        error: `Insufficient balance. You have $${balance.toLocaleString("en-US", { minimumFractionDigits: 2 })} available.`,
      });
    }

    const fee = calcFee(parsedAmount, method);
    const finalAmount = parseFloat((parsedAmount - fee).toFixed(4));
    const id = generateWdId();

    await db.insert(withdrawalRequestsTable).values({
      id,
      userId: user.id,
      amount: String(parsedAmount),
      networkFee: String(fee),
      finalAmount: String(finalAmount),
      method,
      wallet,
      notes: notes ?? null,
      status: "Submitted",
    });

    await db.insert(notificationsTable).values({
      userId: user.id,
      message: `Withdrawal ${id} of $${parsedAmount.toLocaleString("en-US", { minimumFractionDigits: 2 })} in ${method} submitted. Processing may take 24–48h.`,
      type: "info",
      read: false,
    });

    const inserted = await db.select().from(withdrawalRequestsTable).where(eq(withdrawalRequestsTable.id, id));
    res.json(formatRow(inserted[0], user));
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

export default withdrawalsRouter;
