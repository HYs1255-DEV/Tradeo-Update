import { useAdminUsers, useAllWithdrawals, useAllBotRequests, useDeletionRequests, useAdminStats, useAdminBotInstances } from "@/hooks/use-dashboard-data";
import { Link } from "wouter";
import { formatCurrency, cn } from "@/lib/utils";
import { Users, ArrowDownCircle, Bot, Trash2, Bell, Activity, Settings, Layers, Wallet, Lock, BarChart2, ChevronRight, Shield } from "lucide-react";
import { motion } from "framer-motion";

const RL = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[9px] font-mono tracking-[0.28em] text-white/25 uppercase select-none">{children}</p>
);
const rise = (d = 0) => ({
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] as any, delay: d } },
});

export default function AdminDashboard() {
  const { data: users } = useAdminUsers();
  const { data: withdrawals } = useAllWithdrawals();
  const { data: botRequests } = useAllBotRequests();
  const { data: deletions } = useDeletionRequests();
  const { data: adminStats } = useAdminStats();
  const { data: botInstances } = useAdminBotInstances();

  const totalUsers = users?.length || 0;
  const activeUsers = users?.filter(u => u.status === "Active" || u.status === "VIP").length || 0;
  const pendingWithdrawals = withdrawals?.filter(w => w.status === "Pending" || w.status === "Submitted" || w.status === "Under Review").length || 0;
  const pendingBotRequests = botRequests?.filter(r => r.status === "Pending").length || 0;
  const pendingDeletions = deletions?.filter(d => d.status === "Pending").length || 0;
  const activeInstanceCount = adminStats?.activeInstances ?? botInstances?.filter((i: any) => i.status === "Active").length ?? 0;
  const totalWithdrawalAmount = withdrawals?.filter(w => ["Submitted", "Under Review", "Pending"].includes(w.status)).reduce((s, w) => s + w.amount, 0) || 0;
  const totalWithdrawalVolume = withdrawals?.filter(w => w.status === "Approved" || w.status === "Sent").reduce((s, w) => s + w.amount, 0) || 0;

  const recentWithdrawals = withdrawals?.filter(w => ["Submitted", "Under Review"].includes(w.status)).slice(0, 5) || [];
  const recentBotRequests = botRequests?.filter(r => r.status === "Pending").slice(0, 5) || [];

  const quickActions = [
    { label: "Review Withdrawals", href: "/admin/withdrawals", badge: pendingWithdrawals, accent: "text-yellow-400" },
    { label: "Review Bot Requests", href: "/admin/bot-requests", badge: pendingBotRequests, accent: "text-primary" },
    { label: "Manage Bot Instances", href: "/admin/bot-instances", badge: activeInstanceCount, accent: "text-emerald-400" },
    { label: "Deletion Requests", href: "/admin/deletions", badge: pendingDeletions, accent: "text-red-400" },
    { label: "Finance Ledger", href: "/admin/finance", badge: 0, accent: "text-white/40" },
    { label: "Notifications Center", href: "/admin/notifications-center", badge: 0, accent: "text-white/40" },
    { label: "Manage Users", href: "/admin/users", badge: 0, accent: "text-white/40" },
    { label: "Activity Log", href: "/admin/activity-log", badge: 0, accent: "text-white/40" },
    { label: "Market Control", href: "/admin/market-control", badge: 0, accent: "text-cyan-400" },
    { label: "Platform Settings", href: "/admin/settings", badge: 0, accent: "text-white/40" },
  ];

  return (
    <motion.div initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }} className="pb-16">
      {/* Header */}
      <motion.div variants={rise(0)} className="flex items-end justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Shield size={11} className="text-primary/70" />
            <RL>Admin Terminal</RL>
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight">System Overview</h1>
        </div>
        <p className="text-[9px] font-mono text-white/20">Platform management & control</p>
      </motion.div>

      {/* Stats */}
      <motion.div variants={rise(0.05)} className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Total Users", value: totalUsers, sub: `${activeUsers} active`, color: "text-white/80" },
          { label: "Active Instances", value: activeInstanceCount, sub: "running bots", color: "text-emerald-400" },
          { label: "Pending Withdrawals", value: pendingWithdrawals, sub: formatCurrency(totalWithdrawalAmount), color: pendingWithdrawals > 0 ? "text-yellow-400" : "text-white/40" },
          { label: "Pending Bot Req.", value: pendingBotRequests, sub: `${pendingDeletions} deletions`, color: pendingBotRequests > 0 ? "text-primary" : "text-white/40" },
        ].map(s => (
          <div key={s.label} className="stat-card p-5">
            <RL>{s.label}</RL>
            <p className={cn("text-3xl font-mono font-bold mt-2 tabular-nums", s.color)}>{s.value}</p>
            <p className="text-[9px] font-mono text-white/20 mt-1">{s.sub}</p>
          </div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Quick Actions */}
        <motion.div variants={rise(0.08)} className="glass-card overflow-hidden">
          <div className="px-5 py-4 border-b border-white/[0.055]">
            <RL>Quick Actions</RL>
          </div>
          <div className="p-2">
            {quickActions.map(a => (
              <Link key={a.href} href={a.href}>
                <div className="flex items-center justify-between px-3 py-3 hover:bg-white/[0.03] rounded-xl transition-colors cursor-pointer group">
                  <span className="text-sm text-white/50 group-hover:text-white/80 transition-colors">{a.label}</span>
                  <div className="flex items-center gap-2">
                    {a.badge > 0 && (
                      <span className={cn("text-[10px] font-mono font-bold px-2 py-0.5 rounded-full", a.accent, "bg-white/[0.04] border border-white/[0.06]")}>{a.badge}</span>
                    )}
                    <ChevronRight size={12} className="text-white/15 group-hover:text-primary/50 transition-colors" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </motion.div>

        {/* Right column: pending tables */}
        <motion.div variants={rise(0.1)} className="lg:col-span-2 space-y-5">
          {/* Pending Withdrawals */}
          <div className="glass-card overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.055] flex items-center justify-between">
              <RL>Pending Withdrawals</RL>
              <Link href="/admin/withdrawals">
                <span className="text-[9px] font-mono text-primary/50 hover:text-primary transition-colors cursor-pointer tracking-widest uppercase">View all →</span>
              </Link>
            </div>
            {recentWithdrawals.length === 0 ? (
              <div className="px-5 py-8 text-center text-[11px] text-white/15 font-mono">No pending withdrawals</div>
            ) : (
              <div className="p-3 space-y-1">
                {recentWithdrawals.map(w => (
                  <div key={w.id} className="flex items-center justify-between px-3 py-3 rounded-xl hover:bg-white/[0.025] transition-colors">
                    <div>
                      <p className="text-sm text-white/80">{w.userName}</p>
                      <p className="text-[10px] font-mono text-white/25">{w.method} · {w.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-mono font-bold text-white">{formatCurrency(w.amount)}</p>
                      <p className="text-[10px] font-mono text-yellow-400/60">{w.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pending Bot Requests */}
          <div className="glass-card overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.055] flex items-center justify-between">
              <RL>Pending Bot Requests</RL>
              <Link href="/admin/bot-requests">
                <span className="text-[9px] font-mono text-primary/50 hover:text-primary transition-colors cursor-pointer tracking-widest uppercase">View all →</span>
              </Link>
            </div>
            {recentBotRequests.length === 0 ? (
              <div className="px-5 py-8 text-center text-[11px] text-white/15 font-mono">No pending requests</div>
            ) : (
              <div className="p-3 space-y-1">
                {recentBotRequests.map(r => (
                  <div key={r.id} className="flex items-center justify-between px-3 py-3 rounded-xl hover:bg-white/[0.025] transition-colors">
                    <div>
                      <p className="text-sm text-white/80">{r.userName}</p>
                      <p className="text-[10px] font-mono text-white/25">{r.botName} · {r.requestDate}</p>
                    </div>
                    <span className="text-[10px] font-mono text-yellow-400/60">Pending</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Platform Wallet Stats */}
      {adminStats && (adminStats as any).platformTotalBalance !== undefined && (
        <motion.div variants={rise(0.12)} className="mt-5 glass-card overflow-hidden">
          <div className="px-5 py-4 border-b border-white/[0.055] flex items-center justify-between">
            <RL>Platform Wallet Totals</RL>
            <Link href="/admin/finance">
              <span className="text-[9px] font-mono text-primary/50 hover:text-primary transition-colors cursor-pointer tracking-widest uppercase">View ledger →</span>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-0">
            {[
              { label: "Available (all users)", value: formatCurrency((adminStats as any).platformAvailableBalance ?? 0), color: "text-white" },
              { label: "Locked (processing)", value: formatCurrency((adminStats as any).platformLockedBalance ?? 0), color: "text-yellow-400" },
              { label: "Total on platform", value: formatCurrency((adminStats as any).platformTotalBalance ?? 0), color: "text-white/60" },
            ].map((s, i) => (
              <div key={s.label} className={cn("px-6 py-5", i > 0 && "border-l border-white/[0.055]")}>
                <RL>{s.label}</RL>
                <p className={cn("text-xl font-mono font-bold mt-2", s.color)}>{s.value}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Platform Summary */}
      <motion.div variants={rise(0.14)} className="mt-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Withdrawal Volume", value: formatCurrency(totalWithdrawalVolume), color: "text-white/80" },
            { label: "Pending Value", value: formatCurrency(totalWithdrawalAmount), color: "text-yellow-400" },
            { label: "Bots Approved", value: botRequests?.filter(r => r.status === "Approved").length || 0, color: "text-emerald-400" },
            { label: "VIP Users", value: users?.filter(u => u.accessLevel === "VIP").length || 0, color: "text-primary" },
          ].map(s => (
            <div key={s.label} className="stat-card p-5">
              <RL>{s.label}</RL>
              <p className={cn("text-xl font-mono font-bold mt-2", s.color)}>{s.value}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
