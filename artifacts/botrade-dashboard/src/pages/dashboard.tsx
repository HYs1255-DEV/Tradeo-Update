import { motion } from "framer-motion";
import { Link } from "wouter";
import {
  useDashboardStats,
  useBotPortfolio,
  useUserProfile,
  usePaymentRequests,
  useWithdrawalRequests,
  useBotAccessRequests,
  useUserDeletionRequests,
} from "@/hooks/use-dashboard-data";
import { Button } from "@/components/ui/core";
import { formatCurrency, cn } from "@/lib/utils";
import {
  Lock, Bot, ShieldCheck, Signal, AlertTriangle, CreditCard,
  ArrowRight, Clock, ChevronRight, Zap,
} from "lucide-react";

// ─── Animation ─────────────────────────────────────────────────────────────────
const cv = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const iv = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 340, damping: 30 } },
};

// ─── Constants ─────────────────────────────────────────────────────────────────
const RISK_COLOR: Record<string, string> = { Low: "text-green-400", Medium: "text-yellow-400", High: "text-red-400" };
const RISK_BG: Record<string, string> = {
  Low: "bg-green-500/[0.08] border-green-500/20",
  Medium: "bg-yellow-500/[0.08] border-yellow-500/20",
  High: "bg-red-500/[0.08] border-red-500/20",
};

// ─── Skeleton ──────────────────────────────────────────────────────────────────
function DashboardSkeleton() {
  return (
    <div className="space-y-4 pb-12 animate-pulse">
      <div className="h-6 w-32 rounded bg-white/5" />
      <div className="h-52 w-full rounded-2xl bg-white/[0.03]" />
      <div className="h-11 w-full rounded-xl bg-white/[0.025]" />
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2 h-64 rounded-xl bg-white/[0.02]" />
        <div className="h-64 rounded-xl bg-white/[0.02]" />
      </div>
    </div>
  );
}

// ─── Main Dashboard ────────────────────────────────────────────────────────────
export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: portfolio, isLoading: portLoading } = useBotPortfolio();
  const { data: profile } = useUserProfile();
  const { data: paymentRequests } = usePaymentRequests();
  const { data: withdrawals } = useWithdrawalRequests();
  const { data: botRequests } = useBotAccessRequests();
  const { data: userDeletionRequests } = useUserDeletionRequests();

  if (statsLoading || portLoading) return <DashboardSkeleton />;

  // ─── Core financials ───────────────────────────────────────────────────────
  const available   = stats?.availableBalance ?? 0;
  const locked      = stats?.lockedBalance ?? 0;
  const allocated   = stats?.totalAllocatedCapital ?? 0;
  const totalBal    = available + allocated + locked;
  const realizedPnl = stats?.totalRealizedProfit ?? 0;
  const unrealized  = stats?.totalUnrealizedProfit ?? 0;
  const activeBots  = stats?.activeBots ?? 0;

  // Allocation bar %
  const freeP     = totalBal > 0 ? (available  / totalBal) * 100 : 100;
  const deployedP = totalBal > 0 ? (allocated  / totalBal) * 100 : 0;
  const lockedP   = totalBal > 0 ? (locked     / totalBal) * 100 : 0;
  const deployedPct = Math.round(deployedP);

  // ─── Attention items (only real, non-empty) ────────────────────────────────
  type Attn = { icon: React.ReactNode; label: string; sub: string; badge: string; badgeColor: string; href?: string; btnLabel?: string };
  const awaitingPay   = (paymentRequests ?? []).filter((r: any) => r.status === "AwaitingPayment");
  const pendingWd     = (withdrawals ?? []).filter((r: any) => r.status === "Pending" || r.status === "UnderReview");
  const pendingBot    = (botRequests ?? []).filter((r: any) => r.status === "Pending");
  const pausedCap     = (portfolio ?? []).filter((g: any) => g.pausedCount > 0 && g.totalCapital > 0);
  const pendingDel    = (userDeletionRequests ?? []).filter((r: any) => r.status === "Pending");

  const alerts: Attn[] = [
    ...awaitingPay.map((r: any): Attn => ({
      icon: <CreditCard size={12} />, label: `Payment ready — ${r.botName}`,
      sub: `$${r.monthlyPrice}/mo · expires ${r.expiryDate}`,
      badge: "Action needed", badgeColor: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
      href: "/marketplace", btnLabel: "View",
    })),
    ...pendingWd.map((r: any): Attn => ({
      icon: <Clock size={12} />, label: `Withdrawal ${r.id} under review`,
      sub: `${formatCurrency(r.amount)} · ${r.date}`,
      badge: "Under review", badgeColor: "text-blue-400 bg-blue-500/10 border-blue-500/20",
      href: "/cash-out", btnLabel: "Track",
    })),
    ...pendingBot.map((r: any): Attn => ({
      icon: <Bot size={12} />, label: `Bot access pending — ${r.botName}`,
      sub: "Awaiting admin approval",
      badge: "Pending", badgeColor: "text-purple-400 bg-purple-500/10 border-purple-500/20",
    })),
    ...pausedCap.map((g: any): Attn => ({
      icon: <AlertTriangle size={12} />, label: `${g.name} paused — capital deployed`,
      sub: `${formatCurrency(g.totalCapital)} allocated, not trading`,
      badge: "Paused", badgeColor: "text-orange-400 bg-orange-500/10 border-orange-500/20",
      href: "/my-bots", btnLabel: "Manage",
    })),
    ...pendingDel.map((): Attn => ({
      icon: <AlertTriangle size={12} />, label: "Account deletion pending",
      sub: "Your deletion request is under manual review",
      badge: "Pending", badgeColor: "text-red-400 bg-red-500/10 border-red-500/20",
    })),
  ];

  // ─── Portfolio stats ───────────────────────────────────────────────────────
  const totalOwned = (portfolio ?? []).length;
  const totalActiveInst = (portfolio ?? []).reduce((s: number, g: any) => s + g.activeCount, 0);
  const portfolioWinRate = (portfolio ?? []).length > 0
    ? Math.round((portfolio ?? []).filter((g: any) => g.avgWinRate > 0).reduce((s: number, g: any) => s + g.avgWinRate, 0) / Math.max((portfolio ?? []).filter((g: any) => g.avgWinRate > 0).length, 1))
    : 0;

  return (
    <motion.div variants={cv} initial="hidden" animate="show" className="space-y-4 pb-14">

      {/* ── HEADER ─────────────────────────────────────────────────────────── */}
      <motion.div variants={iv} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white tracking-tight">Dashboard</h1>
          <p className="text-[9px] text-muted-foreground/35 mt-0.5 tracking-[0.15em] uppercase font-medium">Private Client Terminal</p>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500/70 animate-pulse" style={{ boxShadow: "0 0 6px rgba(16,185,129,0.6)" }} />
          <span className="text-[9px] font-mono text-muted-foreground/30 tracking-[0.12em] uppercase">Operational</span>
        </div>
      </motion.div>

      {/* ── SECTION 1: CAPITAL COMMAND CENTER ─────────────────────────────── */}
      <motion.div variants={iv}>
        <div
          className="rounded-2xl border border-white/[0.07] overflow-hidden"
          style={{ background: "linear-gradient(135deg, rgba(255,122,0,0.04) 0%, rgba(15,19,32,0.98) 60%, rgba(255,122,0,0.02) 100%)" }}
        >
          {/* Top: main balance + P&L */}
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/[0.05]">

            {/* Balance hero */}
            <div className="md:col-span-2 p-6">
              <p className="text-[9px] font-semibold text-muted-foreground/40 uppercase tracking-[0.18em] mb-3">Total Account Capital</p>
              <div className="flex items-end gap-4 mb-5">
                <span className="text-4xl sm:text-5xl font-display font-bold tracking-tight" style={{ color: "#FF7A00" }}>
                  {formatCurrency(totalBal)}
                </span>
                {realizedPnl > 0 && (
                  <span className="text-sm font-mono text-green-400/70 mb-1.5">
                    +{formatCurrency(realizedPnl)} realized
                  </span>
                )}
              </div>

              {/* Allocation bar */}
              <div className="space-y-2">
                <div className="flex h-1.5 rounded-full overflow-hidden bg-white/[0.04]">
                  <div
                    className="h-full transition-all duration-700"
                    style={{ width: `${freeP}%`, background: "rgba(255,122,0,0.55)" }}
                  />
                  {deployedP > 0 && (
                    <div className="h-full bg-blue-400/50" style={{ width: `${deployedP}%` }} />
                  )}
                  {lockedP > 0 && (
                    <div className="h-full bg-yellow-400/50" style={{ width: `${lockedP}%` }} />
                  )}
                </div>
                <div className="flex items-center gap-5 text-[9px] font-mono text-muted-foreground/40">
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: "rgba(255,122,0,0.6)" }} />
                    Free {formatCurrency(available)}
                  </span>
                  {allocated > 0 && (
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400/60 inline-block" />
                      Deployed {formatCurrency(allocated)}
                    </span>
                  )}
                  {locked > 0 && (
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-yellow-400/60 inline-block" />
                      <Lock size={8} />Locked {formatCurrency(locked)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* P&L panel */}
            <div className="p-6 flex flex-col justify-between gap-4">
              <p className="text-[9px] font-semibold text-muted-foreground/35 uppercase tracking-[0.15em]">Performance</p>
              <div className="space-y-4">
                <div>
                  <p className="text-[8px] text-muted-foreground/30 uppercase tracking-wider mb-1">Realized P&L</p>
                  <p className={cn("text-xl font-display font-bold font-mono tracking-tight", realizedPnl >= 0 ? "text-green-400" : "text-red-400")}>
                    {realizedPnl >= 0 ? "+" : ""}{formatCurrency(realizedPnl)}
                  </p>
                  <p className="text-[9px] text-muted-foreground/30 mt-0.5">All closed positions</p>
                </div>
                <div className="h-px bg-white/[0.04]" />
                <div>
                  <p className="text-[8px] text-muted-foreground/30 uppercase tracking-wider mb-1">Unrealized P&L</p>
                  <p className={cn("text-base font-bold font-mono tracking-tight", unrealized >= 0 ? "text-green-400/70" : "text-red-400")}>
                    {unrealized !== 0 ? `${unrealized >= 0 ? "+" : ""}${formatCurrency(unrealized)}` : "—"}
                  </p>
                  <p className="text-[9px] text-muted-foreground/30 mt-0.5">Open positions</p>
                </div>
              </div>
              <Link href="/cash-out">
                <button className="w-full text-center text-[9px] font-semibold text-primary/50 hover:text-primary transition-colors uppercase tracking-widest border border-primary/10 hover:border-primary/25 rounded-lg py-2">
                  Withdraw Funds
                </button>
              </Link>
            </div>
          </div>

          {/* Bottom: 5-metric strip */}
          <div className="border-t border-white/[0.04] grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.04]">
            {[
              {
                label: "ACTIVE INSTANCES",
                value: activeBots > 0 ? <span className="text-primary font-bold">{activeBots}</span> : <span className="text-muted-foreground/40">0</span>,
                dot: activeBots > 0 ? "bg-primary animate-pulse" : "bg-white/20",
              },
              {
                label: "STRATEGIES OWNED",
                value: <span className="text-white font-bold">{totalOwned}</span>,
                dot: totalOwned > 0 ? "bg-green-400/60" : "bg-white/20",
              },
              {
                label: "CAPITAL DEPLOYED",
                value: <span className="text-white font-bold">{deployedPct}%</span>,
                dot: deployedPct > 0 ? "bg-blue-400 animate-pulse" : "bg-white/20",
              },
              {
                label: "PORTFOLIO WIN RATE",
                value: portfolioWinRate > 0 ? <span className="text-white font-bold">{portfolioWinRate}%</span> : <span className="text-muted-foreground/40">—</span>,
                dot: "bg-yellow-400/60",
              },
              {
                label: "ACCOUNT STATUS",
                value: <span className="text-green-400 font-bold">{profile?.status ?? "Active"}</span>,
                dot: "bg-green-400/70",
              },
            ].map((m) => (
              <div key={m.label} className="flex items-center gap-2.5 px-4 py-2.5">
                <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", m.dot)} />
                <div>
                  <p className="text-[7px] font-semibold text-muted-foreground/30 tracking-[0.15em] uppercase">{m.label}</p>
                  <div className="text-xs font-mono mt-0.5">{m.value}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* ── SECTION 2: MAIN BODY ───────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* ── LEFT: Strategy Positions (2/3) ────────────────────────────── */}
        <motion.div variants={iv} className="lg:col-span-2">
          {/* Section header */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-px h-4 bg-primary/60 rounded-full" />
              <h2 className="text-[11px] font-bold text-white/80 tracking-[0.12em] uppercase">Strategy Positions</h2>
              {totalOwned > 0 && (
                <span className="text-[9px] text-muted-foreground/40 font-mono">{totalOwned} owned</span>
              )}
            </div>
            <Link href="/my-bots">
              <button className="flex items-center gap-1 text-[9px] font-semibold text-primary/50 hover:text-primary transition-colors uppercase tracking-wider">
                Manage all <ChevronRight size={9} />
              </button>
            </Link>
          </div>

          {!portfolio || portfolio.length === 0 ? (
            <div className="rounded-xl border border-white/[0.04] bg-white/[0.01] py-10 flex flex-col items-center gap-3 text-center">
              <Bot size={22} className="text-muted-foreground/20" />
              <div>
                <p className="text-sm font-semibold text-white/50">No strategies owned</p>
                <p className="text-[10px] text-muted-foreground/35 mt-1">Visit the Marketplace to get started.</p>
              </div>
              <Link href="/marketplace">
                <Button size="sm" variant="outline" className="mt-1 text-[10px] h-7 px-3">Open Marketplace</Button>
              </Link>
            </div>
          ) : (
            <div className="rounded-xl border border-white/[0.06] overflow-hidden divide-y divide-white/[0.05]">
              {/* Column headers */}
              <div className="grid grid-cols-12 gap-3 px-4 py-2 bg-white/[0.015]">
                {[
                  { label: "Strategy", span: "col-span-4" },
                  { label: "Status",   span: "col-span-2" },
                  { label: "Inst.",    span: "col-span-2" },
                  { label: "Capital",  span: "col-span-2" },
                  { label: "P&L / Win Rate", span: "col-span-2 text-right" },
                ].map((h) => (
                  <div key={h.label} className={cn("text-[7px] text-muted-foreground/25 uppercase tracking-wider font-semibold", h.span)}>
                    {h.label}
                  </div>
                ))}
              </div>
              {portfolio.map((group: any, idx: number) => {
                const isActive   = group.activeCount > 0;
                const isPaused   = !isActive && group.pausedCount > 0;
                const isAllClosed = group.activeCount === 0 && group.pausedCount === 0;
                const pnlIsPos   = group.totalPnl >= 0;
                const riskKey    = group.riskLevel as keyof typeof RISK_COLOR;

                const statusDot = isActive
                  ? "bg-green-400 animate-pulse"
                  : isPaused
                  ? "bg-yellow-400/70"
                  : "bg-white/20";

                const statusLabel = isActive
                  ? "Active"
                  : isPaused
                  ? "Paused"
                  : "Closed";

                return (
                  <div
                    key={group.id}
                    className={cn(
                      "grid grid-cols-12 items-center gap-3 px-4 py-3.5 transition-colors",
                      idx % 2 === 0 ? "bg-white/[0.01]" : "bg-transparent",
                      isAllClosed ? "opacity-55 hover:opacity-80" : "hover:bg-white/[0.03]"
                    )}
                  >
                    {/* Status dot + name (col-span-4) */}
                    <div className="col-span-4 flex items-center gap-2.5 min-w-0">
                      <span className={cn("w-2 h-2 rounded-full shrink-0", statusDot)} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold text-white truncate">{group.name}</span>
                          <span className={cn("text-[7px] font-bold px-1 py-px rounded border shrink-0", RISK_COLOR[riskKey], RISK_BG[riskKey])}>
                            {group.riskLevel}
                          </span>
                        </div>
                        <p className="text-[9px] text-muted-foreground/40 font-mono mt-0.5">{group.pair}</p>
                      </div>
                    </div>

                    {/* Status (col-span-2) */}
                    <div className="col-span-2">
                      <p className="text-[7px] text-muted-foreground/30 uppercase tracking-wider mb-0.5">Status</p>
                      <p className={cn("text-[10px] font-semibold",
                        isActive ? "text-green-400" : isPaused ? "text-yellow-400" : "text-muted-foreground/40"
                      )}>
                        {statusLabel}
                      </p>
                    </div>

                    {/* Instances (col-span-2) */}
                    <div className="col-span-2">
                      <p className="text-[7px] text-muted-foreground/30 uppercase tracking-wider mb-0.5">Instances</p>
                      <div className="flex items-center gap-1 flex-wrap">
                        {group.activeCount > 0 && (
                          <span className="text-[9px] font-bold text-green-400">{group.activeCount}A</span>
                        )}
                        {group.pausedCount > 0 && (
                          <span className="text-[9px] font-bold text-yellow-400">{group.pausedCount}P</span>
                        )}
                        {group.closedCount > 0 && (
                          <span className="text-[9px] text-muted-foreground/35">{group.closedCount}C</span>
                        )}
                      </div>
                    </div>

                    {/* Capital (col-span-2) */}
                    <div className="col-span-2">
                      <p className="text-[7px] text-muted-foreground/30 uppercase tracking-wider mb-0.5">Capital</p>
                      <p className="text-[10px] font-mono font-semibold text-white">
                        {group.totalCapital > 0 ? formatCurrency(group.totalCapital) : <span className="text-muted-foreground/30">—</span>}
                      </p>
                    </div>

                    {/* P&L + win rate + action (col-span-2) */}
                    <div className="col-span-2 flex items-center justify-end gap-2">
                      <div className="text-right">
                        <p className={cn("text-xs font-bold font-mono", pnlIsPos ? "text-green-400" : "text-red-400")}>
                          {pnlIsPos ? "+" : ""}{formatCurrency(group.totalPnl)}
                        </p>
                        <p className="text-[9px] text-muted-foreground/35 mt-0.5">
                          {group.avgWinRate > 0 ? `${group.avgWinRate}% wr` : "—"}
                        </p>
                      </div>
                      <Link href="/my-bots">
                        <button className="text-muted-foreground/20 hover:text-primary transition-colors shrink-0">
                          <ChevronRight size={14} />
                        </button>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </motion.div>

        {/* ── RIGHT: Account + Alerts ───────────────────────────────────── */}
        <div className="flex flex-col gap-4">

          {/* Account Profile Card */}
          <motion.div variants={iv}>
            <div className="rounded-xl border border-white/[0.06] overflow-hidden">
              {/* Header */}
              <div className="px-4 py-3 border-b border-white/[0.05] flex items-center justify-between"
                style={{ background: "linear-gradient(90deg, rgba(255,122,0,0.04) 0%, transparent 100%)" }}>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-primary/10 border border-primary/18 flex items-center justify-center">
                    <ShieldCheck size={11} className="text-primary" />
                  </div>
                  <span className="text-[10px] font-bold text-white/80 uppercase tracking-wider">Account</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400/60" style={{ boxShadow: "0 0 5px rgba(16,185,129,0.5)" }} />
                  <span className="text-[8px] text-green-400/60 font-mono">Active</span>
                </div>
              </div>

              {/* Body */}
              <div className="divide-y divide-white/[0.04]">
                {[
                  { label: "Account Status", value: profile?.status ?? "Active", color: "text-green-400" },
                  { label: "Access Level", value: profile?.accessLevel ?? "Standard", color: "text-primary" },
                  { label: "Verification", value: "Verified", color: "text-green-400/80" },
                  { label: "Withdrawable", value: formatCurrency(available), color: "text-white font-mono" },
                  ...(locked > 0 ? [{ label: "In Processing", value: formatCurrency(locked), color: "text-yellow-400 font-mono" }] : []),
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between px-4 py-2.5">
                    <span className="text-[9px] text-muted-foreground/35 uppercase tracking-wider">{row.label}</span>
                    <span className={cn("text-[10px] font-semibold", row.color)}>{row.value}</span>
                  </div>
                ))}
              </div>

              {/* Footer actions */}
              <div className="px-4 pb-4 pt-3 flex flex-col gap-2 border-t border-white/[0.04]">
                <Link href="/cash-out">
                  <button className="w-full text-[9px] font-bold text-primary/70 hover:text-primary transition-colors flex items-center justify-center gap-1.5 border border-primary/12 hover:border-primary/30 rounded-lg py-2">
                    <Zap size={10} /> Withdraw Funds
                  </button>
                </Link>
                <Link href="/marketplace">
                  <button className="w-full text-[9px] font-semibold text-muted-foreground/30 hover:text-white/50 transition-colors flex items-center justify-center gap-1.5">
                    Browse Strategies <ArrowRight size={9} />
                  </button>
                </Link>
              </div>
            </div>
          </motion.div>

          {/* Alerts — ONLY shown if there are real items */}
          {alerts.length > 0 && (
            <motion.div variants={iv}>
              <div className="rounded-xl border border-yellow-500/12 overflow-hidden">
                <div className="px-4 py-2.5 border-b border-yellow-500/10 flex items-center justify-between"
                  style={{ background: "rgba(234,179,8,0.03)" }}>
                  <div className="flex items-center gap-2">
                    <AlertTriangle size={11} className="text-yellow-400/70" />
                    <span className="text-[9px] font-bold text-yellow-400/70 uppercase tracking-wider">Attention</span>
                  </div>
                  <span className="text-[9px] font-bold w-4 h-4 flex items-center justify-center rounded-full bg-yellow-500/15 text-yellow-400">
                    {alerts.length}
                  </span>
                </div>
                <div className="divide-y divide-white/[0.04]">
                  {alerts.map((item, i) => (
                    <div key={i} className="px-4 py-3 flex items-start gap-2.5 hover:bg-white/[0.02] transition-colors">
                      <div className="w-6 h-6 rounded-md bg-yellow-500/8 border border-yellow-500/12 flex items-center justify-center text-yellow-400/70 shrink-0 mt-0.5">
                        {item.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-semibold text-white/75 leading-tight">{item.label}</p>
                        <p className="text-[8px] text-muted-foreground/35 mt-0.5">{item.sub}</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className={cn("text-[7px] font-bold px-1.5 py-px rounded border uppercase tracking-wider", item.badgeColor)}>
                            {item.badge}
                          </span>
                          {item.href && (
                            <Link href={item.href}>
                              <button className="text-[8px] font-bold text-primary/60 hover:text-primary transition-colors flex items-center gap-0.5">
                                {item.btnLabel ?? "View"} <ArrowRight size={8} />
                              </button>
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Live System Status — always shown */}
          <motion.div variants={iv}>
            <div className="rounded-xl border border-white/[0.05] overflow-hidden">
              <div className="px-4 py-2.5 border-b border-white/[0.04]"
                style={{ background: "rgba(16,185,129,0.02)" }}>
                <div className="flex items-center gap-2">
                  <Signal size={10} className="text-green-400/60" />
                  <span className="text-[9px] font-bold text-white/50 uppercase tracking-wider">System Status</span>
                </div>
              </div>
              <div className="divide-y divide-white/[0.03]">
                {[
                  { label: "Execution Engine", status: "Operational", ok: true },
                  { label: "Data Feed", status: "Live", ok: true },
                  { label: "Wallet System", status: "Operational", ok: true },
                  { label: "Risk Manager", status: "Active", ok: true },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between px-4 py-2">
                    <span className="text-[8px] text-muted-foreground/30 uppercase tracking-wider">{row.label}</span>
                    <div className="flex items-center gap-1.5">
                      <span className={cn("w-1 h-1 rounded-full", row.ok ? "bg-green-400/60" : "bg-red-400/60")} />
                      <span className={cn("text-[8px] font-mono font-semibold", row.ok ? "text-green-400/50" : "text-red-400/50")}>
                        {row.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </motion.div>
  );
}
