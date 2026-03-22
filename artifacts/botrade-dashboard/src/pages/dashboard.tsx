import { motion } from "framer-motion";
import { Link } from "wouter";
import {
  useDashboardStats,
  useBotPortfolio,
  usePaymentRequests,
  useWithdrawalRequests,
  useBotAccessRequests,
  useUserDeletionRequests,
} from "@/hooks/use-dashboard-data";
import { Button } from "@/components/ui/core";
import { formatCurrency, cn } from "@/lib/utils";
import { Bot, Lock, TrendingUp, ChevronRight, AlertTriangle, CreditCard, Clock, ArrowRight } from "lucide-react";

const cv = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } };
const iv = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 340, damping: 30 } },
};

function Skeleton() {
  return (
    <div className="space-y-4 pb-12 animate-pulse">
      <div className="h-6 w-32 rounded bg-white/5" />
      <div className="h-44 w-full rounded-2xl bg-white/[0.03]" />
      <div className="grid grid-cols-3 gap-3">
        {[0, 1, 2].map(i => <div key={i} className="h-20 rounded-xl bg-white/[0.025]" />)}
      </div>
      <div className="h-6 w-40 rounded bg-white/5" />
      <div className="space-y-2">
        <div className="h-16 rounded-xl bg-white/[0.02]" />
        <div className="h-16 rounded-xl bg-white/[0.02]" />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: portfolio, isLoading: portLoading } = useBotPortfolio();
  const { data: paymentRequests } = usePaymentRequests();
  const { data: withdrawals } = useWithdrawalRequests();
  const { data: botRequests } = useBotAccessRequests();
  const { data: deletionRequests } = useUserDeletionRequests();

  if (statsLoading || portLoading) return <Skeleton />;

  const available  = stats?.availableBalance ?? 0;
  const locked     = stats?.lockedBalance ?? 0;
  const allocated  = stats?.totalAllocatedCapital ?? 0;
  const totalBal   = available + allocated + locked;
  const realized   = stats?.totalRealizedProfit ?? 0;
  const unrealized = stats?.totalUnrealizedProfit ?? 0;
  const activeBots = stats?.activeBots ?? 0;

  const freeP     = totalBal > 0 ? (available / totalBal) * 100 : 100;
  const deployedP = totalBal > 0 ? (allocated / totalBal) * 100 : 0;
  const lockedP   = totalBal > 0 ? (locked    / totalBal) * 100 : 0;

  // Alerts — only shown when there are real actionable items
  type Alert = { icon: React.ReactNode; label: string; sub: string; href?: string; btnLabel?: string };
  const alerts: Alert[] = [
    ...(paymentRequests ?? []).filter((r: any) => r.status === "AwaitingPayment").map((r: any): Alert => ({
      icon: <CreditCard size={12} />,
      label: `Payment instructions ready — ${r.botName}`,
      sub: `$${r.monthlyPrice}/mo · expires ${r.expiryDate}`,
      href: "/marketplace", btnLabel: "Confirm",
    })),
    ...(withdrawals ?? []).filter((r: any) => r.status === "Pending" || r.status === "UnderReview").map((r: any): Alert => ({
      icon: <Clock size={12} />,
      label: `Withdrawal ${r.id} under review`,
      sub: `${formatCurrency(r.amount)} · ${r.date}`,
      href: "/cash-out", btnLabel: "Track",
    })),
    ...(botRequests ?? []).filter((r: any) => r.status === "Pending").map((r: any): Alert => ({
      icon: <Bot size={12} />,
      label: `Bot access pending — ${r.botName}`,
      sub: "Awaiting admin approval",
    })),
    ...((portfolio ?? []) as any[]).filter((g) => g.pausedCount > 0 && g.totalCapital > 0).map((g: any): Alert => ({
      icon: <AlertTriangle size={12} />,
      label: `${g.name} — paused with capital deployed`,
      sub: `${formatCurrency(g.totalCapital)} idle`,
      href: "/my-bots", btnLabel: "Manage",
    })),
    ...(deletionRequests ?? []).filter((r: any) => r.status === "Pending").map((): Alert => ({
      icon: <AlertTriangle size={12} />,
      label: "Account deletion request pending",
      sub: "Under manual review",
    })),
  ];

  return (
    <motion.div variants={cv} initial="hidden" animate="show" className="space-y-5 pb-14">

      {/* Header */}
      <motion.div variants={iv}>
        <h1 className="text-2xl font-display font-bold text-white tracking-tight">Dashboard</h1>
      </motion.div>

      {/* ── Main Balance Block ─────────────────────────────────────────────── */}
      <motion.div variants={iv}>
        <div
          className="rounded-2xl border border-white/[0.07] p-6"
          style={{ background: "linear-gradient(135deg, rgba(255,122,0,0.05) 0%, rgba(10,13,26,0.98) 70%)" }}
        >
          {/* Label + variation */}
          <div className="flex items-center justify-between mb-1.5">
            <p className="text-[9px] font-semibold text-muted-foreground/40 uppercase tracking-[0.18em]">Total Balance</p>
            {realized !== 0 && (
              <span className={cn("text-[10px] font-mono font-bold", realized >= 0 ? "text-green-400/70" : "text-red-400/70")}>
                {realized >= 0 ? "+" : ""}{formatCurrency(realized)} realized
              </span>
            )}
          </div>

          {/* Big number */}
          <p className="text-5xl font-display font-bold tabular-nums mb-5" style={{ color: "#FF7A00" }}>
            {formatCurrency(totalBal)}
          </p>

          {/* Allocation bar */}
          <div className="flex h-1.5 rounded-full overflow-hidden bg-white/[0.05] mb-3">
            <div style={{ width: `${freeP}%`, background: "rgba(255,122,0,0.55)" }} className="h-full transition-all duration-700" />
            {deployedP > 0 && <div style={{ width: `${deployedP}%` }} className="h-full bg-blue-400/50" />}
            {lockedP  > 0 && <div style={{ width: `${lockedP}%`  }} className="h-full bg-yellow-400/50" />}
          </div>

          {/* Withdrawable + Invested labels */}
          <div className="flex items-center gap-6 text-[10px]">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full inline-block" style={{ background: "rgba(255,122,0,0.55)" }} />
              <span className="text-muted-foreground/40">Withdrawable</span>
              <span className="text-white/70 font-mono font-semibold ml-1">{formatCurrency(available)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-400/50 inline-block" />
              <span className="text-muted-foreground/40">Invested</span>
              <span className="text-white/70 font-mono font-semibold ml-1">{formatCurrency(allocated)}</span>
            </div>
            {locked > 0 && (
              <div className="flex items-center gap-1.5">
                <Lock size={9} className="text-yellow-400/50" />
                <span className="text-muted-foreground/40">Processing</span>
                <span className="text-yellow-400/70 font-mono font-semibold ml-1">{formatCurrency(locked)}</span>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* ── 3 KPIs ────────────────────────────────────────────────────────── */}
      <motion.div variants={iv} className="grid grid-cols-3 gap-3">
        {/* Active Bots */}
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
          <p className="text-[8px] font-semibold text-muted-foreground/40 uppercase tracking-widest mb-2">Active Bots</p>
          <p className={cn("text-2xl font-display font-bold", activeBots > 0 ? "text-primary" : "text-white/50")}>
            {activeBots}
          </p>
          {activeBots > 0 && (
            <p className="text-[9px] text-green-400/60 mt-1 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse inline-block" />
              Running
            </p>
          )}
        </div>

        {/* Realized P&L */}
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
          <p className="text-[8px] font-semibold text-muted-foreground/40 uppercase tracking-widest mb-2">Realized P&L</p>
          <p className={cn("text-2xl font-display font-bold font-mono", realized > 0 ? "text-green-400" : realized < 0 ? "text-red-400" : "text-white/50")}>
            {realized !== 0 ? `${realized > 0 ? "+" : ""}${formatCurrency(realized)}` : "—"}
          </p>
          <p className="text-[9px] text-muted-foreground/30 mt-1">Closed positions</p>
        </div>

        {/* Unrealized P&L */}
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
          <p className="text-[8px] font-semibold text-muted-foreground/40 uppercase tracking-widest mb-2">Unrealized P&L</p>
          <p className={cn("text-2xl font-display font-bold font-mono", unrealized > 0 ? "text-green-400/80" : unrealized < 0 ? "text-red-400" : "text-white/30")}>
            {unrealized !== 0 ? `${unrealized > 0 ? "+" : ""}${formatCurrency(unrealized)}` : "—"}
          </p>
          <p className="text-[9px] text-muted-foreground/30 mt-1">Open positions</p>
        </div>
      </motion.div>

      {/* ── Strategy Section ──────────────────────────────────────────────── */}
      {(portfolio ?? []).length > 0 && (
        <motion.div variants={iv}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-white/80 tracking-tight">My Strategies</h2>
            <Link href="/my-bots">
              <button className="flex items-center gap-1 text-[9px] font-semibold text-primary/50 hover:text-primary transition-colors uppercase tracking-wider">
                Manage all <ChevronRight size={9} />
              </button>
            </Link>
          </div>

          <div className="rounded-xl border border-white/[0.06] overflow-hidden divide-y divide-white/[0.05]">
            {(portfolio as any[]).map((group) => {
              const isActive    = group.activeCount > 0;
              const isPaused    = !isActive && group.pausedCount > 0;
              const pnlPos      = group.totalPnl >= 0;

              const statusLabel = isActive ? "Active" : isPaused ? "Paused" : "Closed";
              const statusColor = isActive
                ? "text-green-400"
                : isPaused
                ? "text-yellow-400"
                : "text-muted-foreground/35";

              return (
                <div key={group.id} className={cn(
                  "grid grid-cols-12 items-center gap-4 px-4 py-3.5 hover:bg-white/[0.02] transition-colors",
                  !isActive && !isPaused && "opacity-60 hover:opacity-80"
                )}>
                  {/* Name (col 4) */}
                  <div className="col-span-4 flex items-center gap-2.5 min-w-0">
                    <div className={cn("w-1.5 h-1.5 rounded-full shrink-0",
                      isActive ? "bg-green-400 animate-pulse" : isPaused ? "bg-yellow-400/70" : "bg-white/15"
                    )} />
                    <span className="text-sm font-semibold text-white truncate">{group.name}</span>
                  </div>

                  {/* Capital (col 2) */}
                  <div className="col-span-2">
                    <p className="text-[7px] text-muted-foreground/30 uppercase tracking-wider mb-0.5">Capital</p>
                    <p className="text-[11px] font-mono font-semibold text-white">
                      {group.totalCapital > 0 ? formatCurrency(group.totalCapital) : <span className="text-muted-foreground/30">—</span>}
                    </p>
                  </div>

                  {/* Total P&L (col 3) */}
                  <div className="col-span-3">
                    <p className="text-[7px] text-muted-foreground/30 uppercase tracking-wider mb-0.5">Total P&L</p>
                    <p className={cn("text-[11px] font-mono font-bold", pnlPos ? "text-green-400" : "text-red-400")}>
                      {pnlPos ? "+" : ""}{formatCurrency(group.totalPnl)}
                    </p>
                  </div>

                  {/* Status (col 2) */}
                  <div className="col-span-2">
                    <p className="text-[7px] text-muted-foreground/30 uppercase tracking-wider mb-0.5">Status</p>
                    <p className={cn("text-[11px] font-semibold", statusColor)}>{statusLabel}</p>
                  </div>

                  {/* Manage (col 1) */}
                  <div className="col-span-1 flex justify-end">
                    <Link href="/my-bots">
                      <button className="text-muted-foreground/25 hover:text-primary transition-colors">
                        <ChevronRight size={14} />
                      </button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* ── Alerts — only if real items ───────────────────────────────────── */}
      {alerts.length > 0 && (
        <motion.div variants={iv}>
          <div className="rounded-xl border border-yellow-500/12 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-yellow-500/10 flex items-center gap-2"
              style={{ background: "rgba(234,179,8,0.025)" }}>
              <AlertTriangle size={10} className="text-yellow-400/60" />
              <span className="text-[9px] font-bold text-yellow-400/60 uppercase tracking-wider">Action Required</span>
              <span className="ml-auto text-[8px] font-bold w-4 h-4 flex items-center justify-center rounded-full bg-yellow-500/15 text-yellow-400">
                {alerts.length}
              </span>
            </div>
            <div className="divide-y divide-white/[0.03]">
              {alerts.map((item, i) => (
                <div key={i} className="flex items-center gap-3 px-4 py-3">
                  <div className="text-yellow-400/50 shrink-0">{item.icon}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-semibold text-white/70 truncate">{item.label}</p>
                    <p className="text-[8px] text-muted-foreground/30 mt-0.5">{item.sub}</p>
                  </div>
                  {item.href && (
                    <Link href={item.href}>
                      <button className="flex items-center gap-0.5 text-[9px] font-bold text-primary/50 hover:text-primary transition-colors shrink-0">
                        {item.btnLabel ?? "View"} <ArrowRight size={9} />
                      </button>
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

    </motion.div>
  );
}
