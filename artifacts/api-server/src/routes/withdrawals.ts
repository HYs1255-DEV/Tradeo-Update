import { Router } from "express";
import { db, withdrawalRequestsTable, notificationsTable, activityLogTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";
import { lockFunds, getWallet } from "../lib/wallet";
import crypto from "crypto";

const withdrawalsRouter = Router();

const FEE_RATES: Record<string, number> = { BTC: 0.0003, ETH: 0.002, LTC: 0.001, USDT: 2, SOL: 0.001, BNB: 0.001, USDC: 2 };
function calcFee(amount: number, method: string): number {
  if (method === "USDT" || method === "USDC") return FEE_RATES[method] ?? 2;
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

    const currentWallet = await getWallet(user.id);

    if (parsedAmount > currentWallet.available) {
      return res.status(400).json({
        error: `Insufficient available balance. You have $${currentWallet.available.toFixed(2)} available (locked funds cannot be withdrawn).`,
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

    await lockFunds({
      userId: user.id,
      amount: parsedAmount,
      type: "withdrawal_requested",
      refType: "withdrawal_request",
      refId: id,
      description: `Withdrawal request ${id} — $${parsedAmount.toFixed(2)} ${method} pending review`,
    });

    await db.insert(notificationsTable).values({
      userId: user.id,
      message: `Withdrawal ${id} of $${parsedAmount.toFixed(2)} in ${method} submitted. Funds locked pending review.`,
      type: "info",
      read: false,
    });

    const [inserted] = await db.select().from(withdrawalRequestsTable).where(eq(withdrawalRequestsTable.id, id));
    res.json(formatRow(inserted, user));
  } catch (err: any) {
    if (err.message?.includes("Insufficient")) return res.status(400).json({ error: err.message });
    res.status(500).json({ error: "Server error" });
  }
});

export default withdrawalsRouter;
