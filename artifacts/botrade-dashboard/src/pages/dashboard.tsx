import { motion } from "framer-motion";
import { BarChart, Bar, ResponsiveContainer, Tooltip } from "recharts";
import { 
  useDashboardStats, 
  useTradingBots, 
  useTransactions 
} from "@/hooks/use-dashboard-data";
import { MOCK_USER_ACCOUNT } from "@/lib/fake-data";
import { Card, Badge } from "@/components/ui/core";
import { formatCurrency, cn } from "@/lib/utils";
import { Wallet, Activity, TrendingUp, Percent, ArrowUpRight, ArrowDownRight, ShieldCheck, CheckCircle2 } from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: bots, isLoading: botsLoading } = useTradingBots();
  const { data: transactions, isLoading: txLoading } = useTransactions();

  if (statsLoading || botsLoading || txLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-12"
    >
      <div className="flex items-center justify-between">
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">Dashboard</h1>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div variants={itemVariants}>
          <Card className="p-6 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium text-muted-foreground">Total Balance</p>
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <Wallet size={16} />
              </div>
            </div>
            <h3 className="text-3xl font-display font-bold text-primary tracking-tight">
              {formatCurrency(stats?.balance || 0)}
            </h3>
            <div className="mt-2 flex items-center text-xs font-medium text-success">
              <ArrowUpRight size={14} className="mr-1" />
              <span>+12.5%</span>
              <span className="text-muted-foreground ml-2">from last month</span>
            </div>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium text-muted-foreground">Active Bots</p>
              <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-muted-foreground">
                <Activity size={16} />
              </div>
            </div>
            <h3 className="text-3xl font-display font-bold text-white tracking-tight">
              {stats?.activeBots}
            </h3>
            <div className="mt-2 text-xs font-medium text-muted-foreground">
              Across 3 active pairs
            </div>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium text-muted-foreground">Total Profit</p>
              <div className="w-8 h-8 rounded-full bg-success/10 flex items-center justify-center text-success">
                <TrendingUp size={16} />
              </div>
            </div>
            <h3 className="text-3xl font-display font-bold text-success tracking-tight">
              +{formatCurrency(stats?.totalProfit || 0)}
            </h3>
            <div className="mt-2 flex items-center text-xs font-medium text-success">
              <ArrowUpRight size={14} className="mr-1" />
              <span>+4.2% this week</span>
            </div>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium text-muted-foreground">Win Rate</p>
              <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-muted-foreground">
                <Percent size={16} />
              </div>
            </div>
            <h3 className="text-3xl font-display font-bold text-white tracking-tight">
              {stats?.winRate}%
            </h3>
            <div className="mt-2 text-xs font-medium text-muted-foreground">
              Last 30 days average
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Account Status */}
      <motion.div variants={itemVariants}>
        <Card className="p-0 overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center divide-y md:divide-y-0 md:divide-x divide-white/10 bg-white/[0.02]">
            <div className="flex items-center gap-3 p-4 md:p-6 flex-1">
              <span className="text-sm font-medium text-muted-foreground">Account Status:</span>
              <Badge variant={MOCK_USER_ACCOUNT.status === "Active" ? "approved" : "pending"}>
                {MOCK_USER_ACCOUNT.status}
              </Badge>
            </div>
            <div className="flex items-center gap-3 p-4 md:p-6 flex-1">
              <span className="text-sm font-medium text-muted-foreground">Access Level:</span>
              <Badge variant={MOCK_USER_ACCOUNT.accessLevel === "Premium" ? "pending" : "default"} className={MOCK_USER_ACCOUNT.accessLevel === "Premium" ? "border-primary/50 text-primary bg-primary/10 glow-primary" : ""}>
                {MOCK_USER_ACCOUNT.accessLevel}
              </Badge>
            </div>
            <div className="flex items-center gap-3 p-4 md:p-6 flex-1">
              <span className="text-sm font-medium text-muted-foreground">Active Bots:</span>
              <span className="text-base font-bold text-white">{MOCK_USER_ACCOUNT.activeBots}</span>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Bots Grid */}
      <motion.section variants={itemVariants}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-display font-bold text-white tracking-tight">Active Trading Bots</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bots?.map((bot) => (
            <Card key={bot.id} className="p-6 flex flex-col group hover:border-white/10">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-lg font-bold text-white group-hover:text-primary transition-colors">{bot.name}</h3>
                  <p className="text-sm text-muted-foreground font-medium">{bot.pair}</p>
                </div>
                <Badge variant={bot.status === "Active" ? "active" : "paused"}>
                  <Activity size={12} className="mr-1.5" />
                  {bot.status}
                </Badge>
              </div>

              <div className="h-24 w-full mt-2 mb-6 opacity-80 group-hover:opacity-100 transition-opacity">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={bot.chartData}>
                    <Tooltip 
                      cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
                      itemStyle={{ color: '#FF7A00' }}
                    />
                    <Bar 
                      dataKey="value" 
                      fill={bot.status === "Active" ? "hsl(var(--primary))" : "#6B7280"} 
                      radius={[4, 4, 0, 0]} 
                      barSize={16}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-auto pt-4 border-t border-white/5">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Profit</p>
                  <p className="text-sm font-bold text-success flex items-center">
                    <ArrowUpRight size={14} className="mr-0.5" />
                    {formatCurrency(bot.profit)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Win Rate</p>
                  <p className="text-sm font-bold text-white">{bot.winRate}%</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </motion.section>

      {/* Recent Activity */}
      <motion.section variants={itemVariants}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-display font-bold text-white tracking-tight">Recent Activity</h2>
        </div>
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-muted-foreground bg-white/[0.02] border-b border-white/5">
                <tr>
                  <th className="px-6 py-4 font-medium">Date/Time</th>
                  <th className="px-6 py-4 font-medium">Bot</th>
                  <th className="px-6 py-4 font-medium">Pair</th>
                  <th className="px-6 py-4 font-medium">Type</th>
                  <th className="px-6 py-4 font-medium">Amount</th>
                  <th className="px-6 py-4 font-medium text-right">P&L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {transactions?.map((tx) => (
                  <tr key={tx.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4 text-muted-foreground">{tx.date}</td>
                    <td className="px-6 py-4 text-white font-medium">{tx.bot}</td>
                    <td className="px-6 py-4 text-muted-foreground">{tx.pair}</td>
                    <td className="px-6 py-4">
                      <Badge variant={tx.type === "Buy" ? "active" : "paused"} className="bg-transparent border-0 px-0">
                        {tx.type === "Buy" ? <ArrowUpRight size={14} className="mr-1" /> : <ArrowDownRight size={14} className="mr-1" />}
                        {tx.type}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-white">{tx.amount}</td>
                    <td className={cn(
                      "px-6 py-4 text-right font-medium",
                      tx.pnl.startsWith('+') ? "text-success" : "text-destructive"
                    )}>
                      {tx.pnl}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </motion.section>

    </motion.div>
  );
}
