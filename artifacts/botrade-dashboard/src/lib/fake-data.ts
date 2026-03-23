import { z } from "zod";

export const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export const CashOutSchema = z.object({
  amount: z.coerce.number().min(50, "Minimum withdrawal is $50"),
  method: z.enum(["BTC", "ETH", "LTC", "USDT", "SOL", "BNB", "USDC"]),
  wallet: z.string().min(10, "A valid wallet address is required"),
  notes: z.string().optional(),
});
export type CashOutRequest = z.infer<typeof CashOutSchema>;

export type WithdrawalStatus =
  | "Draft"
  | "Submitted"
  | "Under Review"
  | "Approved"
  | "Sent"
  | "Rejected"
  | "Cancelled";

export type WithdrawalRecord = {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  amount: number;
  networkFee: number;
  finalAmount: number;
  method: "BTC" | "ETH" | "LTC" | "USDT" | "SOL" | "BNB" | "USDC";
  wallet: string;
  date: string;
  status: WithdrawalStatus;
  notes?: string;
  adminNote?: string;
  processedDate?: string;
  txHash?: string;
  rejectionReason?: string;
};

export type BotAccessRequest = {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  botName: string;
  requestDate: string;
  status: "Pending" | "Approved" | "Rejected";
  requestType?: "access" | "instance";
  capitalAmount?: number;
  adminNote?: string;
  assignedDate?: string;
};

export type PaymentOption = {
  method: "BTC" | "ETH" | "LTC" | "USDT" | "USDC" | "SOL" | "BNB";
  network: string;
  address: string;
  logo?: string;
};

export type PaymentRequest = {
  id: string;
  botRequestId: string;
  userId: string;
  userName: string;
  userEmail: string;
  botName: string;
  monthlyPrice: number;
  status: "AwaitingPayment" | "PaymentReceived" | "Cancelled";
  generatedDate: string;
  expiryDate: string;
  adminNote?: string;
  paymentOptions: PaymentOption[];
};

export const TRADEO_PAYMENT_ADDRESSES: PaymentOption[] = [
  { method: "BTC", network: "Bitcoin (BTC)", address: "bc1qp75d7c0dnzxd3a9l2qlatd09gjkmhlkqnc7487", logo: "/crypto-btc.png" },
  { method: "ETH", network: "Ethereum (ERC-20)", address: "0x1b809863341A1517526B89530f5bD5f7178A71F3", logo: "/crypto-eth.png" },
  { method: "USDT", network: "USDT (ERC-20)", address: "0x1b809863341A1517526B89530f5bD5f7178A71F3", logo: "/crypto-usdt.png" },
  { method: "USDC", network: "USDC (ERC-20)", address: "0x1b809863341A1517526B89530f5bD5f7178A71F3", logo: "/crypto-usdc.png" },
  { method: "LTC", network: "Litecoin (LTC)", address: "ltc1qgnshrg5m59us9ds3d0sgc7szgc82n8yu29vu76", logo: "/crypto-ltc.png" },
  { method: "SOL", network: "Solana (SOL)", address: "8kp8pV3BxnbajBTPcKB37bgMsKu5Y9gLE6zkB1bPo1bm", logo: "/crypto-sol.png" },
  { method: "BNB", network: "BNB (BEP-20)", address: "0xF2172efC4e8F7bBD214fe4b0932004bc43d639cF", logo: "/crypto-bnb.png" },
];

export type DeletionRequest = {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  requestDate: string;
  status: "Pending" | "Approved" | "Rejected";
  reason?: string;
  adminNote?: string;
};

export type Notification = {
  id: string;
  message: string;
  date: string;
  type: "success" | "info" | "warning" | "error";
  read: boolean;
};

export type AdminNotification = {
  id: string;
  title: string;
  message: string;
  date: string;
  type: "info" | "success" | "warning" | "error";
  recipientScope: "all" | string;
  recipientName?: string;
};

export type ActivityLogEntry = {
  id: string;
  actionType: string;
  targetUser: string;
  targetUserId: string;
  date: string;
  result: string;
  adminEmail: string;
  details?: string;
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  status: "Active" | "Inactive" | "Suspended" | "VIP";
  accessLevel: "Standard" | "VIP" | "Admin";
  activeBots: number;
  joinDate: string;
  balance: string;
};

export type UserBot = {
  id: string;
  name: string;
  pair: string;
  status: "Active" | "Paused" | "Pending Access";
  assignedDate: string;
  profit: number;
  winRate: number;
  riskLevel: "Low" | "Medium" | "High";
  strategy: string;
  chartData: { day: string; value: number }[];
};

export type AvailableBot = {
  id: string;
  name: string;
  pair: string;
  strategy: string;
  riskLevel: "Low" | "Medium" | "High";
  monthlyPrice: number;
  winRate: number;
  avgMonthlyReturn: string;
  minDeposit: number;
  description: string;
  category: string;
};

export const AVAILABLE_BOTS: AvailableBot[] = [
  {
    id: "ab-5",
    name: "TitanFlow",
    pair: "BTC/USDT",
    strategy: "Multi-timeframe trend following",
    riskLevel: "Medium",
    monthlyPrice: 149,
    winRate: 72,
    avgMonthlyReturn: "+8.2%",
    minDeposit: 2500,
    description: "Institutional-grade BTC trend engine combining 4H, 1D, and weekly signals. Rides major moves with adaptive trailing stops and volatility filters.",
    category: "Trend",
  },
  {
    id: "ab-6",
    name: "NovaGrid X",
    pair: "ETH/USDT",
    strategy: "Adaptive smart grid",
    riskLevel: "Low",
    monthlyPrice: 89,
    winRate: 65,
    avgMonthlyReturn: "+5.1%",
    minDeposit: 1000,
    description: "Next-gen ETH grid bot with dynamic spacing that adapts to volatility. Widens grids in choppy markets, tightens in trends for maximum capture.",
    category: "Grid",
  },
  {
    id: "ab-4",
    name: "VoltaEdge",
    pair: "SOL/USDT",
    strategy: "Momentum breakout",
    riskLevel: "Medium",
    monthlyPrice: 119,
    winRate: 68,
    avgMonthlyReturn: "+7.5%",
    minDeposit: 1500,
    description: "Lightning-fast SOL momentum hunter. Detects explosive volume surges and breakout patterns, riding short-term directional waves with precision entries.",
    category: "Momentum",
  },
  {
    id: "ab-7",
    name: "Apex Sniper",
    pair: "BTC/USDT",
    strategy: "Precision scalping",
    riskLevel: "High",
    monthlyPrice: 199,
    winRate: 74,
    avgMonthlyReturn: "+11.8%",
    minDeposit: 3000,
    description: "Elite BTC precision scalper using order flow analysis and micro-structure signals. Targets tight 0.1-0.3% moves with surgical accuracy.",
    category: "Scalping",
  },
  {
    id: "ab-8",
    name: "Orbit Reversal",
    pair: "BNB/USDT",
    strategy: "Mean reversion",
    riskLevel: "Medium",
    monthlyPrice: 99,
    winRate: 66,
    avgMonthlyReturn: "+6.2%",
    minDeposit: 1200,
    description: "Statistical BNB mean-reversion engine. Identifies overextended moves using Bollinger deviation and RSI extremes, fading pumps and dumps for consistent returns.",
    category: "Reversion",
  },
  {
    id: "ab-9",
    name: "BlackWave VIP",
    pair: "ETH/USDT",
    strategy: "Chaos/AI event trading",
    riskLevel: "High",
    monthlyPrice: 299,
    winRate: 77,
    avgMonthlyReturn: "+15.6%",
    minDeposit: 5000,
    description: "VIP-exclusive AI-powered ETH chaos engine. Thrives during flash crashes, whale dumps, and black swan events. Proprietary neural-net regime detection.",
    category: "AI/ML",
  },
];

export const MOCK_USER_STATS = {
  balance: 24850.00,
  activeBots: 3,
  totalProfit: 3241.50,
  winRate: 68,
};

export const MOCK_BOTS = [
  { id: "bot-5", name: "TitanFlow", pair: "BTC/USDT", status: "Active", profit: 1204.20, profitPercent: 8.2, tradesToday: 47, winRate: 72, chartData: [{ day: "M", value: 400 },{ day: "T", value: 300 },{ day: "W", value: 550 },{ day: "T", value: 450 },{ day: "F", value: 700 },{ day: "S", value: 650 },{ day: "S", value: 800 }] },
  { id: "bot-6", name: "NovaGrid X", pair: "ETH/USDT", status: "Active", profit: 892.10, profitPercent: 5.1, tradesToday: 31, winRate: 65, chartData: [{ day: "M", value: 200 },{ day: "T", value: 250 },{ day: "W", value: 200 },{ day: "T", value: 350 },{ day: "F", value: 300 },{ day: "S", value: 450 },{ day: "S", value: 500 }] },
  { id: "bot-4", name: "VoltaEdge", pair: "SOL/USDT", status: "Active", profit: 1145.20, profitPercent: 7.5, tradesToday: 38, winRate: 68, chartData: [{ day: "M", value: 600 },{ day: "T", value: 650 },{ day: "W", value: 600 },{ day: "T", value: 720 },{ day: "F", value: 810 },{ day: "S", value: 750 },{ day: "S", value: 900 }] },
];

export const MOCK_TRANSACTIONS = [
  { id: "tx-1", date: "2024-03-15 14:32", bot: "TitanFlow", pair: "BTC/USDT", type: "Buy", amount: "$1,200.00", pnl: "+$42.50" },
  { id: "tx-2", date: "2024-03-15 12:15", bot: "TitanFlow", pair: "BTC/USDT", type: "Sell", amount: "$850.00", pnl: "-$12.20" },
  { id: "tx-3", date: "2024-03-15 09:41", bot: "NovaGrid X", pair: "ETH/USDT", type: "Buy", amount: "$2,400.00", pnl: "+$105.00" },
  { id: "tx-4", date: "2024-03-14 18:20", bot: "Orbit Reversal", pair: "BNB/USDT", type: "Sell", amount: "$500.00", pnl: "+$8.40" },
  { id: "tx-5", date: "2024-03-14 15:05", bot: "Apex Sniper", pair: "BTC/USDT", type: "Buy", amount: "$1,500.00", pnl: "+$65.80" },
  { id: "tx-6", date: "2024-03-14 10:10", bot: "VoltaEdge", pair: "SOL/USDT", type: "Sell", amount: "$1,100.00", pnl: "-$5.50" },
];

export const MOCK_ADMIN_USERS: AdminUser[] = [
  { id: "u-1", name: "Alex Morgan", email: "alex@tradeo.io", status: "Active", accessLevel: "Standard", activeBots: 3, joinDate: "2023-09-01", balance: "$24,850.00" },
  { id: "u-2", name: "Sarah Chen", email: "sarah.c@tradeo.io", status: "Active", accessLevel: "Standard", activeBots: 1, joinDate: "2023-09-12", balance: "$12,400.00" },
  { id: "u-3", name: "Marcus Johnson", email: "mjohnson@tradeo.io", status: "VIP", accessLevel: "VIP", activeBots: 7, joinDate: "2023-08-20", balance: "$85,210.00" },
  { id: "u-4", name: "Elena Rostova", email: "elena.r@tradeo.io", status: "Inactive", accessLevel: "Standard", activeBots: 0, joinDate: "2023-10-05", balance: "$3,150.00" },
  { id: "u-5", name: "David Kim", email: "dkim99@tradeo.io", status: "Active", accessLevel: "Standard", activeBots: 4, joinDate: "2023-09-18", balance: "$41,000.00" },
  { id: "u-6", name: "Priya Nair", email: "priya.n@tradeo.io", status: "VIP", accessLevel: "VIP", activeBots: 5, joinDate: "2023-08-30", balance: "$67,800.00" },
  { id: "u-7", name: "Lucas Ferreira", email: "lucas.f@tradeo.io", status: "Suspended", accessLevel: "Standard", activeBots: 0, joinDate: "2023-11-01", balance: "$890.00" },
  { id: "u-8", name: "Aisha Okafor", email: "aisha.o@tradeo.io", status: "Active", accessLevel: "Standard", activeBots: 2, joinDate: "2023-10-20", balance: "$9,550.00" },
];
export const MOCK_USERS = MOCK_ADMIN_USERS;

export const MOCK_USER_BOTS: UserBot[] = [
  { id: "ub-5", name: "TitanFlow", pair: "BTC/USDT", status: "Active", assignedDate: "2023-09-10", profit: 1204.20, winRate: 72, riskLevel: "Medium", strategy: "Multi-timeframe trend following on BTC/USDT. Combines 4H, 1D, and weekly signals with adaptive trailing stops.", chartData: [{ day: "Mon", value: 400 },{ day: "Tue", value: 300 },{ day: "Wed", value: 550 },{ day: "Thu", value: 450 },{ day: "Fri", value: 700 },{ day: "Sat", value: 650 },{ day: "Sun", value: 800 }] },
  { id: "ub-6", name: "NovaGrid X", pair: "ETH/USDT", status: "Active", assignedDate: "2023-09-22", profit: 892.10, winRate: 65, riskLevel: "Low", strategy: "Adaptive smart grid on ETH/USDT. Dynamic spacing adjusts to volatility for maximum range capture.", chartData: [{ day: "Mon", value: 200 },{ day: "Tue", value: 250 },{ day: "Wed", value: 200 },{ day: "Thu", value: 350 },{ day: "Fri", value: 300 },{ day: "Sat", value: 450 },{ day: "Sun", value: 500 }] },
  { id: "ub-4", name: "VoltaEdge", pair: "SOL/USDT", status: "Active", assignedDate: "2023-10-01", profit: 1145.20, winRate: 68, riskLevel: "Medium", strategy: "Momentum breakout on SOL/USDT. Detects volume surges and rides short-term directional waves.", chartData: [{ day: "Mon", value: 600 },{ day: "Tue", value: 650 },{ day: "Wed", value: 600 },{ day: "Thu", value: 720 },{ day: "Fri", value: 810 },{ day: "Sat", value: 750 },{ day: "Sun", value: 900 }] },
  { id: "ub-7", name: "Apex Sniper", pair: "BTC/USDT", status: "Pending Access", assignedDate: "2024-03-10", profit: 0, winRate: 0, riskLevel: "High", strategy: "Precision scalping on BTC/USDT. Uses order flow analysis for surgical 0.1-0.3% entries.", chartData: [] },
];

const FEE_RATES: Record<string, number> = { BTC: 0.0003, ETH: 0.002, LTC: 0.001, USDT: 2, SOL: 0.001, BNB: 0.001, USDC: 2 };
function calcFee(amount: number, method: string): number {
  const rate = FEE_RATES[method] ?? 0.001;
  if (method === "USDT" || method === "USDC") return rate;
  return parseFloat((amount * rate).toFixed(2));
}

export let MOCK_ALL_WITHDRAWALS: WithdrawalRecord[] = [
  {
    id: "WD-0041", userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io",
    amount: 1200, networkFee: 0.36, finalAmount: 1199.64,
    method: "BTC", wallet: "bc1qp75d7c0dnzxd3a9l2qlatd09gjkmhlkqnc7487",
    date: "2024-03-15", notes: "Monthly withdrawal", status: "Submitted",
  },
  {
    id: "WD-0038", userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io",
    amount: 800, networkFee: 1.6, finalAmount: 798.40,
    method: "ETH", wallet: "0x1b809863341A1517526B89530f5bD5f7178A71F3",
    date: "2024-02-28", status: "Sent",
    adminNote: "Verified wallet address. Transfer completed.",
    processedDate: "2024-03-01",
    txHash: "0xa1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456",
  },
  {
    id: "WD-0031", userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io",
    amount: 2500, networkFee: 0.75, finalAmount: 2499.25,
    method: "BTC", wallet: "bc1qm34lsc65921cムン2493p83kkfjhx0wlh",
    date: "2024-01-20", notes: "Urgent", status: "Sent",
    adminNote: "Fast-tracked per VIP protocol.",
    processedDate: "2024-01-21",
    txHash: "3d6e4f8a2b1c5d7e9f0a2b4c6d8e0f2a4b6c8d0e2f4a6b8c0d2e4f6a8b0c2d4",
  },
  {
    id: "WD-0022", userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io",
    amount: 15000, networkFee: 4.5, finalAmount: 14995.5,
    method: "ETH", wallet: "0x3a2D4c3F8E1A9b7C6d5E4f2A1b0C9D8E7F6A5B4",
    date: "2023-12-18", notes: "Year-end withdrawal", status: "Rejected",
    adminNote: "Exceeds daily limit of $10,000. Please split into multiple requests.",
    processedDate: "2023-12-19",
    rejectionReason: "Daily withdrawal limit exceeded ($10,000 max).",
  },
  {
    id: "WD-0017", userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io",
    amount: 500, networkFee: 0.5, finalAmount: 499.5,
    method: "LTC", wallet: "ltc1qgnshrg5m59us9ds3d0sgc7szgc82n8yu29vu76",
    date: "2023-11-10", status: "Sent",
    adminNote: "All checks passed.",
    processedDate: "2023-11-11",
    txHash: "a9f3e6d2b8c1047f5a3e7d9b2c4f6a8e0d2b4c6f8a0d2b4c6e8f0a2b4c6d8e0f",
  },
  {
    id: "WD-0014", userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io",
    amount: 950, networkFee: 0.285, finalAmount: 949.715,
    method: "BTC", wallet: "1A1zP1eP5QGefi2DMPTfTL5SLmv7Divf",
    date: "2023-10-05", status: "Sent",
    adminNote: "Standard processing completed.",
    processedDate: "2023-10-06",
    txHash: "f0e1d2c3b4a5968778695a4b3c2d1e0f9e8d7c6b5a4938271605f4e3d2c1b0a9",
  },
  {
    id: "WD-0040", userId: "u-2", userName: "Sarah Chen", userEmail: "sarah.c@tradeo.io",
    amount: 1200, networkFee: 0.36, finalAmount: 1199.64,
    method: "BTC", wallet: "1BvBMSEYstWetqTFn5Au4m4GFg7xJaNVN2",
    date: "2024-03-14", notes: "Urgent", status: "Under Review",
  },
  {
    id: "WD-0029", userId: "u-2", userName: "Sarah Chen", userEmail: "sarah.c@tradeo.io",
    amount: 600, networkFee: 1.2, finalAmount: 598.8,
    method: "ETH", wallet: "0x89205A3A3b2A69De6Dbf7f01ED13B2108B2c43e",
    date: "2024-02-10", status: "Sent",
    adminNote: "Processed successfully.",
    processedDate: "2024-02-11",
    txHash: "1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b",
  },
  {
    id: "WD-0039", userId: "u-5", userName: "David Kim", userEmail: "dkim99@tradeo.io",
    amount: 4500, networkFee: 4.5, finalAmount: 4495.5,
    method: "LTC", wallet: "Lbxfj4HsUa7FqmhB1zRzpXaJxHBcqSFHg",
    date: "2024-03-13", status: "Submitted",
  },
  {
    id: "WD-0033", userId: "u-5", userName: "David Kim", userEmail: "dkim99@tradeo.io",
    amount: 8000, networkFee: 2.4, finalAmount: 7997.6,
    method: "BTC", wallet: "3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy",
    date: "2024-02-25", notes: "Monthly", status: "Sent",
    adminNote: "KYC verified. Transfer completed.",
    processedDate: "2024-02-26",
    txHash: "9f8e7d6c5b4a3928172605f4e3d2c1b0a9f8e7d6c5b4a392817260593f4e3d2c",
  },
  {
    id: "WD-0037", userId: "u-3", userName: "Marcus Johnson", userEmail: "mjohnson@tradeo.io",
    amount: 25000, networkFee: 7.5, finalAmount: 24992.5,
    method: "BTC", wallet: "1FeexV6bAHb8ybZjqQMjJrcCrHGW9sb6uF",
    date: "2024-03-12", notes: "VIP withdrawal", status: "Sent",
    adminNote: "VIP client. Approved immediately.",
    processedDate: "2024-03-12",
    txHash: "b3a2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2",
  },
  {
    id: "WD-0025", userId: "u-3", userName: "Marcus Johnson", userEmail: "mjohnson@tradeo.io",
    amount: 10000, networkFee: 3.0, finalAmount: 9997.0,
    method: "ETH", wallet: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
    date: "2024-01-30", status: "Sent",
    processedDate: "2024-01-30",
    txHash: "4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d",
  },
  {
    id: "WD-0036", userId: "u-4", userName: "Elena Rostova", userEmail: "elena.r@tradeo.io",
    amount: 500, networkFee: 1.0, finalAmount: 499.0,
    method: "ETH", wallet: "0x7F5EB5bB5cD60230e7A5913679ABbc26C5c60E6",
    date: "2024-03-08", status: "Rejected",
    adminNote: "Account verification incomplete. Please complete KYC first.",
    processedDate: "2024-03-09",
    rejectionReason: "KYC documents not submitted.",
  },
  {
    id: "WD-0035", userId: "u-6", userName: "Priya Nair", userEmail: "priya.n@tradeo.io",
    amount: 3200, networkFee: 0.96, finalAmount: 3199.04,
    method: "BTC", wallet: "1KFzzGtDdnq5hrwxXGjwVdugsP5K5v6hA2",
    date: "2024-03-11", notes: "Quarterly withdrawal", status: "Under Review",
  },
  {
    id: "WD-0028", userId: "u-6", userName: "Priya Nair", userEmail: "priya.n@tradeo.io",
    amount: 5500, networkFee: 5.5, finalAmount: 5494.5,
    method: "LTC", wallet: "LUwxSibYhxq4HgFDjz5sJFgLCaBfGVs6HY",
    date: "2024-02-14", status: "Sent",
    adminNote: "Verified and processed.",
    processedDate: "2024-02-15",
    txHash: "d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3",
  },
];

export let MOCK_WITHDRAWALS: WithdrawalRecord[] = MOCK_ALL_WITHDRAWALS.filter(w => w.userId === "u-1");

export function generateTxHash(): string {
  const chars = "0123456789abcdef";
  return Array.from({ length: 64 }, () => chars[Math.floor(Math.random() * 16)]).join("");
}

export function generateWdId(): string {
  const num = Math.floor(Math.random() * 900) + 100;
  return `WD-${num + 41}`;
}

export function calcNetworkFee(amount: number, method: string): number {
  return calcFee(amount, method);
}

export let MOCK_ALL_BOT_REQUESTS: BotAccessRequest[] = [
  { id: "r-1", userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io", botName: "TitanFlow", requestDate: "2023-09-08", status: "Approved", requestType: "access", adminNote: "Welcome to Tradeo. TitanFlow activated.", assignedDate: "2023-09-10" },
  { id: "r-2", userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io", botName: "NovaGrid X", requestDate: "2023-09-20", status: "Approved", requestType: "access", adminNote: "Approved. Excellent trading history.", assignedDate: "2023-09-22" },
  { id: "r-3", userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io", botName: "VoltaEdge", requestDate: "2023-09-29", status: "Approved", requestType: "access", adminNote: "Granted access based on account standing.", assignedDate: "2023-10-01" },
  { id: "r-4", userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io", botName: "BlackWave VIP", requestDate: "2023-11-05", status: "Rejected", requestType: "access", adminNote: "BlackWave VIP is restricted to VIP accounts." },
  { id: "r-5", userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io", botName: "Apex Sniper", requestDate: "2024-03-10", status: "Pending", requestType: "access" },
  { id: "r-apex-1", userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io", botName: "Orbit Reversal", requestDate: "2024-03-16", status: "Approved", requestType: "access", adminNote: "Approved. Payment instructions have been sent.", assignedDate: "2024-03-17" },
  { id: "r-inst-1", userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io", botName: "TitanFlow", requestDate: "2024-03-18", status: "Pending", requestType: "instance", capitalAmount: 2000 },
  { id: "r-6", userId: "u-2", userName: "Sarah Chen", userEmail: "sarah.c@tradeo.io", botName: "NovaGrid X", requestDate: "2023-09-15", status: "Approved", requestType: "access", adminNote: "Approved. Beginner-friendly bot.", assignedDate: "2023-09-17" },
  { id: "r-7", userId: "u-2", userName: "Sarah Chen", userEmail: "sarah.c@tradeo.io", botName: "TitanFlow", requestDate: "2024-01-10", status: "Pending", requestType: "access" },
  { id: "r-8", userId: "u-3", userName: "Marcus Johnson", userEmail: "mjohnson@tradeo.io", botName: "TitanFlow", requestDate: "2023-08-22", status: "Approved", requestType: "access", assignedDate: "2023-08-22" },
  { id: "r-9", userId: "u-3", userName: "Marcus Johnson", userEmail: "mjohnson@tradeo.io", botName: "BlackWave VIP", requestDate: "2023-09-01", status: "Approved", requestType: "access", adminNote: "VIP access granted.", assignedDate: "2023-09-01" },
  { id: "r-10", userId: "u-3", userName: "Marcus Johnson", userEmail: "mjohnson@tradeo.io", botName: "Apex Sniper", requestDate: "2024-02-05", status: "Approved", requestType: "access", assignedDate: "2024-02-05" },
  { id: "r-11", userId: "u-5", userName: "David Kim", userEmail: "dkim99@tradeo.io", botName: "VoltaEdge", requestDate: "2023-09-25", status: "Approved", requestType: "access", assignedDate: "2023-09-27" },
  { id: "r-12", userId: "u-5", userName: "David Kim", userEmail: "dkim99@tradeo.io", botName: "Orbit Reversal", requestDate: "2024-03-14", status: "Pending", requestType: "access" },
  { id: "r-13", userId: "u-4", userName: "Elena Rostova", userEmail: "elena.r@tradeo.io", botName: "NovaGrid X", requestDate: "2023-10-10", status: "Approved", requestType: "access", adminNote: "Approved. Basic plan.", assignedDate: "2023-10-12" },
  { id: "r-14", userId: "u-4", userName: "Elena Rostova", userEmail: "elena.r@tradeo.io", botName: "Apex Sniper", requestDate: "2024-02-20", status: "Rejected", requestType: "access", adminNote: "Account inactive. Reactivate your account first." },
  { id: "r-15", userId: "u-6", userName: "Priya Nair", userEmail: "priya.n@tradeo.io", botName: "BlackWave VIP", requestDate: "2024-03-15", status: "Pending", requestType: "access" },
  { id: "r-16", userId: "u-8", userName: "Aisha Okafor", userEmail: "aisha.o@tradeo.io", botName: "TitanFlow", requestDate: "2023-10-22", status: "Approved", requestType: "access", assignedDate: "2023-10-23" },
  { id: "r-17", userId: "u-8", userName: "Aisha Okafor", userEmail: "aisha.o@tradeo.io", botName: "Orbit Reversal", requestDate: "2024-03-16", status: "Pending", requestType: "access" },
];
export let MOCK_BOT_ACCESS_REQUESTS: BotAccessRequest[] = MOCK_ALL_BOT_REQUESTS.filter(r => r.userId === "u-1");

export let MOCK_ALL_PAYMENT_REQUESTS: PaymentRequest[] = [
  {
    id: "PAY-001",
    botRequestId: "r-apex-1",
    userId: "u-1",
    userName: "Alex Morgan",
    userEmail: "alex@tradeo.io",
    botName: "Orbit Reversal",
    monthlyPrice: 99,
    status: "AwaitingPayment",
    generatedDate: "2024-03-17",
    expiryDate: "2024-03-24",
    adminNote: "Access approved. Please complete the monthly subscription payment to activate your bot.",
    paymentOptions: TRADEO_PAYMENT_ADDRESSES,
  },
];
export let MOCK_PAYMENT_REQUESTS: PaymentRequest[] = MOCK_ALL_PAYMENT_REQUESTS.filter(p => p.userId === "u-1");

export let MOCK_DELETION_REQUESTS: DeletionRequest[] = [
  { id: "d-1", userId: "u-4", userName: "Elena Rostova", userEmail: "elena.r@tradeo.io", requestDate: "2024-03-10", status: "Pending", reason: "I no longer wish to use the platform. Please delete all my data." },
  { id: "d-2", userId: "u-7", userName: "Lucas Ferreira", userEmail: "lucas.f@tradeo.io", requestDate: "2024-03-01", status: "Approved", reason: "Moving to a different trading platform.", adminNote: "Account suspended pending deletion. Data will be purged in 30 days." },
  { id: "d-3", userId: "u-2", userName: "Sarah Chen", userEmail: "sarah.c@tradeo.io", requestDate: "2024-02-15", status: "Rejected", reason: "Taking a break from trading.", adminNote: "Offered account pause instead. User agreed to keep account active." },
];

export let MOCK_NOTIFICATIONS: Notification[] = [
  { id: "n-1", message: "Bot access approved: TitanFlow is now active.", date: "2023-09-10", type: "success", read: true },
  { id: "n-2", message: "Bot access approved: NovaGrid X is now active.", date: "2023-09-22", type: "success", read: true },
  { id: "n-3", message: "Bot access approved: VoltaEdge is now active.", date: "2023-10-01", type: "success", read: true },
  { id: "n-4", message: "Withdrawal WD-0014 of $950 in BTC has been approved and processed.", date: "2023-10-06", type: "success", read: true },
  { id: "n-5", message: "Bot access rejected: BlackWave VIP is restricted to VIP accounts.", date: "2023-11-05", type: "error", read: true },
  { id: "n-6", message: "Withdrawal WD-0017 of $500 in LTC sent to your wallet.", date: "2023-11-11", type: "success", read: true },
  { id: "n-7", message: "Withdrawal WD-0022 of $15,000 rejected: exceeds daily limit.", date: "2023-12-19", type: "error", read: true },
  { id: "n-8", message: "Withdrawal WD-0031 of $2,500 in BTC sent. Funds on the way.", date: "2024-01-21", type: "success", read: true },
  { id: "n-9", message: "Withdrawal WD-0038 of $800 in ETH approved and sent.", date: "2024-03-01", type: "success", read: true },
  { id: "n-10", message: "Bot access request submitted: Apex Sniper is under review by our team.", date: "2024-03-10", type: "info", read: true },
  { id: "n-11", message: "Withdrawal WD-0041 of $1,200 in BTC submitted. Processing may take 24–48h.", date: "2024-03-15", type: "info", read: true },
  { id: "n-apex-1", message: "Bot access approved: Orbit Reversal. Payment instructions have been sent.", date: "2024-03-17", type: "success", read: false },
  { id: "n-apex-2", message: "Payment instructions available for Orbit Reversal — $99/mo. Please complete payment to activate.", date: "2024-03-17", type: "info", read: false },
  { id: "n-inst-1", message: "New instance request submitted for TitanFlow ($2,000 capital). Pending admin review.", date: "2024-03-18", type: "info", read: false },
  { id: "n-12", message: "System maintenance scheduled for March 20, 2024 at 03:00 UTC. Bots will be paused briefly.", date: "2024-03-20", type: "warning", read: false },
];

export let MOCK_ADMIN_NOTIFICATIONS: AdminNotification[] = [
  { id: "an-1", title: "System Maintenance", message: "Scheduled maintenance on March 20 at 03:00 UTC. All bots will be paused briefly.", date: "2024-03-16", type: "warning", recipientScope: "all" },
  { id: "an-2", title: "Bot Access Approved", message: "Your request to access TitanFlow has been approved and activated.", date: "2023-09-10", type: "success", recipientScope: "u-1", recipientName: "Alex Morgan" },
  { id: "an-3", title: "Withdrawal Rejected", message: "Your withdrawal of $15,000 was rejected. Daily limit exceeded.", date: "2023-12-19", type: "error", recipientScope: "u-1", recipientName: "Alex Morgan" },
  { id: "an-4", title: "VIP Upgrade", message: "Your account has been upgraded to VIP status.", date: "2023-09-01", type: "success", recipientScope: "u-3", recipientName: "Marcus Johnson" },
  { id: "an-5", title: "Account Suspended", message: "Your account has been suspended due to a policy violation. Contact support.", date: "2024-03-01", type: "error", recipientScope: "u-7", recipientName: "Lucas Ferreira" },
  { id: "an-6", title: "Welcome to Tradeo", message: "Your account is now active. Start by exploring our premium trading bots.", date: "2024-03-14", type: "info", recipientScope: "all" },
];

export let MOCK_ACTIVITY_LOG: ActivityLogEntry[] = [
  { id: "al-1", actionType: "Withdrawal Approved", targetUser: "Marcus Johnson", targetUserId: "u-3", date: "2024-03-12 10:15", result: "Success", adminEmail: "admin@tradeo.io", details: "Approved $25,000 BTC withdrawal. VIP client." },
  { id: "al-2", actionType: "Notification Sent", targetUser: "All Users", targetUserId: "all", date: "2024-03-16 08:00", result: "Delivered", adminEmail: "admin@tradeo.io", details: "System maintenance warning sent to all users." },
  { id: "al-3", actionType: "Withdrawal Approved", targetUser: "David Kim", targetUserId: "u-5", date: "2024-02-26 09:00", result: "Success", adminEmail: "admin@tradeo.io", details: "Approved $8,000 BTC withdrawal after KYC." },
  { id: "al-4", actionType: "Deletion Approved", targetUser: "Lucas Ferreira", targetUserId: "u-7", date: "2024-03-01 16:45", result: "Success", adminEmail: "admin@tradeo.io", details: "Account deletion approved. Data scheduled for purge." },
  { id: "al-5", actionType: "User Suspended", targetUser: "Lucas Ferreira", targetUserId: "u-7", date: "2024-03-01 16:40", result: "Success", adminEmail: "admin@tradeo.io", details: "Account suspended due to policy violation." },
  { id: "al-6", actionType: "Withdrawal Rejected", targetUser: "Elena Rostova", targetUserId: "u-4", date: "2024-03-09 11:30", result: "Rejected", adminEmail: "admin@tradeo.io", details: "Rejected $500 ETH — account KYC incomplete." },
  { id: "al-7", actionType: "Bot Assigned Manually", targetUser: "Alex Morgan", targetUserId: "u-1", date: "2023-09-10 09:00", result: "Success", adminEmail: "admin@tradeo.io", details: "TitanFlow manually assigned after account review." },
  { id: "al-8", actionType: "Deletion Rejected", targetUser: "Sarah Chen", targetUserId: "u-2", date: "2024-02-15 15:00", result: "Rejected", adminEmail: "admin@tradeo.io", details: "Deletion rejected — offered account pause. User accepted." },
  { id: "al-9", actionType: "Bot Request Rejected", targetUser: "Elena Rostova", targetUserId: "u-4", date: "2024-02-20 12:00", result: "Rejected", adminEmail: "admin@tradeo.io", details: "Apex Sniper rejected — account must be reactivated first." },
  { id: "al-10", actionType: "Withdrawal Approved", targetUser: "Priya Nair", targetUserId: "u-6", date: "2024-02-15 10:00", result: "Success", adminEmail: "admin@tradeo.io", details: "Approved $5,500 LTC withdrawal." },
  { id: "al-11", actionType: "Notification Sent", targetUser: "Alex Morgan", targetUserId: "u-1", date: "2023-12-19 09:00", result: "Delivered", adminEmail: "admin@tradeo.io", details: "Rejection notice sent for $15,000 ETH withdrawal." },
  { id: "al-12", actionType: "Bot Request Approved", targetUser: "Marcus Johnson", targetUserId: "u-3", date: "2024-02-05 11:00", result: "Success", adminEmail: "admin@tradeo.io", details: "Apex Sniper approved for VIP user." },
  { id: "al-13", actionType: "Payment Request Generated", targetUser: "Alex Morgan", targetUserId: "u-1", date: "2024-03-17 09:30", result: "Sent", adminEmail: "admin@tradeo.io", details: "Payment instructions generated for Orbit Reversal ($99/mo)." },
];

export const MOCK_USER_ACCOUNT = {
  id: "u-1",
  status: "Active",
  accessLevel: "Premium",
  activeBots: 3,
};

export type BotInstance = {
  instanceId: string;
  instanceNumber: number;
  investedAmount: number;
  currentValue: number;
  profit: number;
  profitPercent: number;
  winRate: number;
  status: "Active" | "Paused";
  entryDate: string;
  lastActivity: string;
  chartData: { t: string; v: number }[];
};

export type BotStrategyGroup = {
  id: string;
  name: string;
  pair: string;
  strategyType: "Scalping" | "AI/ML" | "Grid" | "Trend" | "Momentum" | "Reversion";
  riskLevel: "Low" | "Medium" | "High";
  description: string;
  instances: BotInstance[];
};

export let MOCK_BOT_PORTFOLIO: BotStrategyGroup[] = [
  {
    id: "sg-5",
    name: "TitanFlow",
    pair: "BTC/USDT",
    strategyType: "Trend",
    riskLevel: "Medium",
    description: "Multi-timeframe trend following on BTC/USDT. Combines 4H, 1D, and weekly signals with adaptive trailing stops.",
    instances: [
      {
        instanceId: "inst-5a",
        instanceNumber: 1,
        investedAmount: 5000,
        currentValue: 5412,
        profit: 412,
        profitPercent: 8.24,
        winRate: 72,
        status: "Active",
        entryDate: "2024-01-15",
        lastActivity: "2 min ago",
        chartData: [
          { t: "M", v: 5000 }, { t: "T", v: 5080 }, { t: "W", v: 5210 },
          { t: "T", v: 5155 }, { t: "F", v: 5290 }, { t: "S", v: 5340 }, { t: "S", v: 5412 },
        ],
      },
      {
        instanceId: "inst-5b",
        instanceNumber: 2,
        investedAmount: 3000,
        currentValue: 3153,
        profit: 153,
        profitPercent: 5.1,
        winRate: 68,
        status: "Paused",
        entryDate: "2024-02-20",
        lastActivity: "3 days ago",
        chartData: [
          { t: "M", v: 3000 }, { t: "T", v: 3020 }, { t: "W", v: 3090 },
          { t: "T", v: 3075 }, { t: "F", v: 3110 }, { t: "S", v: 3130 }, { t: "S", v: 3153 },
        ],
      },
    ],
  },
  {
    id: "sg-6",
    name: "NovaGrid X",
    pair: "ETH/USDT",
    strategyType: "Grid",
    riskLevel: "Low",
    description: "Adaptive smart grid on ETH/USDT. Dynamic spacing adjusts to volatility for maximum range capture.",
    instances: [
      {
        instanceId: "inst-6a",
        instanceNumber: 1,
        investedAmount: 4000,
        currentValue: 4204,
        profit: 204,
        profitPercent: 5.1,
        winRate: 65,
        status: "Active",
        entryDate: "2023-09-22",
        lastActivity: "34 min ago",
        chartData: [
          { t: "M", v: 4000 }, { t: "T", v: 4060 }, { t: "W", v: 4040 },
          { t: "T", v: 4130 }, { t: "F", v: 4110 }, { t: "S", v: 4170 }, { t: "S", v: 4204 },
        ],
      },
      {
        instanceId: "inst-6b",
        instanceNumber: 2,
        investedAmount: 2500,
        currentValue: 2372,
        profit: -128,
        profitPercent: -5.12,
        winRate: 52,
        status: "Paused",
        entryDate: "2024-03-01",
        lastActivity: "3 days ago",
        chartData: [
          { t: "M", v: 2500 }, { t: "T", v: 2480 }, { t: "W", v: 2440 },
          { t: "T", v: 2460 }, { t: "F", v: 2410 }, { t: "S", v: 2390 }, { t: "S", v: 2372 },
        ],
      },
    ],
  },
  {
    id: "sg-4",
    name: "VoltaEdge",
    pair: "SOL/USDT",
    strategyType: "Momentum",
    riskLevel: "Medium",
    description: "Momentum breakout on SOL/USDT. Detects volume surges and rides short-term directional waves.",
    instances: [
      {
        instanceId: "inst-4a",
        instanceNumber: 1,
        investedAmount: 3500,
        currentValue: 3763,
        profit: 263,
        profitPercent: 7.5,
        winRate: 68,
        status: "Active",
        entryDate: "2023-10-01",
        lastActivity: "8 min ago",
        chartData: [
          { t: "M", v: 3500 }, { t: "T", v: 3580 }, { t: "W", v: 3620 },
          { t: "T", v: 3660 }, { t: "F", v: 3700 }, { t: "S", v: 3740 }, { t: "S", v: 3763 },
        ],
      },
    ],
  },
];
