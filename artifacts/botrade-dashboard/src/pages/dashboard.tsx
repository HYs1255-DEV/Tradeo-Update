import { motion } from "framer-motion";
import { BarChart, Bar, ResponsiveContainer, Tooltip, Cell, LinearGradient, defs } from "recharts";
import { 
  useDashboardStats, 
  useTradingBots, 
  useTransactions,
  useUserProfile,
} from "@/hooks/use-dashboard-data";
import { Card, Badge } from "@/components/ui/core";
import { TiltCard } from "@/components/ui/tilt-card";
import { useCountUp } from "@/hooks/use-count-up";
import { formatCurrency, cn } from "@/lib/utils";
import { Wallet, Activity, TrendingUp, Percent, ArrowUpRight, ArrowDownRight, ShieldCheck, CheckCircle2, Signal } from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.23, 1, 0.32, 1] } }
};

function StatCardSkeleton() {
  return (
    <div className="rounded-2xl card-premium p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="skeleton h-2.5 w-28 rounded" />
        <div className="skeleton w-9 h-9 rounded-xl" />
      </div>
      <div className="skeleton h-7 w-36 rounded mb-3" />
      <div className="skeleton h-2.5 w-24 rounded" />
    </div>
  );
}

function GradientBar({ data, activeColor }: { data: { value: number }[]; activeColor: string }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} barCategoryGap="25%">
        <defs>
          <linearGradient id={`grad-${activeColor.replace("#","")}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={activeColor} stopOpacity={0.9} />
            <stop offset="100%" stopColor={activeColor} stopOpacity={0.25} />
          </linearGradient>
        </defs>
        <Tooltip
          cursor={{ fill: "rgba(255, 255, 255, 0.03)", radius: 4 }}
          contentStyle={{
            backgroundColor: "#0F1320",
            borderColor: "rgba(255,255,255,0.07)",
            borderRadius: "10px",
            color: "#EDEDF0",
            fontSize: "11px",
            padding: "6px 12px",
          }}
          itemStyle={{ color: activeColor }}
        />
        <Bar
          dataKey="value"
          fill={`url(#grad-${activeColor.replace("#","")})`}
          radius={[3, 3, 0, 0]}
          barSize={13}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: bots, isLoading: botsLoading } = useTradingBots();
  const { data: transactions, isLoading: txLoading } = useTransactions();
  const { data: profile } = useUserProfile();

  const balanceCount = useCountUp(stats?.balance || 0, 1600, 200);
  const profitCount  = useCountUp(stats?.totalProfit || 0, 1400, 350);
  const winRateCount = useCountUp(stats?.winRate || 0, 1200, 500);
  const botsCount    = useCountUp(stats?.activeBots || 0, 900, 150);

  if (statsLoading || botsLoading || txLoading) {
    return (
      <div className="space-y-8 pb-12">
        <div className="skeleton h-8 w-40 rounded mb-2" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map(i => <StatCardSkeleton key={i} />)}
        </div>
        <div className="skeleton h-14 w-full rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[0, 1, 2].map(i => <div key={i} className="skeleton h-52 rounded-2xl" />)}
        </div>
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
      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">Dashboard</h1>
          <p className="text-xs text-muted-foreground/50 mt-1 tracking-widest uppercase font-medium">Private Client Terminal</p>
        </div>
        <div className="hidden sm:flex items-center gap-6">
          <div className="flex items-center gap-2 text-[10px] font-mono tracking-[0.12em] text-muted-foreground/35 uppercase">
            <Signal size={11} className="text-success/60" style={{ filter: "drop-shadow(0 0 5px rgba(16,185,129,0.6))" }} />
            System Operational
          </div>
          <div className="flex items-center gap-2 text-[10px] font-mono tracking-[0.12em] text-muted-foreground/35 uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-success/60 inline-block" style={{ boxShadow: "0 0 5px rgba(16,185,129,0.6)" }} />
            Latency: 12ms
          </div>
        </div>
      </motion.div>

      {/* Hero Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tilt-perspective">

        <motion.div variants={itemVariants}>
          <TiltCard className="p-6 hero-card-balance" intensity={5}>
            <div className="flex items-center justify-between mb-5">
              <p className="text-[10px] font-semibold text-muted-foreground/55 uppercase tracking-widest">Total Balance</p>
              <div className="w-9 h-9 rounded-xl bg-primary/12 border border-primary/18 flex items-center justify-center text-primary"
                style={{ boxShadow: "0 0 18px rgba(255,122,0,0.15)" }}>
                <Wallet size={15} />
              </div>
            </div>
            <h3 className="text-2xl font-display font-bold tracking-tight value-glow-primary" style={{ color: "#FF7A00" }}>
              ${balanceCount.toLocaleString()}
            </h3>
            <div className="mt-2.5 flex items-center text-xs font-medium text-success/80">
              <ArrowUpRight size={13} className="mr-1" />
              <span>+12.5%</span>
              <span className="text-muted-foreground/40 ml-2">from last month</span>
            </div>
          </TiltCard>
        </motion.div>

        <motion.div variants={itemVariants}>
          <TiltCard className="p-6" intensity={5}>
            <div className="flex items-center justify-between mb-5">
              <p className="text-[10px] font-semibold text-muted-foreground/55 uppercase tracking-widest">Active Bots</p>
              <div className="w-9 h-9 rounded-xl bg-white/[0.05] border border-white/[0.07] flex items-center justify-center text-muted-foreground">
                <Activity size={15} />
              </div>
            </div>
            <h3 className="text-2xl font-display font-bold text-white tracking-tight">{botsCount}</h3>
            <div className="mt-2.5 text-xs font-medium text-muted-foreground/45 tracking-wide">
              Across 3 active pairs
            </div>
          </TiltCard>
        </motion.div>

        <motion.div variants={itemVariants}>
          <TiltCard className="p-6 hero-card-profit" intensity={5}>
            <div className="flex items-center justify-between mb-5">
              <p className="text-[10px] font-semibold text-muted-foreground/55 uppercase tracking-widest">Total Profit</p>
              <div className="w-9 h-9 rounded-xl bg-success/10 border border-success/18 flex items-center justify-center text-success"
                style={{ boxShadow: "0 0 18px rgba(16,185,129,0.14)" }}>
                <TrendingUp size={15} />
              </div>
            </div>
            <h3 className="text-2xl font-display font-bold tracking-tight profit-glow" style={{ color: "#10B981" }}>
              +${profitCount.toLocaleString()}
            </h3>
            <div className="mt-2.5 flex items-center text-xs font-medium text-success/60">
              <ArrowUpRight size={13} className="mr-1" />
              <span>+4.2% this week</span>
            </div>
          </TiltCard>
        </motion.div>

        <motion.div variants={itemVariants}>
          <TiltCard className="p-6" intensity={5}>
            <div className="flex items-center justify-between mb-5">
              <p className="text-[10px] font-semibold text-muted-foreground/55 uppercase tracking-widest">Win Rate</p>
              <div className="w-9 h-9 rounded-xl bg-white/[0.05] border border-white/[0.07] flex items-center justify-center text-muted-foreground">
                <Percent size={15} />
              </div>
            </div>
            <h3 className="text-2xl font-display font-bold text-white tracking-tight">{winRateCount}%</h3>
            <div className="mt-2.5 text-xs font-medium text-muted-foreground/45 tracking-wide">
              Last 30 days average
            </div>
          </TiltCard>
        </motion.div>
      </div>

      {/* Account Status Bar */}
      <motion.div variants={itemVariants}>
        <Card className="p-0 overflow-hidden system-edge-top">
          <div className="flex flex-col md:flex-row md:items-center divide-y md:divide-y-0 md:divide-x divide-white/[0.04]">
            <div className="flex items-center gap-3 p-4 md:px-6 flex-1">
              <span className="text-[10px] font-semibold text-muted-foreground/45 uppercase tracking-widest">Account Status</span>
              <Badge variant={(profile?.status ?? "Active") === "Active" ? "approved" : "pending"}>
                <CheckCircle2 size={10} className="mr-1.5" />
                {profile?.status ?? "Active"}
              </Badge>
            </div>
            <div className="flex items-center gap-3 p-4 md:px-6 flex-1">
              <span className="text-[10px] font-semibold text-muted-foreground/45 uppercase tracking-widest">Access Level</span>
              <Badge variant="vip">{profile?.accessLevel ?? "Standard"}</Badge>
            </div>
            <div className="flex items-center gap-3 p-4 md:px-6 flex-1">
              <span className="text-[10px] font-semibold text-muted-foreground/45 uppercase tracking-widest">Active Bots</span>
              <span className="text-base font-bold text-white">{stats?.activeBots ?? 0}</span>
            </div>
            <div className="flex items-center gap-3 p-4 md:px-6 flex-1">
              <ShieldCheck size={13} className="text-success" style={{ filter: "drop-shadow(0 0 5px rgba(16,185,129,0.5))" }} />
              <span className="text-[10px] font-semibold text-muted-foreground/45 uppercase tracking-widest">Manual Review</span>
              <span className="text-[10px] text-success/70 font-mono ml-auto tracking-widest">VERIFIED</span>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Bots Grid */}
      <motion.section variants={itemVariants}>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-display font-bold text-white tracking-tight">Active Trading Bots</h2>
            <p className="text-[10px] text-muted-foreground/40 mt-0.5 tracking-widest uppercase">Internal review only</p>
          </div>
        </div>
        <div className="sep-animated mb-5" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 tilt-perspective">
          {bots?.map((bot, i) => (
            <motion.div
              key={bot.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, duration: 0.52, ease: [0.23, 1, 0.32, 1] }}
            >
              <TiltCard className="p-6 flex flex-col" intensity={4}>
                <div className="flex justify-between items-start mb-5">
                  <div>
                    <h3 className="text-base font-bold text-white tracking-tight group-hover:text-primary transition-colors duration-300">{bot.name}</h3>
                    <p className="text-[10px] text-muted-foreground/50 font-medium mt-0.5 tracking-widest uppercase">{bot.pair}</p>
                  </div>
                  <Badge variant={bot.status === "Active" ? "active" : "paused"}>
                    <Activity size={10} className="mr-1.5" />
                    {bot.status}
                  </Badge>
                </div>

                <div className="h-20 w-full mb-5 opacity-75 hover:opacity-100 transition-opacity duration-500">
                  <GradientBar
                    data={bot.chartData}
                    activeColor={bot.status === "Active" ? "#FF7A00" : "#374151"}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/[0.04]">
                  <div>
                    <p className="text-[9px] text-muted-foreground/40 uppercase tracking-widest mb-1.5 font-semibold">Profit</p>
                    <p className={cn("text-sm font-bold flex items-center", bot.status === "Active" ? "profit-glow text-success" : "text-muted-foreground")}>
                      <ArrowUpRight size={13} className="mr-0.5" />
                      {formatCurrency(bot.profit)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[9px] text-muted-foreground/40 uppercase tracking-widest mb-1.5 font-semibold">Win Rate</p>
                    <p className="text-sm font-bold text-white">{bot.winRate}%</p>
                  </div>
                </div>
              </TiltCard>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Recent Activity */}
      <motion.section variants={itemVariants}>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-display font-bold text-white tracking-tight">Recent Activity</h2>
            <p className="text-[10px] text-muted-foreground/40 mt-0.5 tracking-widest uppercase">Restricted access log</p>
          </div>
        </div>
        <div className="sep-animated mb-5" />
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground/40 border-b border-white/[0.04]">
                <tr style={{ background: "linear-gradient(90deg, rgba(255,255,255,0.015) 0%, transparent 100%)" }}>
                  <th className="px-6 py-4 font-semibold">Date/Time</th>
                  <th className="px-6 py-4 font-semibold">Bot</th>
                  <th className="px-6 py-4 font-semibold">Pair</th>
                  <th className="px-6 py-4 font-semibold">Type</th>
                  <th className="px-6 py-4 font-semibold">Amount</th>
                  <th className="px-6 py-4 font-semibold text-right">P&L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.035]">
                {transactions?.map((tx, i) => (
                  <motion.tr
                    key={tx.id}
                    className="table-row-premium"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04, duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
                  >
                    <td className="px-6 py-4 text-muted-foreground/45 font-mono text-[11px] tracking-wide">{tx.date}</td>
                    <td className="px-6 py-4 text-white/88 font-medium tracking-tight text-sm">{tx.bot}</td>
                    <td className="px-6 py-4 text-muted-foreground/45 font-mono text-[11px] tracking-widest">{tx.pair}</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "inline-flex items-center gap-1 text-[11px] font-semibold tracking-wide",
                        tx.type === "Buy" ? "text-success/90" : "text-destructive/90"
                      )}>
                        {tx.type === "Buy" ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                        {tx.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-white/70 font-mono text-[11px]">{tx.amount}</td>
                    <td className={cn(
                      "px-6 py-4 text-right font-bold font-mono text-[11px] tracking-wide",
                      tx.pnl.startsWith("+") ? "text-success profit-glow" : "text-destructive"
                    )}>
                      {tx.pnl}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </motion.section>
    </motion.div>
  );
}
