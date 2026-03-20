import { Router } from "express";
import { db, paymentRequestsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

const paymentRequestsRouter = Router();

const PAYMENT_OPTIONS = [
  { method: "BTC", network: "Bitcoin (BTC)", address: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh" },
  { method: "ETH", network: "Ethereum (ERC-20)", address: "0x742d35Cc6634C0532925a3b8D4C9532925a3b84f" },
  { method: "LTC", network: "Litecoin (LTC)", address: "LcwEfbVSoWJ1VhXoFoPPKKpsDjh5YwRuPN" },
  { method: "USDT-ERC20", network: "USDT on Ethereum (ERC-20)", address: "0x742d35Cc6634C0532925a3b8D4C9532925a3b84f" },
  { method: "USDT-TRC20", network: "USDT on Tron (TRC-20)", address: "TN3W4H6rK2ce4vX9YnFQHwKx1qRK4rXbFk" },
];

function formatRow(r: typeof paymentRequestsTable.$inferSelect, user: any) {
  return {
    id: r.id,
    botRequestId: r.botRequestId ?? "",
    userId: String(r.userId),
    userName: user?.displayName ?? "Unknown",
    userEmail: user?.email ?? "",
    botName: r.botName,
    monthlyPrice: parseFloat(String(r.monthlyPrice)),
    status: r.status,
    generatedDate: r.createdAt.toISOString().split("T")[0],
    expiryDate: r.expiryDate ?? "",
    adminNote: r.adminNote ?? undefined,
    paymentOptions: PAYMENT_OPTIONS,
  };
}

paymentRequestsRouter.get("/", requireAuth, async (req, res) => {
  try {
    const user = (req as any).user;
    const rows = await db
      .select()
      .from(paymentRequestsTable)
      .where(eq(paymentRequestsTable.userId, user.id))
      .orderBy(desc(paymentRequestsTable.createdAt));
    res.json(rows.map(r => formatRow(r, user)));
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

export default paymentRequestsRouter;
