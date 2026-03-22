import { useAdminUsers, useAllWithdrawals, useAllBotRequests, useDeletionRequests, useAdminStats, useAdminBotInstances } from "@/hooks/use-dashboard-data";
import { Link } from "wouter";
import { formatCurrency } from "@/lib/utils";
import { Users, ArrowDownCircle, Bot, Trash2, Bell, Activity, Settings, Layers, Wallet, Lock, BarChart2, ChevronRight } from "lucide-react";

const RL = ({ children }: { children: React.ReactNode }) => (
  <span className="text-[9px] font-mono tracking-[0.28em] text-white/20 uppercase select-none">{children}</span>
);
const Hr = () => <div className="w-full h-px bg-white/[0.055]" />;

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
    { label: "Review Bot Requests", href: "/admin/bot-requests", badge: pendingBotRequests, accent: "text-orange-400" },
    { label: "Manage Bot Instances", href: "/admin/bot-instances", badge: activeInstanceCount, accent: "text-green-400" },
    { label: "Deletion Requests", href: "/admin/deletions", badge: pendingDeletions, accent: "text-red-400" },
    { label: "Finance Ledger", href: "/admin/finance", badge: 0, accent: "text-white/60" },
    { label: "Notifications Center", href: "/admin/notifications-center", badge: 0, accent: "text-white/60" },
    { label: "Manage Users", href: "/admin/users", badge: 0, accent: "text-white/60" },
    { label: "Activity Log", href: "/admin/activity-log", badge: 0, accent: "text-white/60" },
    { label: "Platform Settings", href: "/admin/settings", badge: 0, accent: "text-white/60" },
  ];

  return (
    <div className="pb-16">
      {/* Header */}
      <div className="px-6 pt-8 pb-6">
        <RL>Admin Terminal</RL>
        <h1 className="text-2xl font-bold text-white mt-2 tracking-tight">System Overview</h1>
        <p className="text-[11px] text-white/25 mt-1">Platform management, monitoring, and control.</p>
      </div>
      <Hr />

      {/* Stats strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4">
        {[
          { label: "Total Users", value: totalUsers, sub: `${activeUsers} active` },
          { label: "Active Instances", value: activeInstanceCount, sub: "running bots" },
          { label: "Pending Withdrawals", value: pendingWithdrawals, sub: formatCurrency(totalWithdrawalAmount) + " pending" },
          { label: "Pending Bot Req.", value: pendingBotRequests, sub: `${pendingDeletions} deletions` },
        ].map((s, i) => (
          <div key={s.label} className={`px-6 py-5 ${i > 0 ? "border-l border-white/[0.055]" : ""} ${i >= 2 ? "border-t border-white/[0.055]" : ""}`}>
            <RL>{s.label}</RL>
            <p className="text-3xl font-mono font-bold text-white mt-2">{s.value}</p>
            <p className="text-[10px] text-white/20 mt-1 font-mono">{s.sub}</p>
          </div>
        ))}
      </div>
      <Hr />

      <div className="grid grid-cols-1 lg:grid-cols-3">
        {/* Quick Actions */}
        <div className="border-r border-white/[0.055]">
          <div className="px-6 py-4 border-b border-white/[0.055]">
            <RL>Quick Actions</RL>
          </div>
          {quickActions.map((a, i) => (
            <Link key={a.href} href={a.href}>
              <div className={`flex items-center justify-between px-6 py-3.5 hover:bg-white/[0.02] transition-colors cursor-pointer group border-b border-white/[0.03]`}>
                <span className="text-sm text-white/50 group-hover:text-white/80 transition-colors">{a.label}</span>
                <div className="flex items-center gap-2">
                  {a.badge > 0 && (
                    <span className={`text-[10px] font-mono font-bold ${a.accent} bg-white/[0.04] px-2 py-0.5`}>{a.badge}</span>
                  )}
                  <ChevronRight size={12} className="text-white/15 group-hover:text-white/30 transition-colors" />
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Right column: pending tables */}
        <div className="lg:col-span-2 flex flex-col">
          {/* Pending Withdrawals */}
          <div className="border-b border-white/[0.055]">
            <div className="px-6 py-4 border-b border-white/[0.055] flex items-center justify-between">
              <RL>Pending Withdrawals</RL>
              <Link href="/admin/withdrawals">
                <span className="text-[10px] font-mono text-white/20 hover:text-white/50 transition-colors cursor-pointer tracking-widest uppercase">View all →</span>
              </Link>
            </div>
            {recentWithdrawals.length === 0 ? (
              <div className="px-6 py-8 text-center text-[11px] text-white/15 font-mono">No pending withdrawals</div>
            ) : (
              recentWithdrawals.map((w, i) => (
                <div key={w.id} className={`flex items-center justify-between px-6 py-3.5 ${i < recentWithdrawals.length - 1 ? "border-b border-white/[0.03]" : ""}`}>
                  <div>
                    <p className="text-sm text-white/80">{w.userName}</p>
                    <p className="text-[10px] font-mono text-white/25">{w.method} · {w.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-mono font-bold text-white">{formatCurrency(w.amount)}</p>
                    <p className="text-[10px] font-mono text-yellow-400/60">{w.status}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Pending Bot Requests */}
          <div>
            <div className="px-6 py-4 border-b border-white/[0.055] flex items-center justify-between">
              <RL>Pending Bot Requests</RL>
              <Link href="/admin/bot-requests">
                <span className="text-[10px] font-mono text-white/20 hover:text-white/50 transition-colors cursor-pointer tracking-widest uppercase">View all →</span>
              </Link>
            </div>
            {recentBotRequests.length === 0 ? (
              <div className="px-6 py-8 text-center text-[11px] text-white/15 font-mono">No pending requests</div>
            ) : (
              recentBotRequests.map((r, i) => (
                <div key={r.id} className={`flex items-center justify-between px-6 py-3.5 ${i < recentBotRequests.length - 1 ? "border-b border-white/[0.03]" : ""}`}>
                  <div>
                    <p className="text-sm text-white/80">{r.userName}</p>
                    <p className="text-[10px] font-mono text-white/25">{r.botName} · {r.requestDate}</p>
                  </div>
                  <span className="text-[10px] font-mono text-yellow-400/60">Pending</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
      <Hr />

      {/* Platform Wallet Stats */}
      {adminStats && (adminStats as any).platformTotalBalance !== undefined && (
        <>
          <div className="px-6 py-4 border-b border-white/[0.055] flex items-center justify-between">
            <RL>Platform Wallet Totals</RL>
            <Link href="/admin/finance">
              <span className="text-[10px] font-mono text-white/20 hover:text-white/50 transition-colors cursor-pointer tracking-widest uppercase">View ledger →</span>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3">
            {[
              { label: "Available (all users)", value: formatCurrency((adminStats as any).platformAvailableBalance ?? 0), color: "text-white" },
              { label: "Locked (processing)", value: formatCurrency((adminStats as any).platformLockedBalance ?? 0), color: "text-yellow-400" },
              { label: "Total on platform", value: formatCurrency((adminStats as any).platformTotalBalance ?? 0), color: "text-white/60" },
            ].map((s, i) => (
              <div key={s.label} className={`px-6 py-5 ${i > 0 ? "border-l border-white/[0.055]" : ""}`}>
                <RL>{s.label}</RL>
                <p className={`text-xl font-mono font-bold mt-2 ${s.color}`}>{s.value}</p>
              </div>
            ))}
          </div>
          <Hr />
        </>
      )}

      {/* Platform Summary */}
      <div className="px-6 py-4 border-b border-white/[0.055]">
        <RL>Platform Summary</RL>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4">
        {[
          { label: "Withdrawal Volume", value: formatCurrency(totalWithdrawalVolume), color: "text-white" },
          { label: "Pending Value", value: formatCurrency(totalWithdrawalAmount), color: "text-yellow-400" },
          { label: "Bots Approved", value: botRequests?.filter(r => r.status === "Approved").length || 0, color: "text-white" },
          { label: "VIP Users", value: users?.filter(u => u.accessLevel === "VIP").length || 0, color: "text-white" },
        ].map((s, i) => (
          <div key={s.label} className={`px-6 py-5 ${i > 0 ? "border-l border-white/[0.055]" : ""}`}>
            <RL>{s.label}</RL>
            <p className={`text-xl font-mono font-bold mt-2 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>
      <Hr />
    </div>
  );
}
