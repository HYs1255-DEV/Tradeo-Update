import { motion } from "framer-motion";
import { useAdminUsers, useAllWithdrawals, useAllBotRequests, useDeletionRequests, useAdminStats, useAdminBotInstances } from "@/hooks/use-dashboard-data";
import { Card } from "@/components/ui/core";
import { Link } from "wouter";
import { Users, ArrowDownCircle, Bot, Trash2, ShieldAlert, Bell, Activity, Settings, TrendingUp, Clock, CheckCircle, Layers, Wallet, Lock, BarChart2 } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

const cv = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } };
const iv = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } } };

export default function AdminDashboard() {
  const { data: users } = useAdminUsers();
  const { data: withdrawals } = useAllWithdrawals();
  const { data: botRequests } = useAllBotRequests();
  const { data: deletions } = useDeletionRequests();
  const { data: adminStats } = useAdminStats();
  const { data: botInstances } = useAdminBotInstances();

  const totalUsers = users?.length || 0;
  const activeUsers = users?.filter(u => u.status === "Active" || u.status === "VIP").length || 0;
  const activeBots = users?.reduce((sum, u) => sum + u.activeBots, 0) || 0;
  const pendingWithdrawals = withdrawals?.filter(w => w.status === "Pending").length || 0;
  const pendingBotRequests = botRequests?.filter(r => r.status === "Pending").length || 0;
  const pendingDeletions = deletions?.filter(d => d.status === "Pending").length || 0;
  const totalWithdrawalAmount = withdrawals?.filter(w => w.status === "Pending").reduce((sum, w) => sum + w.amount, 0) || 0;

  const activeInstanceCount = adminStats?.activeInstances ?? botInstances?.filter((i: any) => i.status === "Active").length ?? 0;

  const statCards = [
    { label: "Total Users", value: totalUsers, icon: <Users size={18} />, color: "text-blue-400", bg: "bg-blue-500/10" },
    { label: "Active Users", value: activeUsers, icon: <TrendingUp size={18} />, color: "text-green-400", bg: "bg-green-500/10" },
    { label: "Active Instances", value: activeInstanceCount, icon: <Layers size={18} />, color: "text-primary", bg: "bg-primary/10" },
    { label: "Pending Withdrawals", value: pendingWithdrawals, icon: <Clock size={18} />, color: "text-yellow-400", bg: "bg-yellow-500/10" },
    { label: "Pending Bot Requests", value: pendingBotRequests, icon: <ArrowDownCircle size={18} />, color: "text-orange-400", bg: "bg-orange-500/10" },
    { label: "Deletion Requests", value: pendingDeletions, icon: <Trash2 size={18} />, color: "text-red-400", bg: "bg-red-500/10" },
    { label: "Notifications Today", value: adminStats?.notificationsToday ?? 0, icon: <Bell size={18} />, color: "text-purple-400", bg: "bg-purple-500/10" },
    { label: "System Status", value: "Online", icon: <Activity size={18} />, color: "text-green-400", bg: "bg-green-500/10" },
  ];

  const quickActions = [
    { label: "Review Withdrawals", href: "/admin/withdrawals", icon: <ArrowDownCircle size={16} />, badge: pendingWithdrawals },
    { label: "Review Bot Requests", href: "/admin/bot-requests", icon: <Bot size={16} />, badge: pendingBotRequests },
    { label: "Manage Bot Instances", href: "/admin/bot-instances", icon: <Layers size={16} />, badge: activeInstanceCount },
    { label: "Deletion Requests", href: "/admin/deletions", icon: <Trash2 size={16} />, badge: pendingDeletions },
    { label: "Finance Ledger", href: "/admin/finance", icon: <Wallet size={16} /> },
    { label: "Send Notification", href: "/admin/notifications-center", icon: <Bell size={16} /> },
    { label: "Manage Users", href: "/admin/users", icon: <Users size={16} /> },
    { label: "Activity Log", href: "/admin/activity-log", icon: <Activity size={16} /> },
    { label: "Admin Settings", href: "/admin/settings", icon: <Settings size={16} /> },
  ];

  const recentWithdrawals = withdrawals?.filter(w => w.status === "Pending").slice(0, 4) || [];
  const recentBotRequests = botRequests?.filter(r => r.status === "Pending").slice(0, 4) || [];

  return (
    <motion.div variants={cv} initial="hidden" animate="show" className="space-y-8 pb-12 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight flex items-center gap-3">
          <ShieldAlert className="text-primary w-7 h-7" /> Admin Dashboard
        </h1>
        <p className="text-muted-foreground mt-1">Overview of the Tradeo platform. Manage users, requests, and notifications.</p>
      </div>

      <motion.div variants={iv} className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {statCards.map(s => (
          <Card key={s.label} className="p-5 flex items-start gap-4">
            <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center flex-shrink-0 ${s.color}`}>{s.icon}</div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground mb-1 leading-tight">{s.label}</p>
              <p className={`text-2xl font-display font-bold ${s.color}`}>{s.value}</p>
            </div>
          </Card>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div variants={iv} className="lg:col-span-1">
          <Card className="p-5 h-full">
            <h2 className="text-sm font-semibold text-white mb-4">Quick Actions</h2>
            <div className="space-y-2">
              {quickActions.map(a => (
                <Link key={a.href} href={a.href}>
                  <div className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer group">
                    <div className="flex items-center gap-3 text-sm text-muted-foreground group-hover:text-white transition-colors">
                      <span className="text-primary">{a.icon}</span>
                      {a.label}
                    </div>
                    {a.badge ? <span className="bg-primary text-white text-xs font-bold px-2 py-0.5 rounded-full">{a.badge}</span> : null}
                  </div>
                </Link>
              ))}
            </div>
          </Card>
        </motion.div>

        <motion.div variants={iv} className="lg:col-span-2 space-y-6">
          <Card className="overflow-hidden">
            <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white flex items-center gap-2"><Clock size={15} className="text-yellow-400" /> Pending Withdrawals</h2>
              <Link href="/admin/withdrawals"><span className="text-xs text-primary hover:underline cursor-pointer">View all</span></Link>
            </div>
            {recentWithdrawals.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted-foreground"><CheckCircle size={20} className="mx-auto mb-2 text-green-400" />No pending withdrawals</div>
            ) : (
              <div className="divide-y divide-white/5">
                {recentWithdrawals.map(w => (
                  <div key={w.id} className="px-5 py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-white">{w.userName}</p>
                      <p className="text-xs text-muted-foreground">{w.method} · {w.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-white">${w.amount.toLocaleString()}</p>
                      <span className="text-xs text-yellow-400">Pending</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="overflow-hidden">
            <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white flex items-center gap-2"><Bot size={15} className="text-primary" /> Pending Bot Requests</h2>
              <Link href="/admin/bot-requests"><span className="text-xs text-primary hover:underline cursor-pointer">View all</span></Link>
            </div>
            {recentBotRequests.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted-foreground"><CheckCircle size={20} className="mx-auto mb-2 text-green-400" />No pending bot requests</div>
            ) : (
              <div className="divide-y divide-white/5">
                {recentBotRequests.map(r => (
                  <div key={r.id} className="px-5 py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-white">{r.userName}</p>
                      <p className="text-xs text-muted-foreground">{r.botName} · {r.requestDate}</p>
                    </div>
                    <span className="text-xs text-yellow-400">Pending</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </motion.div>
      </div>

      {/* Platform Wallet Stats */}
      {adminStats && (adminStats as any).platformTotalBalance !== undefined && (
        <motion.div variants={iv}>
          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <Wallet size={15} className="text-primary" /> Platform Wallet Totals
              </h2>
              <Link href="/admin/finance"><span className="text-xs text-primary hover:underline cursor-pointer">View ledger →</span></Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-primary/5 border border-primary/15">
                <div className="flex items-center gap-2 mb-2">
                  <Wallet size={13} className="text-primary" />
                  <p className="text-[10px] text-muted-foreground/60 uppercase tracking-widest font-semibold">Available (all users)</p>
                </div>
                <p className="text-xl font-display font-bold text-primary">{formatCurrency((adminStats as any).platformAvailableBalance ?? 0)}</p>
              </div>
              <div className="p-4 rounded-xl bg-yellow-500/5 border border-yellow-500/15">
                <div className="flex items-center gap-2 mb-2">
                  <Lock size={13} className="text-yellow-500/70" />
                  <p className="text-[10px] text-muted-foreground/60 uppercase tracking-widest font-semibold">Locked (processing)</p>
                </div>
                <p className="text-xl font-display font-bold text-yellow-400">{formatCurrency((adminStats as any).platformLockedBalance ?? 0)}</p>
              </div>
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                <div className="flex items-center gap-2 mb-2">
                  <BarChart2 size={13} className="text-muted-foreground/50" />
                  <p className="text-[10px] text-muted-foreground/60 uppercase tracking-widest font-semibold">Total on platform</p>
                </div>
                <p className="text-xl font-display font-bold text-white">{formatCurrency((adminStats as any).platformTotalBalance ?? 0)}</p>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      <motion.div variants={iv}>
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-white mb-3">Platform Summary</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            <div className="p-3 rounded-lg bg-white/[0.03] border border-white/5">
              <p className="text-muted-foreground text-xs mb-1">Total Withdrawal Volume</p>
              <p className="text-white font-semibold">${withdrawals?.filter(w => w.status === "Approved").reduce((s, w) => s + w.amount, 0).toLocaleString() || 0}</p>
            </div>
            <div className="p-3 rounded-lg bg-white/[0.03] border border-white/5">
              <p className="text-muted-foreground text-xs mb-1">Pending Value</p>
              <p className="text-yellow-400 font-semibold">${totalWithdrawalAmount.toLocaleString()}</p>
            </div>
            <div className="p-3 rounded-lg bg-white/[0.03] border border-white/5">
              <p className="text-muted-foreground text-xs mb-1">Bots Approved</p>
              <p className="text-white font-semibold">{botRequests?.filter(r => r.status === "Approved").length || 0}</p>
            </div>
            <div className="p-3 rounded-lg bg-white/[0.03] border border-white/5">
              <p className="text-muted-foreground text-xs mb-1">VIP Users</p>
              <p className="text-primary font-semibold">{users?.filter(u => u.accessLevel === "VIP").length || 0}</p>
            </div>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
