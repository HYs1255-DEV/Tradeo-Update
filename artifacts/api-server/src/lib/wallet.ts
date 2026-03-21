import { db } from "@workspace/db";
import { userProfilesTable, walletTransactionsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

export type WalletTxType =
  | "admin_credit"
  | "admin_debit"
  | "deposit_confirmed"
  | "access_payment_locked"
  | "access_payment_confirmed"
  | "access_payment_rejected"
  | "instance_allocation_locked"
  | "instance_allocation_released"
  | "bot_profit_credit"
  | "bot_loss_debit"
  | "withdrawal_requested"
  | "withdrawal_approved"
  | "withdrawal_rejected"
  | "withdrawal_cancelled"
  | "capital_returned"
  | "refund_credit";

type WalletDirection = "credit" | "debit" | "lock" | "unlock";

interface WalletOpArgs {
  userId: number;
  amount: number;
  type: WalletTxType;
  refType?: string;
  refId?: string;
  description: string;
  adminId?: number;
}

async function getProfile(userId: number) {
  const [profile] = await db
    .select()
    .from(userProfilesTable)
    .where(eq(userProfilesTable.userId, userId));
  return profile;
}

async function ensureProfile(userId: number) {
  let profile = await getProfile(userId);
  if (!profile) {
    await db.insert(userProfilesTable).values({ userId, balance: "0", lockedBalance: "0" });
    profile = await getProfile(userId);
  }
  return profile!;
}

function logTx(
  userId: number,
  type: WalletTxType,
  direction: WalletDirection,
  amount: number,
  beforeAvail: number,
  afterAvail: number,
  beforeLocked: number,
  afterLocked: number,
  args: Omit<WalletOpArgs, "userId" | "amount" | "type">
) {
  return db.insert(walletTransactionsTable).values({
    userId,
    type,
    direction,
    amount: String(amount),
    balanceBeforeAvailable: String(beforeAvail),
    balanceAfterAvailable: String(afterAvail),
    balanceBeforeLocked: String(beforeLocked),
    balanceAfterLocked: String(afterLocked),
    referenceType: args.refType ?? null,
    referenceId: args.refId ?? null,
    description: args.description,
    createdByAdminId: args.adminId ?? null,
  });
}

export async function getWallet(userId: number) {
  const profile = await ensureProfile(userId);
  const available = parseFloat(String(profile.balance));
  const locked = parseFloat(String(profile.lockedBalance));
  return { available, locked, total: available + locked };
}

export async function creditAvailable(args: WalletOpArgs) {
  const profile = await ensureProfile(args.userId);
  const before = parseFloat(String(profile.balance));
  const locked = parseFloat(String(profile.lockedBalance));
  const after = parseFloat((before + args.amount).toFixed(2));

  await db.update(userProfilesTable)
    .set({ balance: String(after), updatedAt: new Date() })
    .where(eq(userProfilesTable.userId, args.userId));

  await logTx(args.userId, args.type, "credit", args.amount, before, after, locked, locked, args);
  return { available: after, locked };
}

export async function debitAvailable(args: WalletOpArgs) {
  const profile = await ensureProfile(args.userId);
  const before = parseFloat(String(profile.balance));
  const locked = parseFloat(String(profile.lockedBalance));

  if (before < args.amount) {
    throw new Error(`Insufficient available balance. Available: $${before.toFixed(2)}, Required: $${args.amount.toFixed(2)}`);
  }

  const after = parseFloat((before - args.amount).toFixed(2));

  await db.update(userProfilesTable)
    .set({ balance: String(after), updatedAt: new Date() })
    .where(eq(userProfilesTable.userId, args.userId));

  await logTx(args.userId, args.type, "debit", args.amount, before, after, locked, locked, args);
  return { available: after, locked };
}

export async function lockFunds(args: WalletOpArgs) {
  const profile = await ensureProfile(args.userId);
  const availBefore = parseFloat(String(profile.balance));
  const lockedBefore = parseFloat(String(profile.lockedBalance));

  if (availBefore < args.amount) {
    throw new Error(`Insufficient available balance. Available: $${availBefore.toFixed(2)}, Required: $${args.amount.toFixed(2)}`);
  }

  const availAfter = parseFloat((availBefore - args.amount).toFixed(2));
  const lockedAfter = parseFloat((lockedBefore + args.amount).toFixed(2));

  await db.update(userProfilesTable)
    .set({ balance: String(availAfter), lockedBalance: String(lockedAfter), updatedAt: new Date() })
    .where(eq(userProfilesTable.userId, args.userId));

  await logTx(args.userId, args.type, "lock", args.amount, availBefore, availAfter, lockedBefore, lockedAfter, args);
  return { available: availAfter, locked: lockedAfter };
}

export async function unlockFunds(args: WalletOpArgs) {
  const profile = await ensureProfile(args.userId);
  const availBefore = parseFloat(String(profile.balance));
  const lockedBefore = parseFloat(String(profile.lockedBalance));

  const releaseAmt = Math.min(args.amount, lockedBefore);
  const availAfter = parseFloat((availBefore + releaseAmt).toFixed(2));
  const lockedAfter = parseFloat((lockedBefore - releaseAmt).toFixed(2));

  await db.update(userProfilesTable)
    .set({ balance: String(availAfter), lockedBalance: String(lockedAfter), updatedAt: new Date() })
    .where(eq(userProfilesTable.userId, args.userId));

  await logTx(args.userId, args.type, "unlock", releaseAmt, availBefore, availAfter, lockedBefore, lockedAfter, args);
  return { available: availAfter, locked: lockedAfter };
}

export async function consumeLocked(args: WalletOpArgs) {
  const profile = await ensureProfile(args.userId);
  const availBefore = parseFloat(String(profile.balance));
  const lockedBefore = parseFloat(String(profile.lockedBalance));

  const consumeAmt = Math.min(args.amount, lockedBefore);
  const lockedAfter = parseFloat((lockedBefore - consumeAmt).toFixed(2));

  await db.update(userProfilesTable)
    .set({ lockedBalance: String(lockedAfter), updatedAt: new Date() })
    .where(eq(userProfilesTable.userId, args.userId));

  await logTx(args.userId, args.type, "debit", consumeAmt, availBefore, availBefore, lockedBefore, lockedAfter, args);
  return { available: availBefore, locked: lockedAfter };
}
