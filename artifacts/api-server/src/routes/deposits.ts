import { Router } from "express";
import { db, depositRequestsTable, notificationsTable, usersTable } from "@workspace/db";
import { eq, desc, and } from "drizzle-orm";
import { requireAuth, requireAdmin } from "../middleware/auth";
import { creditAvailable } from "../lib/wallet";

const depositsRouter = Router();

const PAYMENT_ADDRESSES: Record<string, { network: string; address: string; logo: string }> = {
  BTC: { network: "Bitcoin (BTC)", address: "bc1qp75d7c0dnzxd3a9l2qlatd09gjkmhlkqnc7487", logo: "/crypto-btc.png" },
  ETH: { network: "Ethereum (ERC-20)", address: "0x1b809863341A1517526B89530f5bD5f7178A71F3", logo: "/crypto-eth.png" },
  USDT: { network: "USDT (ERC-20)", address: "0x1b809863341A1517526B89530f5bD5f7178A71F3", logo: "/crypto-usdt.png" },
  USDC: { network: "USDC (ERC-20)", address: "0x1b809863341A1517526B89530f5bD5f7178A71F3", logo: "/crypto-usdc.png" },
  LTC: { network: "Litecoin (LTC)", address: "ltc1qgnshrg5m59us9ds3d0sgc7szgc82n8yu29vu76", logo: "/crypto-ltc.png" },
  SOL: { network: "Solana (SOL)", address: "8kp8pV3BxnbajBTPcKB37bgMsKu5Y9gLE6zkB1bPo1bm", logo: "/crypto-sol.png" },
  BNB: { network: "BNB (BEP-20)", address: "0xF2172efC4e8F7bBD214fe4b0932004bc43d639cF", logo: "/crypto-bnb.png" },
};

depositsRouter.get("/", requireAuth, async (req, res) => {
  try {
    const user = (req as any).user;
    const rows = await db.select().from(depositRequestsTable)
      .where(eq(depositRequestsTable.userId, user.id))
      .orderBy(desc(depositRequestsTable.createdAt));
    res.json({
      deposits: rows.map(r => ({
        id: String(r.id),
        amount: parseFloat(String(r.amount)),
        method: r.method,
        txHash: r.txHash ?? "",
        status: r.status,
        adminNote: r.adminNote ?? "",
        date: r.createdAt.toISOString().split("T")[0],
        processedAt: r.processedAt?.toISOString().split("T")[0] ?? "",
      })),
      paymentAddresses: Object.entries(PAYMENT_ADDRESSES).map(([method, info]) => ({
        method, ...info,
      })),
    });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

depositsRouter.post("/", requireAuth, async (req, res) => {
  try {
    const user = (req as any).user;
    const { amount, method, txHash } = req.body;
    const parsedAmount = parseFloat(amount);

    if (!parsedAmount || parsedAmount < 50) {
      return res.status(400).json({ error: "Minimum deposit is $50" });
    }
    if (!method || !PAYMENT_ADDRESSES[method]) {
      return res.status(400).json({ error: "Invalid payment method" });
    }

    const [row] = await db.insert(depositRequestsTable).values({
      userId: user.id,
      amount: String(parsedAmount),
      method,
      txHash: txHash || null,
      status: "Pending",
    }).returning();

    await db.insert(notificationsTable).values({
      userId: user.id,
      message: `Deposit request #${row.id} for $${parsedAmount.toLocaleString("en-US", { minimumFractionDigits: 2 })} via ${method} submitted. Pending admin review.`,
      type: "info",
      read: false,
    });

    res.json({ success: true, id: String(row.id) });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

depositsRouter.get("/admin", requireAdmin, async (req, res) => {
  try {
    const rows = await db.select({
      deposit: depositRequestsTable,
      user: { displayName: usersTable.displayName, email: usersTable.email },
    }).from(depositRequestsTable)
      .leftJoin(usersTable, eq(depositRequestsTable.userId, usersTable.id))
      .orderBy(desc(depositRequestsTable.createdAt));

    res.json(rows.map(r => ({
      id: String(r.deposit.id),
      userId: String(r.deposit.userId),
      userName: r.user?.displayName ?? "Unknown",
      userEmail: r.user?.email ?? "",
      amount: parseFloat(String(r.deposit.amount)),
      method: r.deposit.method,
      txHash: r.deposit.txHash ?? "",
      status: r.deposit.status,
      adminNote: r.deposit.adminNote ?? "",
      date: r.deposit.createdAt.toISOString().split("T")[0],
      processedAt: r.deposit.processedAt?.toISOString().split("T")[0] ?? "",
    })));
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

depositsRouter.patch("/admin/:id", requireAdmin, async (req, res) => {
  try {
    const depositId = parseInt(req.params.id);
    const { status, adminNote } = req.body;

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({ error: "Status must be Approved or Rejected" });
    }

    const updated = await db.update(depositRequestsTable).set({
      status,
      adminNote: adminNote || null,
      processedAt: new Date(),
    }).where(and(eq(depositRequestsTable.id, depositId), eq(depositRequestsTable.status, "Pending")))
      .returning();

    if (!updated[0]) {
      return res.status(400).json({ error: "Deposit not found or already processed" });
    }

    const deposit = updated[0];

    if (status === "Approved") {
      const amount = parseFloat(String(deposit.amount));
      await creditAvailable({
        userId: deposit.userId,
        amount,
        type: "deposit_confirmed",
        refType: "deposit_request",
        refId: String(deposit.id),
        description: `Deposit #${deposit.id} approved — $${amount.toLocaleString("en-US", { minimumFractionDigits: 2 })} credited via ${deposit.method}`,
      });

      await db.insert(notificationsTable).values({
        userId: deposit.userId,
        message: `Your deposit of $${amount.toLocaleString("en-US", { minimumFractionDigits: 2 })} via ${deposit.method} has been approved and credited to your balance.`,
        type: "success",
        read: false,
      });
    } else {
      await db.insert(notificationsTable).values({
        userId: deposit.userId,
        message: `Your deposit request #${deposit.id} has been rejected.${adminNote ? ` Reason: ${adminNote}` : ""}`,
        type: "warning",
        read: false,
      });
    }

    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

export default depositsRouter;
