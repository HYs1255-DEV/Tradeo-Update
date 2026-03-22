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
import { Card, Badge, Button } from "@/components/ui/core";
import { formatCurrency, cn } from "@/lib/utils";
import {
  Wallet, TrendingUp, TrendingDown, Activity, DollarSign, Lock,
  Bot, ShieldCheck, CheckCircle2, Signal, AlertTriangle, CreditCard,
  ArrowRight, Clock, Target, BarChart3, ChevronRight, Bell, Layers,
  Percent, ArrowUpRight, Zap,
} from "lucide-react";

const cv = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } };
const iv = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 320, damping: 28 } },
};

const RISK_COLOR: Record<string, string> = { Low: "text-green-400", Medium: "text-yellow-400", High: "text-red-400" };
const RISK_BG: Record<string, string> = {
  Low: "bg-green-500/10 border-green-500/20",
  Medium: "bg-yellow-500/10 border-yellow-500/20",
  High: "bg-red-500/10 border-red-500/20",
};

// ─── KPI Card ──────────────────────────────────────────────────────────────────
type KpiAccent = "orange" | "green" | "red" | "blue" | "neutral";

const ACCENT_MAP: Record<KpiAccent, { bg: string; border: string; icon: string; shadow: string }> = {
  orange:  { bg: "bg-primary/10",     border: "border-primary/20",      icon: "text-primary",        shadow: "0 0 14px rgba(255,122,0,0.14)" },
  green:   { bg: "bg-green-500/10",   border: "border-green-500/20",    icon: "text-green-400",      shadow: "0 0 14px rgba(16,185,129,0.12)" },
  red:     { bg: "bg-red-500/10",     border: "border-red-500/20",      icon: "text-red-400",        shadow: "none" },
  blue:    { bg: "bg-blue-500/10",    border: "border-blue-500/20",     icon: "text-blue-400",       shadow: "none" },
  neutral: { bg: "bg-white/[0.04]",   border: "border-white/[0.07]",    icon: "text-muted-foreground", shadow: "none" },
};

function KpiCard({ label, value, sub, icon, accent = "neutral" }: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  icon: React.ReactNode;
  accent?: KpiAccent;
}) {
  const a = ACCENT_MAP[accent];
  return (
    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="text-[9px] font-semibold text-muted-foreground/45 uppercase tracking-widest">{label}</p>
        <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center border shrink-0", a.bg, a.border, a.icon)}
          style={{ boxShadow: a.shadow }}>
          {icon}
        </div>
      </div>
      <div>
        <div className="text-lg font-display font-bold text-white tracking-tight leading-none">{value}</div>
        {sub && <div className="mt-1.5 text-[10px] text-muted-foreground/40 leading-snug">{sub}</div>}
      </div>
    </div>
  );
}

// ─── Attention Item ────────────────────────────────────────────────────────────
function AttentionItem({ icon, label, sub, badge, ctaHref, ctaLabel }: {
  icon: React.ReactNode;
  label: string;
  sub: string;
  badge?: React.ReactNode;
  ctaHref?: string;
  ctaLabel?: string;
}) {
  return (
    <div className="flex items-center gap-3 px-3.5 py-3 rounded-xl border border-yellow-500/10 bg-yellow-500/[0.025] hover:bg-yellow-500/[0.05] transition-colors">
      <div className="w-7 h-7 rounded-lg bg-yellow-500/10 border border-yellow-500/15 flex items-center justify-center text-yellow-400/80 shrink-0">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-semibold text-white/80 leading-tight">{label}</p>
        <p className="text-[9px] text-muted-foreground/40 mt-0.5">{sub}</p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {badge}
        {ctaHref && (
          <Link href={ctaHref}>
            <button className="flex items-center gap-0.5 text-[9px] font-bold text-primary/70 hover:text-primary transition-colors uppercase tracking-wider">
              {ctaLabel ?? "View"} <ArrowRight size={9} />
            </button>
          </Link>
        )}
      </div>
    </div>
  );
}

// ─── Skeleton ──────────────────────────────────────────────────────────────────
function DashboardSkeleton() {
  return (
    <div className="space-y-6 pb-12">
      <div className="skeleton h-7 w-40 rounded" />
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="col-span-2 lg:col-span-2 skeleton h-32 rounded-2xl" />
        {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
      </div>
      <div className="skeleton h-11 w-full rounded-xl" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-28 rounded-xl" />)}
        </div>
        <div className="space-y-4">
          <div className="skeleton h-40 rounded-xl" />
          <div className="skeleton h-36 rounded-xl" />
          <div className="skeleton h-32 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: portfolio, isLoading: portLoading } = useBotPortfolio();
  const { data: profile } = useUserProfile();
  const { data: paymentRequests } = usePaymentRequests();
  const { data: withdrawals } = useWithdrawalRequests();
  const { data: botRequests } = useBotAccessRequests();
  const { data: userDeletionRequests } = useUserDeletionRequests();
  const { data: notifications } = useNotifications();

  if (statsLoading || portLoading) return <DashboardSkeleton />;

  // ─── Computed values ────────────────────────────────────────────────────────
  const availableBalance = stats?.availableBalance ?? 0;
  const lockedBalance = stats?.lockedBalance ?? 0;
  const allocatedCapital = stats?.totalAllocatedCapital ?? 0;
  const totalBalance = availableBalance + allocatedCapital + lockedBalance;
  const realizedPnl = stats?.totalRealizedProfit ?? 0;
  const unrealizedPnl = stats?.totalUnrealizedProfit ?? 0;
  const activeBots = stats?.activeBots ?? 0;

  // ─── Attention items ────────────────────────────────────────────────────────
  const awaitingPayment = (paymentRequests ?? []).filter((r: any) => r.status === "AwaitingPayment");
  const pendingWithdrawals = (withdrawals ?? []).filter((r: any) => r.status === "Pending" || r.status === "UnderReview");
  const pendingBotRequests = (botRequests ?? []).filter((r: any) => r.status === "Pending");
  const pausedWithCapital = (portfolio ?? []).filter((g: any) => g.pausedCount > 0 && g.totalCapital > 0);
  const pendingDeletion = (userDeletionRequests ?? []).filter((r: any) => r.status === "Pending");

  type AttentionDef = { icon: React.ReactNode; label: string; sub: string; badge?: React.ReactNode; ctaHref?: string; ctaLabel?: string };

  const attentionItems: AttentionDef[] = [
    ...awaitingPayment.map((r: any): AttentionDef => ({
      icon: <CreditCard size={13} />,
      label: `Payment instructions ready — ${r.botName}`,
      sub: `$${r.monthlyPrice}/mo · expires ${r.expiryDate}`,
      badge: <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-full bg-yellow-500/15 border border-yellow-500/25 text-yellow-400 uppercase tracking-wider">Action needed</span>,
      ctaHref: "/marketplace", ctaLabel: "View",
    })),
    ...pendingWithdrawals.map((r: any): AttentionDef => ({
      icon: <Clock size={13} />,
      label: `Withdrawal ${r.id} under review`,
      sub: `${formatCurrency(r.amount)} · submitted ${r.date}`,
      badge: <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-full bg-blue-500/15 border border-blue-500/25 text-blue-400 uppercase tracking-wider">Review</span>,
      ctaHref: "/cash-out", ctaLabel: "Track",
    })),
    ...pendingBotRequests.map((r: any): AttentionDef => ({
      icon: <Bot size={13} />,
      label: `Bot access requested — ${r.botName}`,
      sub: "Awaiting admin approval",
      badge: <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/25 text-purple-400 uppercase tracking-wider">Pending</span>,
    })),
    ...pausedWithCapital.map((g: any): AttentionDef => ({
      icon: <AlertTriangle size={13} />,
      label: `${g.name} — paused, capital deployed`,
      sub: `${formatCurrency(g.totalCapital)} allocated, not trading`,
      badge: <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-full bg-orange-500/15 border border-orange-500/25 text-orange-400 uppercase tracking-wider">Paused</span>,
      ctaHref: "/my-bots", ctaLabel: "Manage",
    })),
    ...pendingDeletion.map((): AttentionDef => ({
      icon: <AlertTriangle size={13} />,
      label: "Account deletion request pending",
      sub: "Your deletion request is under manual review",
      badge: <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-full bg-red-500/15 border border-red-500/25 text-red-400 uppercase tracking-wider">Pending</span>,
    })),
  ];

  // ─── Performance data ────────────────────────────────────────────────────────
  const portWithData = (portfolio ?? []).filter((g: any) => g.totalPnl !== 0 || g.avgWinRate > 0);
  const bestGroup = portWithData.length > 0
    ? portWithData.reduce((b: any, g: any) => g.totalPnl > b.totalPnl ? g : b, portWithData[0])
    : null;
  const totalTrades = (portfolio ?? []).reduce((s: number, g: any) =>
    s + g.instances.reduce((ss: number, i: any) => ss + (i.totalTrades ?? 0), 0), 0);
  const avgWinRate = portWithData.length > 0
    ? Math.round(portWithData.reduce((s: number, g: any) => s + g.avgWinRate, 0) / portWithData.length)
    : 0;
  const capitalUtilization = totalBalance > 0 && allocatedCapital > 0
    ? Math.round((allocatedCapital / totalBalance) * 100)
    : 0;

  // ─── Latest events (top 5 notifications) ────────────────────────────────────
  const recentEvents = (notifications ?? []).slice(0, 5);

  // ─── Account strip pending counts ───────────────────────────────────────────
  const pendingPaymentsCount = awaitingPayment.length;
  const pendingWithdrawalsCount = pendingWithdrawals.length;
  const pendingBotReqCount = pendingBotRequests.length;
  const hasPendingItems = pendingPaymentsCount > 0 || pendingWithdrawalsCount > 0 || pendingBotReqCount > 0;

  return (
    <motion.div variants={cv} initial="hidden" animate="show" className="space-y-5 pb-14">

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <motion.div variants={iv} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">Dashboard</h1>
          <p className="text-[10px] text-muted-foreground/40 mt-0.5 tracking-widest uppercase font-medium">Private Client Terminal</p>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 text-[9px] font-mono tracking-[0.12em] text-muted-foreground/30 uppercase">
          <Signal size={10} className="text-green-500/50" style={{ filter: "drop-shadow(0 0 4px rgba(16,185,129,0.5))" }} />
          System Operational
        </div>
      </motion.div>

      {/* ── Section 1: KPI Grid ───────────────────────────────────────────── */}
      <motion.div variants={iv} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">

        {/* Total Balance — spans 2 cols, featured card */}
        <div className="col-span-2 rounded-2xl border border-primary/18 bg-gradient-to-br from-primary/[0.06] via-transparent to-transparent p-5 flex flex-col gap-3"
          style={{ boxShadow: "0 0 28px rgba(255,122,0,0.05)" }}>
          <div className="flex items-center justify-between">
            <p className="text-[9px] font-semibold text-muted-foreground/45 uppercase tracking-widest">Total Balance</p>
            <div className="w-7 h-7 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0"
              style={{ boxShadow: "0 0 12px rgba(255,122,0,0.15)" }}>
              <DollarSign size={13} />
            </div>
          </div>
          <div>
            <div className="text-2xl font-display font-bold tracking-tight" style={{ color: "#FF7A00" }}>
              {formatCurrency(totalBalance)}
            </div>
            <p className="mt-1 text-[10px] text-muted-foreground/40">Full account value</p>
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            <span className="flex items-center gap-1 text-[9px] text-muted-foreground/45">
              <span className="w-1.5 h-1.5 rounded-full bg-primary/60" />{formatCurrency(availableBalance)} free
            </span>
            {allocatedCapital > 0 && (
              <span className="flex items-center gap-1 text-[9px] text-muted-foreground/45">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400/60" />{formatCurrency(allocatedCapital)} deployed
              </span>
            )}
            {lockedBalance > 0 && (
              <span className="flex items-center gap-1 text-[9px] text-muted-foreground/45">
                <span className="w-1.5 h-1.5 rounded-full bg-yellow-400/60" />{formatCurrency(lockedBalance)} locked
              </span>
            )}
          </div>
        </div>

        {/* Withdrawable */}
        <KpiCard
          label="Withdrawable"
          value={<span style={{ color: "#FF7A00" }}>{formatCurrency(availableBalance)}</span>}
          sub={lockedBalance > 0
            ? <span className="flex items-center gap-1 text-yellow-500/60"><Lock size={8} />{formatCurrency(lockedBalance)} locked</span>
            : "Available immediately"
          }
          icon={<Wallet size={13} />}
          accent="orange"
        />

        {/* Allocated Capital */}
        <KpiCard
          label="Allocated"
          value={formatCurrency(allocatedCapital)}
          sub="In strategies"
          icon={<Layers size={13} />}
          accent={allocatedCapital > 0 ? "blue" : "neutral"}
        />

        {/* Realized P&L */}
        <KpiCard
          label="Realized P&L"
          value={
            <span className={realizedPnl >= 0 ? "text-green-400" : "text-red-400"}>
              {realizedPnl >= 0 ? "+" : ""}{formatCurrency(realizedPnl)}
            </span>
          }
          sub="Closed performance"
          icon={realizedPnl >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
          accent={realizedPnl > 0 ? "green" : realizedPnl < 0 ? "red" : "neutral"}
        />

        {/* Unrealized P&L */}
        <KpiCard
          label="Unrealized P&L"
          value={
            <span className={unrealizedPnl >= 0 ? "text-green-400/80" : "text-red-400/80"}>
              {unrealizedPnl !== 0 ? (unrealizedPnl >= 0 ? "+" : "") + formatCurrency(unrealizedPnl) : "—"}
            </span>
          }
          sub="Live open performance"
          icon={<Activity size={13} />}
          accent={unrealizedPnl > 0 ? "green" : "neutral"}
        />

        {/* Active Instances */}
        <KpiCard
          label="Active Instances"
          value={<span className={activeBots > 0 ? "text-primary" : "text-white"}>{activeBots}</span>}
          sub="Currently live"
          icon={<Zap size={13} />}
          accent={activeBots > 0 ? "orange" : "neutral"}
        />
      </motion.div>

      {/* ── Section 2: Account Strip ──────────────────────────────────────── */}
      <motion.div variants={iv}>
        <div className="rounded-xl border border-white/[0.05] bg-white/[0.01] overflow-hidden">
          <div className="flex flex-wrap divide-y sm:divide-y-0 sm:divide-x divide-white/[0.04]">
            {/* Account Status */}
            <div className="flex items-center gap-3 px-5 py-2.5 flex-1 min-w-[160px]">
              <p className="text-[9px] font-semibold text-muted-foreground/35 uppercase tracking-widest">Account</p>
              <Badge variant={(profile?.status ?? "Active") === "Active" ? "approved" : "pending"} className="text-[9px] ml-auto">
                <CheckCircle2 size={8} className="mr-1" />
                {profile?.status ?? "Active"}
              </Badge>
            </div>
            {/* Access Level */}
            <div className="flex items-center gap-3 px-5 py-2.5 flex-1 min-w-[140px]">
              <p className="text-[9px] font-semibold text-muted-foreground/35 uppercase tracking-widest">Access</p>
              <Badge variant="vip" className="text-[9px] ml-auto">{profile?.accessLevel ?? "Standard"}</Badge>
            </div>
            {/* Verification */}
            <div className="flex items-center gap-3 px-5 py-2.5 flex-1 min-w-[160px]">
              <ShieldCheck size={10} className="text-green-400 shrink-0" style={{ filter: "drop-shadow(0 0 4px rgba(16,185,129,0.4))" }} />
              <p className="text-[9px] font-semibold text-muted-foreground/35 uppercase tracking-widest">Verified</p>
              <span className="ml-auto text-[9px] text-green-400/60 font-mono uppercase tracking-wider">Active</span>
            </div>
            {/* Pending items badge */}
            {hasPendingItems ? (
              <div className="flex items-center gap-2.5 px-5 py-2.5 flex-1 min-w-[180px]">
                <Bell size={10} className="text-yellow-400 shrink-0" />
                <p className="text-[9px] font-semibold text-muted-foreground/35 uppercase tracking-widest">Pending</p>
                <div className="flex items-center gap-1.5 ml-auto">
                  {pendingPaymentsCount > 0 && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-yellow-500/15 text-yellow-400">{pendingPaymentsCount} pay</span>
                  )}
                  {pendingWithdrawalsCount > 0 && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-400">{pendingWithdrawalsCount} wd</span>
                  )}
                  {pendingBotReqCount > 0 && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-400">{pendingBotReqCount} bot</span>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2.5 px-5 py-2.5 flex-1 min-w-[160px]">
                <CheckCircle2 size={10} className="text-green-400/60" />
                <p className="text-[9px] text-muted-foreground/30 uppercase tracking-widest">No pending actions</p>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* ── Main Body: 2-column ───────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* ── Left: Portfolio Overview (2/3) ────────────────────────────── */}
        <motion.div variants={iv} className="lg:col-span-2 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-white tracking-tight">Portfolio Overview</h2>
              <p className="text-[9px] text-muted-foreground/35 uppercase tracking-widest mt-0.5">Owned strategies</p>
            </div>
            <Link href="/my-bots">
              <button className="flex items-center gap-1 text-[9px] font-semibold text-primary/70 hover:text-primary transition-colors uppercase tracking-wider">
                Manage all <ChevronRight size={10} />
              </button>
            </Link>
          </div>

          {!portfolio || portfolio.length === 0 ? (
            <div className="rounded-2xl border border-white/[0.05] bg-white/[0.015] p-12 flex flex-col items-center gap-4 text-center">
              <div className="w-14 h-14 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
                <Bot size={24} className="text-muted-foreground/25" />
              </div>
              <div>
                <p className="font-bold text-white text-base">No active strategies</p>
                <p className="text-sm text-muted-foreground/45 mt-1">Your portfolio is empty for now.</p>
              </div>
              <Link href="/marketplace">
                <Button size="sm" className="mt-1">Open Marketplace</Button>
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {portfolio.map((group: any) => {
                const isAllClosed = group.activeCount === 0 && group.pausedCount === 0;
                const riskKey = group.riskLevel as keyof typeof RISK_COLOR;
                const pnlIsPos = group.totalPnl >= 0;
                return (
                  <div
                    key={group.id}
                    className={cn(
                      "rounded-xl border p-4 transition-all",
                      isAllClosed
                        ? "border-white/[0.04] bg-white/[0.01] opacity-55 hover:opacity-75"
                        : "border-white/[0.06] bg-white/[0.02] hover:border-white/10 hover:bg-white/[0.03]"
                    )}
                  >
                    {/* Top row */}
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/8 border border-primary/12 flex items-center justify-center shrink-0">
                        <Bot size={14} className="text-primary/70" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm font-bold text-white">{group.name}</h3>
                          <span className={cn("text-[8px] font-bold px-1.5 py-0.5 rounded border", RISK_COLOR[riskKey], RISK_BG[riskKey])}>
                            {group.riskLevel}
                          </span>
                          {isAllClosed && (
                            <span className="text-[8px] font-semibold text-muted-foreground/35 uppercase tracking-wider">All closed</span>
                          )}
                        </div>
                        <p className="text-[10px] text-muted-foreground/45 mt-0.5">{group.pair} · {group.strategyType}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className={cn("text-sm font-bold font-mono", pnlIsPos ? "text-green-400" : "text-red-400")}>
                          {pnlIsPos ? "+" : ""}{formatCurrency(group.totalPnl)}
                        </p>
                        <p className="text-[8px] text-muted-foreground/35 mt-0.5 uppercase tracking-wider">Total P&L</p>
                      </div>
                    </div>

                    {/* Stats row */}
                    <div className="mt-3 pt-3 border-t border-white/[0.04] grid grid-cols-4 gap-3">
                      <div>
                        <p className="text-[8px] text-muted-foreground/35 uppercase tracking-wider mb-0.5">Status</p>
                        <p className="text-[11px] font-semibold text-white">
                          {isAllClosed
                            ? <span className="text-muted-foreground/40">Archived</span>
                            : <>{group.activeCount}A {group.pausedCount > 0 && <span className="text-muted-foreground/50">· {group.pausedCount}P</span>}</>
                          }
                        </p>
                      </div>
                      <div>
                        <p className="text-[8px] text-muted-foreground/35 uppercase tracking-wider mb-0.5">Capital</p>
                        <p className="text-[11px] font-semibold text-white">
                          {group.totalCapital > 0 ? formatCurrency(group.totalCapital) : <span className="text-muted-foreground/40">—</span>}
                        </p>
                      </div>
                      <div>
                        <p className="text-[8px] text-muted-foreground/35 uppercase tracking-wider mb-0.5">Realized</p>
                        <p className={cn("text-[11px] font-semibold", group.totalRealizedPnl >= 0 ? "text-green-400" : "text-red-400")}>
                          {group.totalRealizedPnl >= 0 ? "+" : ""}{formatCurrency(group.totalRealizedPnl)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[8px] text-muted-foreground/35 uppercase tracking-wider mb-0.5">Win Rate</p>
                        <p className="text-[11px] font-semibold text-white">
                          {group.avgWinRate > 0 ? `${group.avgWinRate}%` : <span className="text-muted-foreground/40">—</span>}
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-3 flex items-center justify-between">
                      <Link href="/my-bots">
                        <Button size="sm" variant="outline" className="h-7 text-[10px] px-3 font-semibold">
                          Manage
                        </Button>
                      </Link>
                      <Link href="/my-bots">
                        <button className="flex items-center gap-1 text-[9px] text-muted-foreground/35 hover:text-white/50 transition-colors">
                          Open in My Bots <ArrowRight size={9} />
                        </button>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* ── Right Column ─────────────────────────────────────────────────── */}
        <div className="flex flex-col gap-5">

          {/* Attention Needed */}
          <motion.div variants={iv}>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-white">Attention Needed</h2>
              {attentionItems.length > 0 && (
                <span className="text-[9px] font-bold w-5 h-5 flex items-center justify-center rounded-full bg-yellow-500/20 border border-yellow-500/30 text-yellow-400">
                  {attentionItems.length}
                </span>
              )}
            </div>

            {attentionItems.length === 0 ? (
              <div className="rounded-xl border border-green-500/10 bg-green-500/[0.02] px-4 py-6 flex flex-col items-center gap-2 text-center">
                <CheckCircle2 size={20} className="text-green-400/40" />
                <p className="text-xs font-semibold text-white/60">No pending actions</p>
                <p className="text-[10px] text-muted-foreground/35">Everything is operational</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {attentionItems.map((item, i) => (
                  <AttentionItem key={i} {...item} />
                ))}
              </div>
            )}
          </motion.div>

          {/* Performance Snapshot */}
          <motion.div variants={iv}>
            <h2 className="text-sm font-bold text-white mb-3">Performance Snapshot</h2>
            <div className="rounded-xl border border-white/[0.05] bg-white/[0.01] overflow-hidden divide-y divide-white/[0.04]">
              {[
                {
                  label: "Best Strategy",
                  value: bestGroup
                    ? <div><p className="text-[11px] font-bold text-white">{bestGroup.name}</p><p className="text-[9px] text-green-400 font-mono">+{formatCurrency(bestGroup.totalPnl)}</p></div>
                    : <span className="text-[11px] text-muted-foreground/40">—</span>,
                  icon: <ArrowUpRight size={11} className="text-green-400" />,
                },
                {
                  label: "Avg Win Rate",
                  value: avgWinRate > 0
                    ? <span className="text-[11px] font-bold text-white">{avgWinRate}%</span>
                    : <span className="text-[11px] text-muted-foreground/40">—</span>,
                  icon: <Target size={11} className="text-primary" />,
                },
                {
                  label: "Total Trades",
                  value: <span className="text-[11px] font-bold text-white">{totalTrades > 0 ? totalTrades : "—"}</span>,
                  icon: <BarChart3 size={11} className="text-blue-400" />,
                },
                {
                  label: "Capital Deployed",
                  value: <span className="text-[11px] font-bold text-white">{capitalUtilization > 0 ? `${capitalUtilization}%` : "—"}</span>,
                  icon: <Percent size={11} className="text-yellow-400" />,
                },
              ].map((m) => (
                <div key={m.label} className="flex items-center gap-3 px-4 py-3">
                  <div className="w-6 h-6 rounded-md bg-white/[0.03] border border-white/[0.06] flex items-center justify-center shrink-0">
                    {m.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[8px] text-muted-foreground/35 uppercase tracking-wider mb-0.5">{m.label}</p>
                    {m.value}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Latest Events — only if data exists */}
          {recentEvents.length > 0 && (
            <motion.div variants={iv}>
              <h2 className="text-sm font-bold text-white mb-3">Latest Events</h2>
              <div className="flex flex-col gap-1.5">
                {recentEvents.map((ev: any) => (
                  <div key={ev.id} className="flex items-start gap-2.5 px-3 py-2.5 rounded-lg border border-white/[0.04] bg-white/[0.01]">
                    <div className={cn("w-1.5 h-1.5 rounded-full mt-[3px] shrink-0",
                      ev.type === "success" ? "bg-green-400/70" : ev.type === "error" ? "bg-red-400/70" : "bg-white/20"
                    )} />
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] text-white/65 leading-relaxed">{ev.message}</p>
                      <p className="text-[8px] text-muted-foreground/30 mt-0.5 font-mono">{ev.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

        </div>
      </div>
    </motion.div>
  );
}
