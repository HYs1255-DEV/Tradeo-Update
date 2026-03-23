import { Router } from "express";
import { db, paymentRequestsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

const paymentRequestsRouter = Router();

const PAYMENT_OPTIONS = [
  { method: "BTC", network: "Bitcoin (BTC)", address: "bc1qp75d7c0dnzxd3a9l2qlatd09gjkmhlkqnc7487", logo: "/crypto-btc.png" },
  { method: "ETH", network: "Ethereum (ERC-20)", address: "0x1b809863341A1517526B89530f5bD5f7178A71F3", logo: "/crypto-eth.png" },
  { method: "USDT", network: "USDT (ERC-20)", address: "0x1b809863341A1517526B89530f5bD5f7178A71F3", logo: "/crypto-usdt.png" },
  { method: "USDC", network: "USDC (ERC-20)", address: "0x1b809863341A1517526B89530f5bD5f7178A71F3", logo: "/crypto-usdc.png" },
  { method: "LTC", network: "Litecoin (LTC)", address: "ltc1qgnshrg5m59us9ds3d0sgc7szgc82n8yu29vu76", logo: "/crypto-ltc.png" },
  { method: "SOL", network: "Solana (SOL)", address: "8kp8pV3BxnbajBTPcKB37bgMsKu5Y9gLE6zkB1bPo1bm", logo: "/crypto-sol.png" },
  { method: "BNB", network: "BNB (BEP-20)", address: "0xF2172efC4e8F7bBD214fe4b0932004bc43d639cF", logo: "/crypto-bnb.png" },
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
