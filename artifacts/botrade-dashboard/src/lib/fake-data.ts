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
