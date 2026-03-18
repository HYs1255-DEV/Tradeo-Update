import { z } from "zod";

// --- Types & Schemas ---

export const CashOutSchema = z.object({
  amount: z.coerce.number().min(50, "Minimum withdrawal is $50"),
  method: z.enum(["BTC", "ETH", "LTC"]),
  wallet: z.string().min(10, "A valid wallet address is required"),
  notes: z.string().optional(),
});

export type CashOutRequest = z.infer<typeof CashOutSchema>;

export type WithdrawalRecord = CashOutRequest & {
  id: string;
  user: string;
  date: string;
  status: "Pending" | "Approved" | "Rejected";
};

// --- In-Memory State ---

export const MOCK_USER_STATS = {
  balance: 24850.00,
  activeBots: 3,
  totalProfit: 3241.50,
  winRate: 68,
};

export const MOCK_BOTS = [
  {
    id: "bot-1",
    name: "Alpha Scalper",
    pair: "BTC/USDT",
    status: "Active",
    profit: 1204.20,
    profitPercent: 8.2,
    tradesToday: 47,
    winRate: 72,
    chartData: [
      { day: "M", value: 400 }, { day: "T", value: 300 }, { day: "W", value: 550 },
      { day: "T", value: 450 }, { day: "F", value: 700 }, { day: "S", value: 650 }, { day: "S", value: 800 }
    ]
  },
  {
    id: "bot-2",
    name: "Momentum Pro",
    pair: "ETH/USDT",
    status: "Active",
    profit: 892.10,
    profitPercent: 5.1,
    tradesToday: 31,
    winRate: 65,
    chartData: [
      { day: "M", value: 200 }, { day: "T", value: 250 }, { day: "W", value: 200 },
      { day: "T", value: 350 }, { day: "F", value: 300 }, { day: "S", value: 450 }, { day: "S", value: 500 }
    ]
  },
  {
    id: "bot-3",
    name: "Grid Master",
    pair: "BNB/USDT",
    status: "Paused",
    profit: 1145.20,
    profitPercent: 3.8,
    tradesToday: 0,
    winRate: 61,
    chartData: [
      { day: "M", value: 600 }, { day: "T", value: 650 }, { day: "W", value: 600 },
      { day: "T", value: 620 }, { day: "F", value: 610 }, { day: "S", value: 600 }, { day: "S", value: 600 }
    ]
  }
];

export const MOCK_TRANSACTIONS = [
  { id: "tx-1", date: "2023-10-25 14:32", bot: "Alpha Scalper", pair: "BTC/USDT", type: "Buy", amount: "$1,200.00", pnl: "+$42.50" },
  { id: "tx-2", date: "2023-10-25 12:15", bot: "Alpha Scalper", pair: "BTC/USDT", type: "Sell", amount: "$850.00", pnl: "-$12.20" },
  { id: "tx-3", date: "2023-10-25 09:41", bot: "Momentum Pro", pair: "ETH/USDT", type: "Buy", amount: "$2,400.00", pnl: "+$105.00" },
  { id: "tx-4", date: "2023-10-24 18:20", bot: "Grid Master", pair: "BNB/USDT", type: "Sell", amount: "$500.00", pnl: "+$8.40" },
  { id: "tx-5", date: "2023-10-24 15:05", bot: "Alpha Scalper", pair: "BTC/USDT", type: "Buy", amount: "$1,500.00", pnl: "+$65.80" },
  { id: "tx-6", date: "2023-10-24 10:10", bot: "Momentum Pro", pair: "ETH/USDT", type: "Sell", amount: "$1,100.00", pnl: "-$5.50" },
];

export const MOCK_USERS = [
  { id: "u-1", name: "Alex Morgan", email: "alex@example.com", balance: "$24,850.00", bots: 3, status: "Active" },
  { id: "u-2", name: "Sarah Chen", email: "sarah.c@example.com", balance: "$12,400.00", bots: 1, status: "Active" },
  { id: "u-3", name: "Marcus Johnson", email: "mjohnson@example.com", balance: "$85,210.00", bots: 7, status: "VIP" },
  { id: "u-4", name: "Elena Rostova", email: "elena.r@example.com", balance: "$3,150.00", bots: 2, status: "Inactive" },
  { id: "u-5", name: "David Kim", email: "dkim99@example.com", balance: "$41,000.00", bots: 4, status: "Active" },
];

export let MOCK_WITHDRAWALS: WithdrawalRecord[] = [
  { id: "w-1", user: "Sarah Chen", amount: 1200, method: "BTC", wallet: "1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa", date: "2023-10-25", notes: "Urgent", status: "Pending" },
  { id: "w-2", user: "David Kim", amount: 4500, method: "LTC", wallet: "LcwEfbVSoWJ1VhXoFoPPKKpsDjh5YwRuPN", date: "2023-10-24", notes: "", status: "Pending" },
  { id: "w-3", user: "Elena Rostova", amount: 500, method: "ETH", wallet: "0x3a2D4c3F8E1A9b7C6d5E4f2G1h0I9j8K7L6M5N4", date: "2023-10-23", notes: "", status: "Approved" },
  { id: "w-4", user: "Marcus Johnson", amount: 15000, method: "ETH", wallet: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F", date: "2023-10-22", notes: "Monthly sweep", status: "Rejected" },
];

export const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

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

export type Notification = {
  id: string;
  message: string;
  date: string;
  type: "success" | "info" | "warning" | "error";
  read: boolean;
};

export type BotAccessRequest = {
  id: string;
  bot: string;
  date: string;
  status: "Pending" | "Approved" | "Rejected";
};

export const MOCK_USER_ACCOUNT = {
  status: "Active" as "Active" | "Pending Review" | "Restricted",
  accessLevel: "Premium" as "Standard" | "Premium",
  activeBots: 3,
};

export const MOCK_USER_BOTS: UserBot[] = [
  {
    id: "ub-1",
    name: "Alpha Scalper",
    pair: "BTC/USDT",
    status: "Active",
    assignedDate: "2023-09-10",
    profit: 1204.20,
    winRate: 72,
    riskLevel: "Medium",
    strategy: "Uses high-frequency scalping on BTC/USDT with tight stop-loss levels and momentum indicators. Executes 40–60 trades per day.",
    chartData: [
      { day: "Mon", value: 400 }, { day: "Tue", value: 300 }, { day: "Wed", value: 550 },
      { day: "Thu", value: 450 }, { day: "Fri", value: 700 }, { day: "Sat", value: 650 }, { day: "Sun", value: 800 }
    ]
  },
  {
    id: "ub-2",
    name: "Momentum Pro",
    pair: "ETH/USDT",
    status: "Active",
    assignedDate: "2023-09-22",
    profit: 892.10,
    winRate: 65,
    riskLevel: "Low",
    strategy: "Trend-following strategy on ETH/USDT. Enters on confirmed breakouts with RSI confirmation. Lower trade frequency, higher accuracy.",
    chartData: [
      { day: "Mon", value: 200 }, { day: "Tue", value: 250 }, { day: "Wed", value: 200 },
      { day: "Thu", value: 350 }, { day: "Fri", value: 300 }, { day: "Sat", value: 450 }, { day: "Sun", value: 500 }
    ]
  },
  {
    id: "ub-3",
    name: "Grid Master",
    pair: "BNB/USDT",
    status: "Paused",
    assignedDate: "2023-10-01",
    profit: 1145.20,
    winRate: 61,
    riskLevel: "Low",
    strategy: "Grid trading strategy on BNB/USDT. Places buy and sell orders at regular intervals. Works best in sideways markets.",
    chartData: [
      { day: "Mon", value: 600 }, { day: "Tue", value: 650 }, { day: "Wed", value: 600 },
      { day: "Thu", value: 620 }, { day: "Fri", value: 610 }, { day: "Sat", value: 600 }, { day: "Sun", value: 600 }
    ]
  },
  {
    id: "ub-4",
    name: "Night Owl",
    pair: "SOL/USDT",
    status: "Pending Access",
    assignedDate: "2023-10-18",
    profit: 0,
    winRate: 0,
    riskLevel: "High",
    strategy: "High-frequency overnight trading on SOL/USDT. Targets volatility during low-liquidity hours. Requires manual approval.",
    chartData: []
  },
];

export let MOCK_NOTIFICATIONS: Notification[] = [
  { id: "n-1", message: "Bot access approved: Alpha Scalper is now active.", date: "2023-10-25", type: "success", read: false },
  { id: "n-2", message: "Withdrawal request submitted: $1,200 in BTC.", date: "2023-10-25", type: "info", read: false },
  { id: "n-3", message: "Withdrawal approved: $500 in ETH has been sent.", date: "2023-10-23", type: "success", read: true },
  { id: "n-4", message: "Withdrawal rejected: $15,000 in ETH. Reason: Exceeds daily limit.", date: "2023-10-22", type: "error", read: true },
  { id: "n-5", message: "Bot request received: Grid Master access under review.", date: "2023-10-20", type: "info", read: true },
];

export let MOCK_BOT_ACCESS_REQUESTS: BotAccessRequest[] = [
  { id: "r-1", bot: "Alpha Scalper", date: "2023-09-08", status: "Approved" },
  { id: "r-2", bot: "Momentum Pro", date: "2023-09-20", status: "Approved" },
  { id: "r-3", bot: "Grid Master", date: "2023-09-29", status: "Approved" },
  { id: "r-4", bot: "Night Owl", date: "2023-10-17", status: "Pending" },
];
