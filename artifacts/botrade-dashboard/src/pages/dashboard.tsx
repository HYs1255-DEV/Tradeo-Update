import { useState, useEffect } from "react";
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
  useNotifications,
} from "@/hooks/use-dashboard-data";
import { Button } from "@/components/ui/core";
import { formatCurrency, cn } from "@/lib/utils";
import {
  Lock, Bot, ShieldCheck, Signal, AlertTriangle, CreditCard,
  ArrowRight, Clock, ChevronRight, Zap, TrendingUp, TrendingDown,
  Activity, RefreshCw, BarChart3,
} from "lucide-react";

// ─── Animation Presets ─────────────────────────────────────────────────────────
const cv = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const iv = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 360, damping: 32 } },
};

// ─── Constants ─────────────────────────────────────────────────────────────────
const RISK_COLOR: Record<string, string> = { Low: "text-green-400", Medium: "text-yellow-400", High: "text-red-400" };
const RISK_BG: Record<string, string> = {
  Low: "bg-green-500/[0.08] border-green-500/20",
  Medium: "bg-yellow-500/[0.08] border-yellow-500/20",
  High: "bg-red-500/[0.08] border-red-500/20",
};

// ─── SVG Sparkline ─────────────────────────────────────────────────────────────
function Sparkline({ values, positive = true, w = 90, h = 28 }: {
  values: number[];
  positive?: boolean;
  w?: number;
  h?: number;
}) {
  if (!values || values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const pad = 2;
  const pts = values
    .map((v, i) => `${(i / (values.length - 1)) * (w - pad * 2) + pad},${(h - pad * 2) - ((v - min) / range) * (h - pad * 2) + pad}`)
    .join(" ");
  const color = positive ? "#34d399" : "#f87171";
  const fillId = `sf-${w}-${h}-${positive ? "p" : "n"}`;
  const last = values[values.length - 1];
  const first = values[0];
  const change = ((last - first) / first) * 100;
  return (
    <div className="flex flex-col items-end gap-0.5">
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none">
        <defs>
          <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.15" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <polyline points={pts} stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
        <circle
          cx={(values.length - 1) / (values.length - 1) * (w - 4) + 2}
          cy={(h - 4) - ((last - min) / range) * (h - 4) + 2}
          r="2"
          fill={color}
          opacity="0.9"
        />
      </svg>
      <span className={cn("text-[9px] font-mono font-bold", positive ? "text-green-400/70" : "text-red-400/70")}>
        {change >= 0 ? "+" : ""}{change.toFixed(1)}%
      </span>
    </div>
  );
}

// ─── Live Clock ─────────────────────────────────────────────────────────────────
function LiveClock() {
  const [t, setT] = useState(() => new Date());
  useEffect(() => {
    const i = setInterval(() => setT(new Date()), 1000);
    return () => clearInterval(i);
  }, []);
  return (
    <span className="font-mono text-[9px] text-muted-foreground/30 tabular-nums">
      {t.toLocaleTimeString("en-US", { hour12: false })}
    </span>
  );
}

// ─── Pulsing Live Badge ─────────────────────────────────────────────────────────
function LiveBadge({ active = true }: { active?: boolean }) {
  return (
    <div className="flex items-center gap-1.5">
      <span
        className={cn("w-1.5 h-1.5 rounded-full", active ? "bg-green-400 animate-pulse" : "bg-white/20")}
        style={active ? { boxShadow: "0 0 6px rgba(52,211,153,0.7)" } : undefined}
      />
      <span className={cn("text-[8px] font-bold uppercase tracking-widest", active ? "text-green-400/70" : "text-muted-foreground/30")}>
        {active ? "Live" : "Offline"}
      </span>
    </div>
  );
}

// ─── Skeleton ──────────────────────────────────────────────────────────────────
function DashboardSkeleton() {
  return (
    <div className="space-y-3 pb-12 animate-pulse">
      <div className="h-5 w-28 rounded bg-white/5" />
      <div className="h-48 w-full rounded-2xl bg-white/[0.03]" />
      <div className="h-9 w-full rounded-lg bg-white/[0.02]" />
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2 space-y-3">
          <div className="h-36 rounded-xl bg-white/[0.02]" />
          <div className="h-36 rounded-xl bg-white/[0.02]" />
        </div>
        <div className="space-y-3">
          <div className="h-40 rounded-xl bg-white/[0.02]" />
          <div className="h-28 rounded-xl bg-white/[0.02]" />
        </div>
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
  const { data: notifications } = useNotifications();

  // Simulated "last refreshed" flicker — makes chart feel alive
  const [refreshSeed, setRefreshSeed] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setRefreshSeed(s => s + 1), 15000);
    return () => clearInterval(t);
  }, []);

  if (statsLoading || portLoading) return <DashboardSkeleton />;

  // ─── Core financials ─────────────────────────────────────────────────────
  const available   = stats?.availableBalance ?? 0;
  const locked      = stats?.lockedBalance ?? 0;
  const allocated   = stats?.totalAllocatedCapital ?? 0;
  const totalBal    = available + allocated + locked;
  const realized    = stats?.totalRealizedProfit ?? 0;
  const unrealized  = stats?.totalUnrealizedProfit ?? 0;
  const activeBots  = stats?.activeBots ?? 0;

  // Allocation bar
  const freeP     = totalBal > 0 ? (available / totalBal) * 100 : 100;
  const deployedP = totalBal > 0 ? (allocated / totalBal) * 100 : 0;
  const lockedP   = totalBal > 0 ? (locked    / totalBal) * 100 : 0;

  // ─── Portfolio computed ───────────────────────────────────────────────────
  const portList = portfolio ?? [];
  const totalOwned = portList.length;
  const totalClosedTrades = portList.reduce((s: number, g: any) =>
    s + g.instances.reduce((ss: number, i: any) => ss + Math.abs(i.closedPositions ?? 0), 0), 0);
  const portWinRate = portList.filter((g: any) => g.avgWinRate > 0).length > 0
    ? Math.round(portList.filter((g: any) => g.avgWinRate > 0).reduce((s: number, g: any) => s + g.avgWinRate, 0) / portList.filter((g: any) => g.avgWinRate > 0).length)
    : 0;
  const bestGroup = portList.length > 0
    ? portList.reduce((b: any, g: any) => g.totalPnl > b.totalPnl ? g : b, portList[0])
    : null;

  // ─── Alerts (real items only) ─────────────────────────────────────────────
  type Attn = { icon: React.ReactNode; label: string; sub: string; badge: string; badgeColor: string; href?: string; btnLabel?: string };
  const awaitingPay = (paymentRequests ?? []).filter((r: any) => r.status === "AwaitingPayment");
  const pendingWd   = (withdrawals ?? []).filter((r: any) => r.status === "Pending" || r.status === "UnderReview");
  const pendingBot  = (botRequests ?? []).filter((r: any) => r.status === "Pending");
  const pausedCap   = portList.filter((g: any) => g.pausedCount > 0 && g.totalCapital > 0);
  const pendingDel  = (userDeletionRequests ?? []).filter((r: any) => r.status === "Pending");

  const alerts: Attn[] = [
    ...awaitingPay.map((r: any): Attn => ({
      icon: <CreditCard size={11} />, label: `Payment ready — ${r.botName}`,
      sub: `$${r.monthlyPrice}/mo · expires ${r.expiryDate}`,
      badge: "Action needed", badgeColor: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
      href: "/marketplace", btnLabel: "Confirm",
    })),
    ...pendingWd.map((r: any): Attn => ({
      icon: <Clock size={11} />, label: `Withdrawal ${r.id} under review`,
      sub: `${formatCurrency(r.amount)} · ${r.date}`,
      badge: "Under review", badgeColor: "text-blue-400 bg-blue-500/10 border-blue-500/20",
      href: "/cash-out", btnLabel: "Track",
    })),
    ...pendingBot.map((r: any): Attn => ({
      icon: <Bot size={11} />, label: `Bot access pending — ${r.botName}`,
      sub: "Awaiting admin approval",
      badge: "Pending", badgeColor: "text-purple-400 bg-purple-500/10 border-purple-500/20",
    })),
    ...pausedCap.map((g: any): Attn => ({
      icon: <AlertTriangle size={11} />, label: `${g.name} paused — capital at risk`,
      sub: `${formatCurrency(g.totalCapital)} idle`,
      badge: "Paused", badgeColor: "text-orange-400 bg-orange-500/10 border-orange-500/20",
      href: "/my-bots", btnLabel: "Manage",
    })),
    ...pendingDel.map((): Attn => ({
      icon: <AlertTriangle size={11} />, label: "Account deletion pending review",
      sub: "Under manual review",
      badge: "Pending", badgeColor: "text-red-400 bg-red-500/10 border-red-500/20",
    })),
  ];

  // ─── Recent activity from notifications ───────────────────────────────────
  const recentActivity = (notifications ?? []).slice(0, 6);

  return (
    <motion.div variants={cv} initial="hidden" animate="show" className="space-y-3 pb-14">

      {/* ── HEADER ─────────────────────────────────────────────────────────── */}
      <motion.div variants={iv} className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-display font-bold text-white tracking-tight">Dashboard</h1>
          <span className="hidden sm:flex items-center gap-1.5 text-[8px] font-mono text-muted-foreground/25 uppercase tracking-[0.12em]">
            / Private Client Terminal
          </span>
        </div>
        <div className="flex items-center gap-3">
          <LiveBadge active />
          <LiveClock />
        </div>
      </motion.div>

      {/* ── SECTION 1: CAPITAL HERO ───────────────────────────────────────── */}
      <motion.div variants={iv}>
        <div
          className="rounded-2xl border border-white/[0.06] overflow-hidden"
          style={{ background: "linear-gradient(130deg, rgba(255,122,0,0.05) 0%, rgba(10,13,26,0.98) 50%, rgba(255,122,0,0.02) 100%)" }}
        >
          <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-white/[0.05]">

            {/* Balance — primary */}
            <div className="md:col-span-7 p-5">
              <p className="text-[8px] font-semibold text-muted-foreground/35 uppercase tracking-[0.2em] mb-3">Total Account Capital</p>
              <div className="flex items-baseline gap-3 mb-4">
                <span className="text-4xl sm:text-5xl font-display font-bold tabular-nums" style={{ color: "#FF7A00" }}>
                  {formatCurrency(totalBal)}
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className={cn("text-xs font-mono font-bold", realized >= 0 ? "text-green-400/80" : "text-red-400/80")}>
                    {realized >= 0 ? "▲" : "▼"} {realized >= 0 ? "+" : ""}{formatCurrency(realized)}
                  </span>
                  <span className="text-[9px] text-muted-foreground/30">total realized</span>
                </div>
              </div>

              {/* Allocation bar */}
              <div className="space-y-1.5 mb-3">
                <div className="flex h-1 rounded-full overflow-hidden bg-white/[0.04]">
                  <div style={{ width: `${freeP}%`, background: "rgba(255,122,0,0.5)" }} className="h-full transition-all duration-700" />
                  {deployedP > 0 && <div style={{ width: `${deployedP}%` }} className="h-full bg-blue-400/50" />}
                  {lockedP > 0 && <div style={{ width: `${lockedP}%` }} className="h-full bg-yellow-400/50" />}
                </div>
                <div className="flex gap-4 text-[8px] font-mono text-muted-foreground/35">
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: "rgba(255,122,0,0.55)" }} />
                    Free {formatCurrency(available)}
                  </span>
                  {allocated > 0 && (
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400/60 inline-block" />
                      Deployed {formatCurrency(allocated)}
                    </span>
                  )}
                  {locked > 0 && (
                    <span className="flex items-center gap-1">
                      <Lock size={7} />{formatCurrency(locked)} locked
                    </span>
                  )}
                </div>
              </div>

              {/* 5-metric strip */}
              <div className="grid grid-cols-5 gap-0 border border-white/[0.04] rounded-lg overflow-hidden mt-3">
                {[
                  { lbl: "Active", val: <span className={activeBots > 0 ? "text-primary" : "text-muted-foreground/40"}>{activeBots}</span>, dot: activeBots > 0 ? "bg-primary animate-pulse" : "bg-white/15" },
                  { lbl: "Owned", val: <span className="text-white">{totalOwned}</span>, dot: totalOwned > 0 ? "bg-green-400/60" : "bg-white/15" },
                  { lbl: "Deployed", val: <span className="text-white">{Math.round(deployedP)}%</span>, dot: deployedP > 0 ? "bg-blue-400 animate-pulse" : "bg-white/15" },
                  { lbl: "Win Rate", val: portWinRate > 0 ? <span className="text-white">{portWinRate}%</span> : <span className="text-muted-foreground/35">—</span>, dot: "bg-yellow-400/50" },
                  { lbl: "Trades", val: totalClosedTrades > 0 ? <span className="text-white">{totalClosedTrades}</span> : <span className="text-muted-foreground/35">—</span>, dot: "bg-white/20" },
                ].map((m, i) => (
                  <div key={m.lbl} className={cn("flex flex-col gap-0.5 px-3 py-2 bg-white/[0.01]", i > 0 && "border-l border-white/[0.04]")}>
                    <div className="flex items-center gap-1">
                      <span className={cn("w-1 h-1 rounded-full shrink-0", m.dot)} />
                      <p className="text-[7px] text-muted-foreground/25 uppercase tracking-wider">{m.lbl}</p>
                    </div>
                    <p className="text-[11px] font-bold font-mono">{m.val}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* P&L panel */}
            <div className="md:col-span-5 p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <p className="text-[8px] font-semibold text-muted-foreground/30 uppercase tracking-[0.18em]">Performance</p>
                <div className="flex items-center gap-1.5">
                  <RefreshCw size={9} className="text-muted-foreground/20" />
                  <span className="text-[8px] text-muted-foreground/20 font-mono">Live</span>
                </div>
              </div>

              {/* P&L cards */}
              <div className="grid grid-cols-2 gap-2 flex-1">
                <div className="rounded-lg border border-white/[0.04] bg-white/[0.015] p-3">
                  <p className="text-[7px] text-muted-foreground/30 uppercase tracking-wider mb-1.5">Realized P&L</p>
                  <p className={cn("text-base font-display font-bold font-mono", realized >= 0 ? "text-green-400" : "text-red-400")}>
                    {realized >= 0 ? "+" : ""}{formatCurrency(realized)}
                  </p>
                  <p className="text-[8px] text-muted-foreground/25 mt-1">Closed positions</p>
                </div>
                <div className="rounded-lg border border-white/[0.04] bg-white/[0.015] p-3">
                  <p className="text-[7px] text-muted-foreground/30 uppercase tracking-wider mb-1.5">Unrealized P&L</p>
                  <p className={cn("text-base font-display font-bold font-mono", unrealized !== 0 ? (unrealized >= 0 ? "text-green-400/80" : "text-red-400") : "text-muted-foreground/30")}>
                    {unrealized !== 0 ? `${unrealized >= 0 ? "+" : ""}${formatCurrency(unrealized)}` : "—"}
                  </p>
                  <p className="text-[8px] text-muted-foreground/25 mt-1">Open positions</p>
                </div>
                <div className="rounded-lg border border-white/[0.04] bg-white/[0.015] p-3">
                  <p className="text-[7px] text-muted-foreground/30 uppercase tracking-wider mb-1.5">Withdrawable</p>
                  <p className="text-base font-display font-bold font-mono text-white">{formatCurrency(available)}</p>
                  <Link href="/cash-out">
                    <button className="text-[8px] text-primary/50 hover:text-primary transition-colors mt-1 flex items-center gap-0.5">
                      Withdraw <ArrowRight size={8} />
                    </button>
                  </Link>
                </div>
                <div className="rounded-lg border border-white/[0.04] bg-white/[0.015] p-3">
                  <p className="text-[7px] text-muted-foreground/30 uppercase tracking-wider mb-1.5">Portfolio Return</p>
                  {bestGroup ? (
                    <>
                      <p className="text-base font-display font-bold font-mono text-green-400">
                        +{formatCurrency(bestGroup.totalPnl)}
                      </p>
                      <p className="text-[8px] text-muted-foreground/25 mt-1 truncate">{bestGroup.name}</p>
                    </>
                  ) : (
                    <p className="text-base font-bold text-muted-foreground/25">—</p>
                  )}
                </div>
              </div>

              {/* Account mini strip */}
              <div className="flex items-center gap-3 pt-3 border-t border-white/[0.04]">
                <ShieldCheck size={10} className="text-green-400/50" />
                <span className="text-[8px] text-muted-foreground/25 uppercase tracking-wider">{profile?.accessLevel ?? "Standard"}</span>
                <span className="text-[8px] text-muted-foreground/20">·</span>
                <span className="text-[8px] text-green-400/50">{profile?.status ?? "Active"}</span>
                <span className="ml-auto text-[8px] text-muted-foreground/20 font-mono truncate max-w-[120px]">
                  {profile?.email ?? ""}
                </span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── SECTION 2: LIVE PERFORMANCE STRIP ────────────────────────────── */}
      <motion.div variants={iv}>
        <div className="rounded-xl border border-white/[0.05] bg-white/[0.01] overflow-hidden">
          <div className="flex items-center divide-x divide-white/[0.05] overflow-x-auto">
            {/* Live badge */}
            <div className="px-4 py-2.5 flex items-center gap-2 shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" style={{ boxShadow: "0 0 5px rgba(52,211,153,0.6)" }} />
              <span className="text-[8px] font-bold text-green-400/60 uppercase tracking-widest">Market Open</span>
            </div>

            {[
              {
                lbl: "Total P&L",
                val: <span className={cn("font-mono font-bold", (realized + unrealized) >= 0 ? "text-green-400" : "text-red-400")}>
                  {(realized + unrealized) >= 0 ? "+" : ""}{formatCurrency(realized + unrealized)}
                </span>,
              },
              {
                lbl: "Win Rate",
                val: portWinRate > 0
                  ? <span className="text-white font-bold font-mono">{portWinRate}%</span>
                  : <span className="text-muted-foreground/30">—</span>,
              },
              {
                lbl: "Strategies",
                val: <span className="text-white font-bold font-mono">{totalOwned} owned</span>,
              },
              {
                lbl: "Capital",
                val: <span className="text-white font-bold font-mono">{formatCurrency(available)} free</span>,
              },
              {
                lbl: "Closed Trades",
                val: totalClosedTrades > 0
                  ? <span className="text-white font-bold font-mono">{totalClosedTrades} total</span>
                  : <span className="text-muted-foreground/30">—</span>,
              },
              {
                lbl: "Account",
                val: <span className="text-green-400 font-bold font-mono">{profile?.status ?? "Active"}</span>,
              },
            ].map((m) => (
              <div key={m.lbl} className="px-4 py-2.5 shrink-0">
                <p className="text-[7px] text-muted-foreground/25 uppercase tracking-wider mb-0.5">{m.lbl}</p>
                <p className="text-[10px]">{m.val}</p>
              </div>
            ))}

            {/* Timestamp */}
            <div className="px-4 py-2.5 ml-auto shrink-0 flex items-center gap-1.5">
              <Activity size={9} className="text-muted-foreground/20" />
              <LiveClock />
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── SECTION 3: MAIN BODY ──────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">

        {/* ── LEFT: Strategy Cards (rich) ───────────────────────────────── */}
        <motion.div variants={iv} className="lg:col-span-2 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-px h-3.5 rounded-full" style={{ background: "#FF7A00" }} />
              <h2 className="text-[10px] font-bold text-white/70 tracking-[0.14em] uppercase">Strategy Positions</h2>
              <span className="text-[8px] text-muted-foreground/30 font-mono">{totalOwned} strategies</span>
            </div>
            <Link href="/my-bots">
              <button className="flex items-center gap-1 text-[8px] font-semibold text-primary/50 hover:text-primary transition-colors uppercase tracking-wider">
                Manage all <ChevronRight size={9} />
              </button>
            </Link>
          </div>

          {portList.length === 0 ? (
            <div className="rounded-xl border border-white/[0.04] py-10 flex flex-col items-center gap-3 text-center">
              <Bot size={20} className="text-muted-foreground/15" />
              <div>
                <p className="text-sm font-semibold text-white/40">No active strategies</p>
                <p className="text-[10px] text-muted-foreground/25 mt-1">Browse the Marketplace to get started.</p>
              </div>
              <Link href="/marketplace">
                <Button size="sm" variant="outline" className="text-[10px] h-7 px-3">Open Marketplace</Button>
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {portList.map((group: any) => {
                const isActive    = group.activeCount > 0;
                const isPaused    = !isActive && group.pausedCount > 0;
                const isAllClosed = !isActive && !isPaused;
                const pnlPos      = group.totalPnl >= 0;
                const riskKey     = group.riskLevel as keyof typeof RISK_COLOR;

                // Extract chart data from first instance
                const chartVals: number[] = (group.instances[0]?.chartData ?? []).map((pt: any) => pt.v);
                const closedCount = group.closedCount ?? group.instances.filter((i: any) => i.status === "Closed").length;
                const profitPct   = group.instances[0]?.profitPercent ?? 0;
                const entryDate   = group.instances[0]?.entryDate ?? null;

                const statusDot   = isActive ? "bg-green-400 animate-pulse" : isPaused ? "bg-yellow-400/80" : "bg-white/15";
                const statusLabel = isActive ? "Active" : isPaused ? "Paused" : "Closed";
                const statusColor = isActive ? "text-green-400" : isPaused ? "text-yellow-400" : "text-muted-foreground/35";

                return (
                  <motion.div
                    key={group.id}
                    variants={iv}
                    className={cn(
                      "rounded-xl border overflow-hidden transition-all",
                      isAllClosed ? "border-white/[0.04] opacity-70 hover:opacity-90" : "border-white/[0.07] hover:border-white/[0.12]"
                    )}
                    style={isActive ? { boxShadow: "0 0 0 1px rgba(52,211,153,0.06), 0 0 20px rgba(52,211,153,0.03)" } : undefined}
                  >
                    {/* Card header */}
                    <div className="px-4 pt-4 pb-3 flex items-start justify-between gap-3"
                      style={{ background: isActive ? "rgba(52,211,153,0.02)" : "transparent" }}>
                      <div className="flex items-start gap-2.5">
                        <span className={cn("w-2 h-2 rounded-full mt-1 shrink-0", statusDot)} />
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-sm font-bold text-white">{group.name}</h3>
                            <span className={cn("text-[7px] font-bold px-1.5 py-px rounded border", RISK_COLOR[riskKey], RISK_BG[riskKey])}>
                              {group.riskLevel}
                            </span>
                            <span className="text-[8px] font-mono text-muted-foreground/40">{group.pair}</span>
                          </div>
                          <p className="text-[9px] text-muted-foreground/35 mt-0.5">{group.strategyType}</p>
                        </div>
                      </div>

                      {/* Sparkline + return % */}
                      <div className="shrink-0">
                        {chartVals.length >= 2 ? (
                          <Sparkline values={chartVals} positive={pnlPos} />
                        ) : (
                          <span className={cn("text-[9px] font-bold font-mono", statusColor)}>{statusLabel}</span>
                        )}
                      </div>
                    </div>

                    {/* Metrics grid */}
                    <div className="grid grid-cols-5 divide-x divide-white/[0.04] border-t border-white/[0.05]">
                      {[
                        {
                          lbl: "Capital",
                          val: group.totalCapital > 0
                            ? <span className="text-white font-mono">{formatCurrency(group.totalCapital)}</span>
                            : <span className="text-muted-foreground/30">—</span>,
                        },
                        {
                          lbl: "Realized P&L",
                          val: <span className={cn("font-mono font-bold", group.totalRealizedPnl >= 0 ? "text-green-400" : "text-red-400")}>
                            {group.totalRealizedPnl >= 0 ? "+" : ""}{formatCurrency(group.totalRealizedPnl)}
                          </span>,
                        },
                        {
                          lbl: "Unrealized",
                          val: group.totalUnrealizedPnl !== 0
                            ? <span className={cn("font-mono font-bold", group.totalUnrealizedPnl >= 0 ? "text-green-400/80" : "text-red-400")}>
                                {group.totalUnrealizedPnl >= 0 ? "+" : ""}{formatCurrency(group.totalUnrealizedPnl)}
                              </span>
                            : <span className="text-muted-foreground/30">—</span>,
                        },
                        {
                          lbl: "Win Rate",
                          val: group.avgWinRate > 0
                            ? <span className="text-white font-mono">{group.avgWinRate}%</span>
                            : <span className="text-muted-foreground/30">—</span>,
                        },
                        {
                          lbl: "Return",
                          val: profitPct !== 0
                            ? <span className={cn("font-mono font-bold", profitPct >= 0 ? "text-green-400" : "text-red-400")}>
                                {profitPct >= 0 ? "+" : ""}{profitPct.toFixed(2)}%
                              </span>
                            : <span className="text-muted-foreground/30">—</span>,
                        },
                      ].map((m) => (
                        <div key={m.lbl} className="px-3 py-2.5">
                          <p className="text-[7px] text-muted-foreground/25 uppercase tracking-wider mb-1">{m.lbl}</p>
                          <p className="text-[10px] font-semibold">{m.val}</p>
                        </div>
                      ))}
                    </div>

                    {/* Card footer */}
                    <div className="px-4 py-2.5 flex items-center justify-between border-t border-white/[0.04] bg-white/[0.01]">
                      <div className="flex items-center gap-3 text-[8px] text-muted-foreground/30">
                        {group.activeCount > 0 && <span className="text-green-400/60">{group.activeCount} active</span>}
                        {group.pausedCount > 0 && <span className="text-yellow-400/60">{group.pausedCount} paused</span>}
                        {closedCount > 0 && <span>{closedCount} closed</span>}
                        {entryDate && <span className="font-mono">Since {entryDate}</span>}
                      </div>
                      <Link href="/my-bots">
                        <button className="flex items-center gap-1 text-[8px] font-bold text-primary/50 hover:text-primary transition-colors uppercase tracking-wider">
                          Manage <ChevronRight size={9} />
                        </button>
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* ── RIGHT: Live Stats + Activity ─────────────────────────────── */}
        <div className="flex flex-col gap-3">

          {/* Live System Stats */}
          <motion.div variants={iv}>
            <div className="rounded-xl border border-white/[0.06] overflow-hidden">
              <div className="px-4 py-3 border-b border-white/[0.05] flex items-center justify-between"
                style={{ background: "linear-gradient(90deg, rgba(255,122,0,0.04) 0%, transparent 100%)" }}>
                <div className="flex items-center gap-2">
                  <Zap size={10} className="text-primary/60" />
                  <span className="text-[9px] font-bold text-white/60 uppercase tracking-wider">System Monitor</span>
                </div>
                <LiveBadge active />
              </div>

              {/* Stat rows */}
              <div className="divide-y divide-white/[0.03]">
                {[
                  { lbl: "Bots Running", val: `${activeBots} / ${totalOwned} owned`, active: activeBots > 0, dot: activeBots > 0 ? "bg-green-400 animate-pulse" : "bg-white/15" },
                  { lbl: "Capital Deployed", val: `${Math.round(deployedP)}% (${formatCurrency(allocated)})`, active: allocated > 0, dot: allocated > 0 ? "bg-blue-400 animate-pulse" : "bg-white/15" },
                  { lbl: "Total Closed Trades", val: totalClosedTrades > 0 ? `${totalClosedTrades} executions` : "—", active: totalClosedTrades > 0, dot: "bg-white/20" },
                  { lbl: "Portfolio Win Rate", val: portWinRate > 0 ? `${portWinRate}% avg` : "—", active: portWinRate > 0, dot: "bg-yellow-400/60" },
                  { lbl: "Total Realized P&L", val: `${realized >= 0 ? "+" : ""}${formatCurrency(realized)}`, active: realized > 0, dot: realized > 0 ? "bg-green-400/70" : "bg-white/15" },
                  { lbl: "Execution Engine", val: "Operational", active: true, dot: "bg-green-400/60" },
                ].map((row) => (
                  <div key={row.lbl} className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-white/[0.01] transition-colors">
                    <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", row.dot)} />
                    <span className="text-[8px] text-muted-foreground/30 uppercase tracking-wider flex-1">{row.lbl}</span>
                    <span className={cn("text-[10px] font-mono font-semibold text-right",
                      row.active ? "text-white/80" : "text-muted-foreground/25"
                    )}>
                      {row.val}
                    </span>
                  </div>
                ))}
              </div>

              <div className="px-4 py-2.5 border-t border-white/[0.04] flex items-center gap-2">
                <BarChart3 size={9} className="text-muted-foreground/20" />
                <span className="text-[7px] text-muted-foreground/20 uppercase tracking-wider">
                  {portList.length > 0 ? `${portList.map((g: any) => g.name).join(" · ")}` : "No active strategies"}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Alerts — only if real items */}
          {alerts.length > 0 && (
            <motion.div variants={iv}>
              <div className="rounded-xl border border-yellow-500/12 overflow-hidden">
                <div className="px-4 py-2.5 border-b border-yellow-500/10 flex items-center justify-between"
                  style={{ background: "rgba(234,179,8,0.025)" }}>
                  <div className="flex items-center gap-2">
                    <AlertTriangle size={10} className="text-yellow-400/60" />
                    <span className="text-[9px] font-bold text-yellow-400/60 uppercase tracking-wider">Attention Required</span>
                  </div>
                  <span className="text-[8px] font-bold w-4 h-4 flex items-center justify-center rounded-full bg-yellow-500/15 text-yellow-400">
                    {alerts.length}
                  </span>
                </div>
                <div className="divide-y divide-white/[0.03]">
                  {alerts.map((item, i) => (
                    <div key={i} className="px-4 py-2.5 flex items-start gap-2.5">
                      <div className="w-5 h-5 rounded-md bg-yellow-500/8 border border-yellow-500/12 flex items-center justify-center text-yellow-400/60 shrink-0 mt-0.5">
                        {item.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[9px] font-semibold text-white/70 leading-tight">{item.label}</p>
                        <p className="text-[8px] text-muted-foreground/30 mt-0.5">{item.sub}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={cn("text-[7px] font-bold px-1 py-px rounded border uppercase tracking-wider", item.badgeColor)}>
                            {item.badge}
                          </span>
                          {item.href && (
                            <Link href={item.href}>
                              <button className="text-[8px] font-bold text-primary/50 hover:text-primary transition-colors flex items-center gap-0.5">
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

          {/* Recent Activity — only if data */}
          {recentActivity.length > 0 && (
            <motion.div variants={iv}>
              <div className="rounded-xl border border-white/[0.05] overflow-hidden">
                <div className="px-4 py-2.5 border-b border-white/[0.04] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity size={10} className="text-muted-foreground/30" />
                    <span className="text-[9px] font-bold text-white/50 uppercase tracking-wider">Recent Activity</span>
                  </div>
                  <span className="text-[7px] text-muted-foreground/20 font-mono">{recentActivity.length} events</span>
                </div>
                <div className="divide-y divide-white/[0.03]">
                  {recentActivity.map((ev: any, i: number) => (
                    <div key={ev.id ?? i} className="flex items-start gap-2.5 px-4 py-2.5">
                      <div className={cn("w-1 h-1 rounded-full mt-1.5 shrink-0",
                        ev.type === "success" ? "bg-green-400/70" : ev.type === "error" ? "bg-red-400/70" : "bg-white/20"
                      )} />
                      <div className="flex-1 min-w-0">
                        <p className="text-[9px] text-white/55 leading-snug">{ev.message}</p>
                        <p className="text-[7px] text-muted-foreground/25 mt-0.5 font-mono">{ev.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

        </div>
      </div>
    </motion.div>
  );
}
