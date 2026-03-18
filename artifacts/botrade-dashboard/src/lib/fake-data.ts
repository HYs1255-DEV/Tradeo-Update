import { z } from "zod";

export const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export const CashOutSchema = z.object({
  amount: z.coerce.number().min(50, "Minimum withdrawal is $50"),
  method: z.enum(["BTC", "ETH", "LTC"]),
  wallet: z.string().min(10, "A valid wallet address is required"),
  notes: z.string().optional(),
});
export type CashOutRequest = z.infer<typeof CashOutSchema>;

export type WithdrawalRecord = {
  id: string; userId: string; userName: string; userEmail: string;
  amount: number; method: "BTC" | "ETH" | "LTC"; wallet: string;
  date: string; status: "Pending" | "Approved" | "Rejected";
  notes?: string; adminNote?: string; processedDate?: string;
};
export type BotAccessRequest = {
  id: string; userId: string; userName: string; userEmail: string;
  botName: string; requestDate: string; status: "Pending" | "Approved" | "Rejected";
  adminNote?: string; assignedDate?: string;
};
export type DeletionRequest = {
  id: string; userId: string; userName: string; userEmail: string;
  requestDate: string; status: "Pending" | "Approved" | "Rejected";
  reason?: string; adminNote?: string;
};
export type Notification = {
  id: string; message: string; date: string;
  type: "success" | "info" | "warning" | "error"; read: boolean;
};
export type AdminNotification = {
  id: string; title: string; message: string; date: string;
  type: "info" | "success" | "warning" | "error";
  recipientScope: "all" | string; recipientName?: string;
};
export type ActivityLogEntry = {
  id: string; actionType: string; targetUser: string; targetUserId: string;
  date: string; result: string; adminEmail: string; details?: string;
};
export type AdminUser = {
  id: string; name: string; email: string; avatar?: string;
  status: "Active" | "Inactive" | "Suspended" | "VIP";
  accessLevel: "Standard" | "VIP" | "Admin";
  activeBots: number; joinDate: string; balance: string;
};

export const MOCK_USER_STATS = { balance: 24850.00, activeBots: 3, totalProfit: 3241.50, winRate: 68 };

export const MOCK_BOTS = [
  { id: "bot-1", name: "Alpha Scalper", pair: "BTC/USDT", status: "Active", profit: 1204.20, profitPercent: 8.2, tradesToday: 47, winRate: 72, chartData: [{ day: "M", value: 400 },{ day: "T", value: 300 },{ day: "W", value: 550 },{ day: "T", value: 450 },{ day: "F", value: 700 },{ day: "S", value: 650 },{ day: "S", value: 800 }] },
  { id: "bot-2", name: "Momentum Pro", pair: "ETH/USDT", status: "Active", profit: 892.10, profitPercent: 5.1, tradesToday: 31, winRate: 65, chartData: [{ day: "M", value: 200 },{ day: "T", value: 250 },{ day: "W", value: 200 },{ day: "T", value: 350 },{ day: "F", value: 300 },{ day: "S", value: 450 },{ day: "S", value: 500 }] },
  { id: "bot-3", name: "Grid Master", pair: "BNB/USDT", status: "Paused", profit: 1145.20, profitPercent: 3.8, tradesToday: 0, winRate: 61, chartData: [{ day: "M", value: 600 },{ day: "T", value: 650 },{ day: "W", value: 600 },{ day: "T", value: 620 },{ day: "F", value: 610 },{ day: "S", value: 600 },{ day: "S", value: 600 }] },
];
export const MOCK_TRANSACTIONS = [
  { id: "tx-1", date: "2024-03-15 14:32", bot: "Alpha Scalper", pair: "BTC/USDT", type: "Buy", amount: "$1,200.00", pnl: "+$42.50" },
  { id: "tx-2", date: "2024-03-15 12:15", bot: "Alpha Scalper", pair: "BTC/USDT", type: "Sell", amount: "$850.00", pnl: "-$12.20" },
  { id: "tx-3", date: "2024-03-15 09:41", bot: "Momentum Pro", pair: "ETH/USDT", type: "Buy", amount: "$2,400.00", pnl: "+$105.00" },
  { id: "tx-4", date: "2024-03-14 18:20", bot: "Grid Master", pair: "BNB/USDT", type: "Sell", amount: "$500.00", pnl: "+$8.40" },
  { id: "tx-5", date: "2024-03-14 15:05", bot: "Alpha Scalper", pair: "BTC/USDT", type: "Buy", amount: "$1,500.00", pnl: "+$65.80" },
  { id: "tx-6", date: "2024-03-14 10:10", bot: "Momentum Pro", pair: "ETH/USDT", type: "Sell", amount: "$1,100.00", pnl: "-$5.50" },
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
export const MOCK_USER_BOTS = [
  { id: "ub-1", name: "Alpha Scalper", pair: "BTC/USDT", status: "Active", assignedDate: "2023-09-10", profit: 1204.20, winRate: 72, riskLevel: "Medium", strategy: "High-frequency scalping on BTC/USDT. Uses tight stop-losses to capture small but consistent profits throughout the day.", chartData: [{ day: "Mon", value: 400 },{ day: "Tue", value: 300 },{ day: "Wed", value: 550 },{ day: "Thu", value: 450 },{ day: "Fri", value: 700 },{ day: "Sat", value: 650 },{ day: "Sun", value: 800 }] },
  { id: "ub-2", name: "Momentum Pro", pair: "ETH/USDT", status: "Active", assignedDate: "2023-09-22", profit: 892.10, winRate: 65, riskLevel: "Low", strategy: "Trend-following on ETH/USDT. Enters on confirmed breakouts with RSI confirmation. Lower trade frequency, higher accuracy.", chartData: [{ day: "Mon", value: 200 },{ day: "Tue", value: 250 },{ day: "Wed", value: 200 },{ day: "Thu", value: 350 },{ day: "Fri", value: 300 },{ day: "Sat", value: 450 },{ day: "Sun", value: 500 }] },
  { id: "ub-3", name: "Grid Master", pair: "BNB/USDT", status: "Paused", assignedDate: "2023-10-01", profit: 1145.20, winRate: 61, riskLevel: "Low", strategy: "Grid trading on BNB/USDT. Places orders at regular price intervals. Best in sideways markets.", chartData: [{ day: "Mon", value: 600 },{ day: "Tue", value: 650 },{ day: "Wed", value: 600 },{ day: "Thu", value: 620 },{ day: "Fri", value: 610 },{ day: "Sat", value: 600 },{ day: "Sun", value: 600 }] },
  { id: "ub-4", name: "Night Owl", pair: "SOL/USDT", status: "Pending Access", assignedDate: "2024-03-10", profit: 0, winRate: 0, riskLevel: "High", strategy: "High-frequency overnight trading on SOL/USDT. Targets low-liquidity hour volatility. Requires manual approval.", chartData: [] },
];

export let MOCK_ALL_WITHDRAWALS: WithdrawalRecord[] = [
  { id: "w-1", userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io", amount: 1200, method: "BTC", wallet: "1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa", date: "2024-03-15", notes: "Monthly withdrawal", status: "Pending" },
  { id: "w-2", userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io", amount: 800, method: "ETH", wallet: "0x742d35Cc6634C0532925a3b8D4C0e2E1bA4f3d8", date: "2024-02-28", notes: "", status: "Approved", adminNote: "Verified wallet address. Transfer completed.", processedDate: "2024-03-01" },
  { id: "w-3", userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io", amount: 2500, method: "BTC", wallet: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh", date: "2024-01-20", notes: "Urgent", status: "Approved", adminNote: "Fast-tracked per VIP protocol.", processedDate: "2024-01-21" },
  { id: "w-4", userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io", amount: 15000, method: "ETH", wallet: "0x3a2D4c3F8E1A9b7C6d5E4f2G1h0I9j8K7L6M5N4", date: "2023-12-18", notes: "Year-end withdrawal", status: "Rejected", adminNote: "Exceeds daily limit of $10,000. Please split into multiple requests.", processedDate: "2023-12-19" },
  { id: "w-5", userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io", amount: 500, method: "LTC", wallet: "LcwEfbVSoWJ1VhXoFoPPKKpsDjh5YwRuPN", date: "2023-11-10", notes: "", status: "Approved", adminNote: "All checks passed.", processedDate: "2023-11-11" },
  { id: "w-6", userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io", amount: 950, method: "BTC", wallet: "1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa", date: "2023-10-05", notes: "", status: "Approved", processedDate: "2023-10-06" },
  { id: "w-7", userId: "u-2", userName: "Sarah Chen", userEmail: "sarah.c@tradeo.io", amount: 1200, method: "BTC", wallet: "1BvBMSEYstWetqTFn5Au4m4GFg7xJaNVN2", date: "2024-03-14", notes: "Urgent", status: "Pending" },
  { id: "w-8", userId: "u-2", userName: "Sarah Chen", userEmail: "sarah.c@tradeo.io", amount: 600, method: "ETH", wallet: "0x89205A3A3b2A69De6Dbf7f01ED13B2108B2c43e", date: "2024-02-10", notes: "", status: "Approved", adminNote: "Processed successfully.", processedDate: "2024-02-11" },
  { id: "w-9", userId: "u-5", userName: "David Kim", userEmail: "dkim99@tradeo.io", amount: 4500, method: "LTC", wallet: "Lbxfj4HsUa7FqmhB1zRzpXaJxHBcqSFHg", date: "2024-03-13", notes: "", status: "Pending" },
  { id: "w-10", userId: "u-5", userName: "David Kim", userEmail: "dkim99@tradeo.io", amount: 8000, method: "BTC", wallet: "3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy", date: "2024-02-25", notes: "Monthly", status: "Approved", adminNote: "KYC verified. Transfer completed.", processedDate: "2024-02-26" },
  { id: "w-11", userId: "u-3", userName: "Marcus Johnson", userEmail: "mjohnson@tradeo.io", amount: 25000, method: "BTC", wallet: "1FeexV6bAHb8ybZjqQMjJrcCrHGW9sb6uF", date: "2024-03-12", notes: "VIP withdrawal", status: "Approved", adminNote: "VIP client. Approved immediately.", processedDate: "2024-03-12" },
  { id: "w-12", userId: "u-3", userName: "Marcus Johnson", userEmail: "mjohnson@tradeo.io", amount: 10000, method: "ETH", wallet: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", date: "2024-01-30", notes: "", status: "Approved", processedDate: "2024-01-30" },
  { id: "w-13", userId: "u-4", userName: "Elena Rostova", userEmail: "elena.r@tradeo.io", amount: 500, method: "ETH", wallet: "0x7F5EB5bB5cD60230e7A5913679ABbc26C5c60E6", date: "2024-03-08", notes: "", status: "Rejected", adminNote: "Account verification incomplete. Please complete KYC first.", processedDate: "2024-03-09" },
  { id: "w-14", userId: "u-6", userName: "Priya Nair", userEmail: "priya.n@tradeo.io", amount: 3200, method: "BTC", wallet: "1KFzzGtDdnq5hrwxXGjwVdugsP5K5v6hA2", date: "2024-03-11", notes: "Quarterly withdrawal", status: "Pending" },
  { id: "w-15", userId: "u-6", userName: "Priya Nair", userEmail: "priya.n@tradeo.io", amount: 5500, method: "LTC", wallet: "LUwxSibYhxq4HgFDjz5sJFgLCaBfGVs6HY", date: "2024-02-14", notes: "", status: "Approved", adminNote: "Verified and processed.", processedDate: "2024-02-15" },
];
export let MOCK_WITHDRAWALS: WithdrawalRecord[] = MOCK_ALL_WITHDRAWALS.filter(w => w.userId === "u-1");

export let MOCK_ALL_BOT_REQUESTS: BotAccessRequest[] = [
  { id: "r-1", userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io", botName: "Alpha Scalper", requestDate: "2023-09-08", status: "Approved", adminNote: "Welcome to Tradeo. Alpha Scalper activated.", assignedDate: "2023-09-10" },
  { id: "r-2", userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io", botName: "Momentum Pro", requestDate: "2023-09-20", status: "Approved", adminNote: "Approved. Excellent trading history.", assignedDate: "2023-09-22" },
  { id: "r-3", userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io", botName: "Grid Master", requestDate: "2023-09-29", status: "Approved", adminNote: "Granted access based on account standing.", assignedDate: "2023-10-01" },
  { id: "r-4", userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io", botName: "Quantum Pulse", requestDate: "2023-11-05", status: "Rejected", adminNote: "Quantum Pulse is restricted to VIP accounts." },
  { id: "r-5", userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io", botName: "Night Owl", requestDate: "2024-03-10", status: "Pending" },
  { id: "r-6", userId: "u-2", userName: "Sarah Chen", userEmail: "sarah.c@tradeo.io", botName: "Momentum Pro", requestDate: "2023-09-15", status: "Approved", adminNote: "Approved. Beginner-friendly bot.", assignedDate: "2023-09-17" },
  { id: "r-7", userId: "u-2", userName: "Sarah Chen", userEmail: "sarah.c@tradeo.io", botName: "Alpha Scalper", requestDate: "2024-01-10", status: "Pending" },
  { id: "r-8", userId: "u-3", userName: "Marcus Johnson", userEmail: "mjohnson@tradeo.io", botName: "Alpha Scalper", requestDate: "2023-08-22", status: "Approved", assignedDate: "2023-08-22" },
  { id: "r-9", userId: "u-3", userName: "Marcus Johnson", userEmail: "mjohnson@tradeo.io", botName: "Quantum Pulse", requestDate: "2023-09-01", status: "Approved", adminNote: "VIP access granted.", assignedDate: "2023-09-01" },
  { id: "r-10", userId: "u-3", userName: "Marcus Johnson", userEmail: "mjohnson@tradeo.io", botName: "Apex Trend", requestDate: "2024-02-05", status: "Approved", assignedDate: "2024-02-05" },
  { id: "r-11", userId: "u-5", userName: "David Kim", userEmail: "dkim99@tradeo.io", botName: "Grid Master", requestDate: "2023-09-25", status: "Approved", assignedDate: "2023-09-27" },
  { id: "r-12", userId: "u-5", userName: "David Kim", userEmail: "dkim99@tradeo.io", botName: "Apex Trend", requestDate: "2024-03-14", status: "Pending" },
  { id: "r-13", userId: "u-4", userName: "Elena Rostova", userEmail: "elena.r@tradeo.io", botName: "Momentum Pro", requestDate: "2023-10-10", status: "Approved", adminNote: "Approved. Basic plan.", assignedDate: "2023-10-12" },
  { id: "r-14", userId: "u-4", userName: "Elena Rostova", userEmail: "elena.r@tradeo.io", botName: "Night Owl", requestDate: "2024-02-20", status: "Rejected", adminNote: "Account inactive. Reactivate your account first." },
  { id: "r-15", userId: "u-6", userName: "Priya Nair", userEmail: "priya.n@tradeo.io", botName: "Quantum Pulse", requestDate: "2024-03-15", status: "Pending" },
  { id: "r-16", userId: "u-8", userName: "Aisha Okafor", userEmail: "aisha.o@tradeo.io", botName: "Alpha Scalper", requestDate: "2023-10-22", status: "Approved", assignedDate: "2023-10-23" },
  { id: "r-17", userId: "u-8", userName: "Aisha Okafor", userEmail: "aisha.o@tradeo.io", botName: "Night Owl", requestDate: "2024-03-16", status: "Pending" },
];
export let MOCK_BOT_ACCESS_REQUESTS: BotAccessRequest[] = MOCK_ALL_BOT_REQUESTS.filter(r => r.userId === "u-1");

export let MOCK_DELETION_REQUESTS: DeletionRequest[] = [
  { id: "d-1", userId: "u-4", userName: "Elena Rostova", userEmail: "elena.r@tradeo.io", requestDate: "2024-03-10", status: "Pending", reason: "I no longer wish to use the platform. Please delete all my data." },
  { id: "d-2", userId: "u-7", userName: "Lucas Ferreira", userEmail: "lucas.f@tradeo.io", requestDate: "2024-03-01", status: "Approved", reason: "Moving to a different trading platform.", adminNote: "Account suspended pending deletion. Data will be purged in 30 days." },
  { id: "d-3", userId: "u-2", userName: "Sarah Chen", userEmail: "sarah.c@tradeo.io", requestDate: "2024-02-15", status: "Rejected", reason: "Taking a break from trading.", adminNote: "Offered account pause instead. User agreed to keep account active." },
];

export let MOCK_NOTIFICATIONS: Notification[] = [
  { id: "n-1", message: "Bot access approved: Alpha Scalper is now active.", date: "2023-09-10", type: "success", read: true },
  { id: "n-2", message: "Bot access approved: Momentum Pro is now active.", date: "2023-09-22", type: "success", read: true },
  { id: "n-3", message: "Bot access approved: Grid Master is now active.", date: "2023-10-01", type: "success", read: true },
  { id: "n-4", message: "Withdrawal of $950 in BTC has been approved and processed.", date: "2023-10-06", type: "success", read: true },
  { id: "n-5", message: "Bot access rejected: Quantum Pulse is restricted to VIP accounts.", date: "2023-11-05", type: "error", read: true },
  { id: "n-6", message: "Withdrawal of $500 in LTC approved and sent.", date: "2023-11-11", type: "success", read: true },
  { id: "n-7", message: "Withdrawal of $15,000 rejected: exceeds daily limit.", date: "2023-12-19", type: "error", read: true },
  { id: "n-8", message: "Withdrawal of $2,500 in BTC approved. Funds sent.", date: "2024-01-21", type: "success", read: true },
  { id: "n-9", message: "Withdrawal of $800 in ETH approved and processed.", date: "2024-03-01", type: "success", read: true },
  { id: "n-10", message: "Bot access request submitted: Night Owl is under review.", date: "2024-03-10", type: "info", read: false },
  { id: "n-11", message: "New withdrawal of $1,200 in BTC submitted successfully.", date: "2024-03-15", type: "info", read: false },
  { id: "n-12", message: "System maintenance scheduled for March 20, 2024 at 03:00 UTC.", date: "2024-03-16", type: "warning", read: false },
];

export let MOCK_ADMIN_NOTIFICATIONS: AdminNotification[] = [
  { id: "an-1", title: "System Maintenance", message: "Scheduled maintenance on March 20 at 03:00 UTC. All bots will be paused briefly.", date: "2024-03-16", type: "warning", recipientScope: "all" },
  { id: "an-2", title: "Bot Access Approved", message: "Your request to access Alpha Scalper has been approved and activated.", date: "2023-09-10", type: "success", recipientScope: "u-1", recipientName: "Alex Morgan" },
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
  { id: "al-7", actionType: "Bot Assigned Manually", targetUser: "Alex Morgan", targetUserId: "u-1", date: "2023-09-10 09:00", result: "Success", adminEmail: "admin@tradeo.io", details: "Alpha Scalper manually assigned after account review." },
  { id: "al-8", actionType: "Deletion Rejected", targetUser: "Sarah Chen", targetUserId: "u-2", date: "2024-02-15 15:00", result: "Rejected", adminEmail: "admin@tradeo.io", details: "Deletion rejected — offered account pause. User accepted." },
  { id: "al-9", actionType: "Bot Request Rejected", targetUser: "Elena Rostova", targetUserId: "u-4", date: "2024-02-20 12:00", result: "Rejected", adminEmail: "admin@tradeo.io", details: "Night Owl rejected — account must be reactivated first." },
  { id: "al-10", actionType: "Withdrawal Approved", targetUser: "Priya Nair", targetUserId: "u-6", date: "2024-02-15 10:00", result: "Success", adminEmail: "admin@tradeo.io", details: "Approved $5,500 LTC withdrawal." },
  { id: "al-11", actionType: "Notification Sent", targetUser: "Alex Morgan", targetUserId: "u-1", date: "2023-12-19 09:00", result: "Delivered", adminEmail: "admin@tradeo.io", details: "Rejection notice sent for $15,000 ETH withdrawal." },
  { id: "al-12", actionType: "Bot Request Approved", targetUser: "Marcus Johnson", targetUserId: "u-3", date: "2024-02-05 11:00", result: "Success", adminEmail: "admin@tradeo.io", details: "Apex Trend approved for VIP user." },
];

export const MOCK_USER_ACCOUNT = {
  id: "u-1",
  status: "Active",
  accessLevel: "Premium",
  activeBots: 3,
};
