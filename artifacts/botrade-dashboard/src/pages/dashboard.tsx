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
import { Wallet, Activity, TrendingUp, Percent, ArrowUpRight, ArrowDownRight, ShieldCheck, CheckCircle2, Signal } from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.09 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.23, 1, 0.32, 1] } }
};

function StatCardSkeleton() {
  return (
    <div className="rounded-2xl card-premium p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="skeleton h-3 w-24 rounded" />
        <div className="skeleton w-8 h-8 rounded-full" />
      </div>
      <div className="skeleton h-8 w-32 rounded mb-2" />
      <div className="skeleton h-3 w-20 rounded" />
    </div>
  );
}

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: bots, isLoading: botsLoading } = useTradingBots();
  const { data: transactions, isLoading: txLoading } = useTransactions();

  if (statsLoading || botsLoading || txLoading) {
    return (
      <div className="space-y-8 pb-12">
        <div className="flex items-center justify-between">
          <div className="skeleton h-8 w-40 rounded" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0,1,2,3].map(i => <StatCardSkeleton key={i} />)}
        </div>
        <div className="skeleton h-16 w-full rounded-2xl" />
        <div className="skeleton h-48 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-14"
    >
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground/60 mt-1 tracking-wide">Private Client Terminal</p>
        </div>
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/[0.06] bg-white/[0.02]">
          <Signal size={12} className="text-success" style={{ filter: "drop-shadow(0 0 4px rgba(16,185,129,0.6))" }} />
          <span className="text-[11px] text-muted-foreground/60 font-mono tracking-widest uppercase">System Online</span>
        </div>
      </motion.div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div variants={itemVariants}>
          <Card className="p-6 relative overflow-hidden group cursor-default">
            <div className="absolute inset-0 pointer-events-none rounded-2xl"
              style={{ background: "radial-gradient(ellipse at 80% 20%, rgba(255,122,0,0.07) 0%, transparent 60%)" }} />
            <div className="flex items-center justify-between mb-5">
              <p className="text-xs font-semibold text-muted-foreground/60 uppercase tracking-widest">Total Balance</p>
              <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/15 flex items-center justify-center text-primary"
                style={{ boxShadow: "0 0 16px rgba(255,122,0,0.12)" }}>
                <Wallet size={15} />
              </div>
            </div>
            <h3 className="text-2xl font-display font-bold text-primary tracking-tight">
              {formatCurrency(stats?.balance || 0)}
            </h3>
            <div className="mt-2.5 flex items-center text-xs font-medium text-success">
              <ArrowUpRight size={13} className="mr-1" />
              <span>+12.5%</span>
              <span className="text-muted-foreground/50 ml-2">from last month</span>
            </div>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="p-6 relative overflow-hidden cursor-default">
            <div className="flex items-center justify-between mb-5">
              <p className="text-xs font-semibold text-muted-foreground/60 uppercase tracking-widest">Active Bots</p>
              <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center text-muted-foreground">
                <Activity size={15} />
              </div>
            </div>
            <h3 className="text-2xl font-display font-bold text-white tracking-tight">
              {stats?.activeBots}
            </h3>
            <div className="mt-2.5 text-xs font-medium text-muted-foreground/50 tracking-wide">
              Across 3 active pairs
            </div>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="p-6 relative overflow-hidden cursor-default">
            <div className="absolute inset-0 pointer-events-none rounded-2xl"
              style={{ background: "radial-gradient(ellipse at 80% 20%, rgba(16,185,129,0.05) 0%, transparent 60%)" }} />
            <div className="flex items-center justify-between mb-5">
              <p className="text-xs font-semibold text-muted-foreground/60 uppercase tracking-widest">Total Profit</p>
              <div className="w-9 h-9 rounded-xl bg-success/10 border border-success/15 flex items-center justify-center text-success"
                style={{ boxShadow: "0 0 16px rgba(16,185,129,0.12)" }}>
                <TrendingUp size={15} />
              </div>
            </div>
            <h3 className="text-2xl font-display font-bold text-success tracking-tight">
              +{formatCurrency(stats?.totalProfit || 0)}
            </h3>
            <div className="mt-2.5 flex items-center text-xs font-medium text-success/70">
              <ArrowUpRight size={13} className="mr-1" />
              <span>+4.2% this week</span>
            </div>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="p-6 relative overflow-hidden cursor-default">
            <div className="flex items-center justify-between mb-5">
              <p className="text-xs font-semibold text-muted-foreground/60 uppercase tracking-widest">Win Rate</p>
              <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center text-muted-foreground">
                <Percent size={15} />
              </div>
            </div>
            <h3 className="text-2xl font-display font-bold text-white tracking-tight">
              {stats?.winRate}%
            </h3>
            <div className="mt-2.5 text-xs font-medium text-muted-foreground/50 tracking-wide">
              Last 30 days average
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Account Status Bar */}
      <motion.div variants={itemVariants}>
        <Card className="p-0 overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center divide-y md:divide-y-0 md:divide-x divide-white/[0.05]">
            <div className="flex items-center gap-3 p-4 md:px-6 flex-1">
              <span className="text-xs font-semibold text-muted-foreground/50 uppercase tracking-widest">Account Status</span>
              <Badge variant={MOCK_USER_ACCOUNT.status === "Active" ? "approved" : "pending"}>
                <CheckCircle2 size={10} className="mr-1.5" />
                {MOCK_USER_ACCOUNT.status}
              </Badge>
            </div>
            <div className="flex items-center gap-3 p-4 md:px-6 flex-1">
              <span className="text-xs font-semibold text-muted-foreground/50 uppercase tracking-widest">Access Level</span>
              <Badge variant="vip">
                {MOCK_USER_ACCOUNT.accessLevel}
              </Badge>
            </div>
            <div className="flex items-center gap-3 p-4 md:px-6 flex-1">
              <span className="text-xs font-semibold text-muted-foreground/50 uppercase tracking-widest">Active Bots</span>
              <span className="text-base font-bold text-white">{MOCK_USER_ACCOUNT.activeBots}</span>
            </div>
            <div className="flex items-center gap-3 p-4 md:px-6 flex-1">
              <ShieldCheck size={13} className="text-success" style={{ filter: "drop-shadow(0 0 4px rgba(16,185,129,0.5))" }} />
              <span className="text-xs font-semibold text-muted-foreground/50 uppercase tracking-widest">Manual Approval</span>
              <span className="text-xs text-success/80 font-mono ml-auto tracking-wider">VERIFIED</span>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Bots Grid */}
      <motion.section variants={itemVariants}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-display font-bold text-white tracking-tight">Active Trading Bots</h2>
            <p className="text-xs text-muted-foreground/50 mt-0.5 tracking-wide">Internal review only</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {bots?.map((bot, i) => (
            <motion.div
              key={bot.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
            >
              <Card className="p-6 flex flex-col group cursor-default">
                <div className="flex justify-between items-start mb-5">
                  <div>
                    <h3 className="text-base font-bold text-white group-hover:text-primary transition-colors duration-300 tracking-tight">{bot.name}</h3>
                    <p className="text-xs text-muted-foreground/60 font-medium mt-0.5 tracking-widest uppercase">{bot.pair}</p>
                  </div>
                  <Badge variant={bot.status === "Active" ? "active" : "paused"}>
                    <Activity size={10} className="mr-1.5" />
                    {bot.status}
                  </Badge>
                </div>

                <div className="h-20 w-full mt-2 mb-5 opacity-70 group-hover:opacity-100 transition-opacity duration-500">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={bot.chartData}>
                      <Tooltip 
                        cursor={{ fill: 'rgba(255, 255, 255, 0.03)' }}
                        contentStyle={{ backgroundColor: '#0F1320', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '10px', color: '#EDEDF0', fontSize: '12px' }}
                        itemStyle={{ color: '#FF7A00' }}
                      />
                      <Bar 
                        dataKey="value" 
                        fill={bot.status === "Active" ? "rgba(255,122,0,0.85)" : "rgba(255,255,255,0.1)"} 
                        radius={[3, 3, 0, 0]} 
                        barSize={14}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/[0.04]">
                  <div>
                    <p className="text-[10px] text-muted-foreground/50 uppercase tracking-widest mb-1.5 font-semibold">Profit</p>
                    <p className="text-sm font-bold text-success flex items-center">
                      <ArrowUpRight size={13} className="mr-0.5" />
                      {formatCurrency(bot.profit)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground/50 uppercase tracking-widest mb-1.5 font-semibold">Win Rate</p>
                    <p className="text-sm font-bold text-white">{bot.winRate}%</p>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Recent Activity */}
      <motion.section variants={itemVariants}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-display font-bold text-white tracking-tight">Recent Activity</h2>
            <p className="text-xs text-muted-foreground/50 mt-0.5 tracking-wide">Restricted access log</p>
          </div>
        </div>
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground/50 border-b border-white/[0.05]">
                <tr style={{ background: "linear-gradient(90deg, rgba(255,255,255,0.015) 0%, transparent 100%)" }}>
                  <th className="px-6 py-4 font-semibold">Date/Time</th>
                  <th className="px-6 py-4 font-semibold">Bot</th>
                  <th className="px-6 py-4 font-semibold">Pair</th>
                  <th className="px-6 py-4 font-semibold">Type</th>
                  <th className="px-6 py-4 font-semibold">Amount</th>
                  <th className="px-6 py-4 font-semibold text-right">P&L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {transactions?.map((tx) => (
                  <tr key={tx.id} className="table-row-premium transition-all duration-250">
                    <td className="px-6 py-4 text-muted-foreground/50 font-mono text-xs">{tx.date}</td>
                    <td className="px-6 py-4 text-white/90 font-medium tracking-tight">{tx.bot}</td>
                    <td className="px-6 py-4 text-muted-foreground/50 font-mono text-xs tracking-wider">{tx.pair}</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "inline-flex items-center gap-1 text-xs font-semibold tracking-wide",
                        tx.type === "Buy" ? "text-success" : "text-destructive"
                      )}>
                        {tx.type === "Buy" ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                        {tx.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-white/80 font-mono text-xs">{tx.amount}</td>
                    <td className={cn(
                      "px-6 py-4 text-right font-bold font-mono text-xs",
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
