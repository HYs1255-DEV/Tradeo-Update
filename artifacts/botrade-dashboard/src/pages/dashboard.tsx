import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import {
  useDashboardStats,
  useBotPortfolio,
  usePaymentRequests,
  useWithdrawalRequests,
  useBotAccessRequests,
  useUserDeletionRequests,
} from "@/hooks/use-dashboard-data";
import { formatCurrency, cn } from "@/lib/utils";
import { ArrowUpRight, Minus, Radio } from "lucide-react";

/* ─── animation presets ───────────────────────────────────────────────────── */
const fade = {
  hidden: { opacity: 0 },
  show:   { opacity: 1, transition: { duration: 0.4, ease: "easeOut" } },
};
const rise = (delay = 0) => ({
  hidden: { opacity: 0, y: 18 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1], delay } },
});
const slideRight = (delay = 0) => ({
  hidden: { opacity: 0, x: -12 },
  show:   { opacity: 1, x: 0, transition: { duration: 0.4, ease: "easeOut", delay } },
});

/* ─── sub-components ──────────────────────────────────────────────────────── */

function RuleLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[9px] font-mono tracking-[0.28em] text-white/20 uppercase select-none">
      {children}
    </p>
  );
}

function Divider({ className }: { className?: string }) {
  return <div className={cn("w-full h-px bg-white/[0.055]", className)} />;
}

function MetricRow({
  label,
  value,
  valueClass,
  sub,
}: {
  label: string;
  value: string;
  valueClass?: string;
  sub?: string;
}) {
  return (
    <div className="py-4">
      <RuleLabel>{label}</RuleLabel>
      <p className={cn("text-xl font-mono font-bold mt-1.5 tabular-nums tracking-tight", valueClass ?? "text-white/80")}>
        {value}
      </p>
      {sub && <p className="text-[9px] text-white/20 font-mono mt-0.5">{sub}</p>}
    </div>
  );
}

function SkeletonBlock({ h, w = "100%" }: { h: number; w?: string }) {
  return (
    <div
      className="animate-pulse rounded-sm bg-white/[0.035]"
      style={{ height: h, width: w }}
    />
  );
}

function Skeleton() {
  return (
    <div className="flex gap-0 min-h-screen pb-12">
      <div className="flex-1 pr-8 space-y-10 pt-2">
        <SkeletonBlock h={10} w="180px" />
        <SkeletonBlock h={80} w="70%" />
        <SkeletonBlock h={3} />
        <div className="space-y-6 pt-2">
          <SkeletonBlock h={10} w="100px" />
          <SkeletonBlock h={20} />
          <SkeletonBlock h={20} />
        </div>
      </div>
      <div className="w-px bg-white/[0.055]" />
      <div className="w-[260px] pl-8 space-y-6 pt-2">
        {[1, 2, 3, 4].map(i => <SkeletonBlock key={i} h={52} />)}
      </div>
    </div>
  );
}

/* ─── main component ──────────────────────────────────────────────────────── */

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: portfolio, isLoading: portLoading } = useBotPortfolio();
  const { data: paymentRequests } = usePaymentRequests();
  const { data: withdrawals }     = useWithdrawalRequests();
  const { data: botRequests }     = useBotAccessRequests();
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

  type AlertItem = { label: string; sub: string; href?: string; cta?: string };
  const alerts: AlertItem[] = [
    ...(paymentRequests ?? []).filter((r: any) => r.status === "AwaitingPayment").map((r: any): AlertItem => ({
      label: `Payment ready — ${r.botName}`,
      sub: `$${r.monthlyPrice}/mo`,
      href: "/marketplace", cta: "Confirm",
    })),
    ...(withdrawals ?? []).filter((r: any) => r.status === "Pending" || r.status === "UnderReview").map((r: any): AlertItem => ({
      label: `Withdrawal under review`,
      sub: formatCurrency(r.amount),
      href: "/cash-out", cta: "Track",
    })),
    ...(botRequests ?? []).filter((r: any) => r.status === "Pending").map((r: any): AlertItem => ({
      label: `Bot access pending`,
      sub: r.botName,
    })),
    ...((portfolio ?? []) as any[]).filter((g) => g.pausedCount > 0 && g.totalCapital > 0).map((g: any): AlertItem => ({
      label: `${g.name} paused`,
      sub: `${formatCurrency(g.totalCapital)} idle`,
      href: "/my-bots", cta: "Manage",
    })),
    ...(deletionRequests ?? []).filter((r: any) => r.status === "Pending").map((): AlertItem => ({
      label: "Deletion request pending",
      sub: "Under review",
    })),
  ];

  const now = new Date();
  const sessionStr = now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }).toUpperCase()
    + " · " + now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false }) + " UTC";

  const portfolioList = (portfolio ?? []) as any[];

  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={fade}
      className="flex gap-0 pb-16 min-h-full"
    >
      {/* ══════════════════════════════════════════════════════════════════
          LEFT — main content
      ══════════════════════════════════════════════════════════════════ */}
      <div className="flex-1 pr-8 min-w-0">

        {/* ── session strip ─────────────────────────────────────────────── */}
        <motion.div variants={rise(0)} className="flex items-center gap-3 mb-10">
          <Radio size={9} className="text-primary/60" />
          <span className="text-[9px] font-mono tracking-[0.22em] text-white/20 uppercase">
            {sessionStr}
          </span>
          {activeBots > 0 && (
            <>
              <span className="text-white/10">·</span>
              <span className="flex items-center gap-1.5 text-[9px] font-mono text-primary/50 uppercase tracking-[0.18em]">
                <span className="w-1.5 h-1.5 rounded-full bg-primary/70 animate-pulse" />
                {activeBots} bot{activeBots > 1 ? "s" : ""} live
              </span>
            </>
          )}
        </motion.div>

        {/* ── balance hero — raw typography, no card ────────────────────── */}
        <motion.div variants={rise(0.05)} className="mb-8">
          <RuleLabel>Net Assets</RuleLabel>
          <p className="text-[3.6rem] sm:text-[4.2rem] font-display font-bold text-white leading-none tracking-[-0.02em] mt-3 tabular-nums">
            {formatCurrency(totalBal)}
          </p>

          {/* allocation bar — 4px, no rounded pill */}
          <div className="flex h-[3px] mt-5 overflow-hidden bg-white/[0.04]" style={{ borderRadius: 0 }}>
            <div style={{ width: `${freeP}%`,     background: "#FF7A00",         opacity: 0.7 }} className="h-full transition-all duration-1000" />
            <div style={{ width: `${deployedP}%`, background: "rgb(96,165,250)", opacity: 0.6 }} className="h-full transition-all duration-1000" />
            <div style={{ width: `${lockedP}%`,   background: "rgb(250,204,21)", opacity: 0.5 }} className="h-full transition-all duration-1000" />
          </div>

          {/* allocation legend — inline, no dots, just text */}
          <div className="flex items-center gap-6 mt-2.5">
            <span className="text-[10px] font-mono text-white/30">
              <span className="text-primary/60 mr-1">▪</span>
              {formatCurrency(available)} free
            </span>
            {allocated > 0 && (
              <span className="text-[10px] font-mono text-white/30">
                <span className="text-blue-400/50 mr-1">▪</span>
                {formatCurrency(allocated)} invested
              </span>
            )}
            {locked > 0 && (
              <span className="text-[10px] font-mono text-white/30">
                <span className="text-yellow-400/50 mr-1">▪</span>
                {formatCurrency(locked)} processing
              </span>
            )}
          </div>
        </motion.div>

        <Divider />

        {/* ── positions ─────────────────────────────────────────────────── */}
        <motion.div variants={rise(0.12)} className="mt-7">
          <div className="flex items-center justify-between mb-5">
            <RuleLabel>Positions</RuleLabel>
            <Link href="/my-bots">
              <button className="text-[9px] font-mono tracking-[0.15em] text-white/20 uppercase hover:text-primary/60 transition-colors flex items-center gap-1">
                All positions <ArrowUpRight size={9} />
              </button>
            </Link>
          </div>

          {portfolioList.length === 0 ? (
            <div className="py-10">
              <p className="text-[11px] font-mono text-white/15 uppercase tracking-[0.2em]">No active positions</p>
              <p className="text-[10px] text-white/10 mt-1 font-mono">
                Visit the <Link href="/marketplace"><span className="text-primary/40 hover:text-primary/70 transition-colors cursor-pointer">marketplace</span></Link> to get started.
              </p>
            </div>
          ) : (
            <div>
              {/* column headers */}
              <div className="grid grid-cols-[1fr_100px_100px_80px_24px] gap-4 pb-2 mb-0.5">
                {["Strategy", "Capital", "P&L", "Status", ""].map((h) => (
                  <p key={h} className="text-[8px] font-mono tracking-[0.22em] text-white/15 uppercase">{h}</p>
                ))}
              </div>
              <Divider />

              {portfolioList.map((group, idx) => {
                const isActive = group.activeCount > 0;
                const isPaused = !isActive && group.pausedCount > 0;
                const pnlPos   = group.totalPnl >= 0;
                const statusLabel = isActive ? "Live" : isPaused ? "Paused" : "Closed";

                return (
                  <motion.div key={group.id} variants={slideRight(0.18 + idx * 0.06)}>
                    <div className={cn(
                      "grid grid-cols-[1fr_100px_100px_80px_24px] gap-4 items-center py-4",
                      "hover:bg-white/[0.018] transition-colors -mx-2 px-2",
                      !isActive && !isPaused && "opacity-40"
                    )}>
                      {/* strategy name */}
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={cn(
                          "w-px h-5 shrink-0",
                          isActive ? "bg-primary" : isPaused ? "bg-yellow-400/50" : "bg-white/15"
                        )} />
                        <span className="text-sm font-semibold text-white/90 truncate tracking-tight">
                          {group.name}
                        </span>
                      </div>

                      {/* capital */}
                      <p className="text-[11px] font-mono text-white/55 tabular-nums">
                        {group.totalCapital > 0 ? formatCurrency(group.totalCapital) : <Minus size={10} className="text-white/15" />}
                      </p>

                      {/* P&L */}
                      <p className={cn(
                        "text-[12px] font-mono font-bold tabular-nums",
                        pnlPos ? "text-emerald-400/80" : "text-red-400/80"
                      )}>
                        {group.totalPnl !== 0
                          ? `${pnlPos ? "+" : ""}${formatCurrency(group.totalPnl)}`
                          : <span className="text-white/15">—</span>
                        }
                      </p>

                      {/* status */}
                      <div className="flex items-center gap-2">
                        {isActive && <span className="w-1 h-1 rounded-full bg-primary animate-pulse shrink-0" />}
                        <span className={cn(
                          "text-[9px] font-mono tracking-[0.12em] uppercase",
                          isActive ? "text-primary/70" : isPaused ? "text-yellow-400/50" : "text-white/20"
                        )}>
                          {statusLabel}
                        </span>
                      </div>

                      {/* manage arrow */}
                      <Link href="/my-bots">
                        <button className="text-white/10 hover:text-primary/50 transition-colors">
                          <ArrowUpRight size={11} />
                        </button>
                      </Link>
                    </div>
                    <Divider />
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          VERTICAL DIVIDER
      ══════════════════════════════════════════════════════════════════ */}
      <div className="w-px bg-white/[0.055] shrink-0 self-stretch" />

      {/* ══════════════════════════════════════════════════════════════════
          RIGHT — metrics column (always visible, permanent)
      ══════════════════════════════════════════════════════════════════ */}
      <motion.div
        variants={rise(0.1)}
        className="w-[240px] shrink-0 pl-7"
      >
        {/* realized P&L */}
        <MetricRow
          label="Realized P&L"
          value={realized !== 0 ? `${realized > 0 ? "+" : ""}${formatCurrency(realized)}` : "—"}
          valueClass={realized > 0 ? "text-emerald-400" : realized < 0 ? "text-red-400/80" : "text-white/20"}
          sub="Closed positions"
        />
        <Divider />

        {/* unrealized P&L */}
        <MetricRow
          label="Unrealized P&L"
          value={unrealized !== 0 ? `${unrealized > 0 ? "+" : ""}${formatCurrency(unrealized)}` : "—"}
          valueClass={unrealized > 0 ? "text-emerald-400/80" : unrealized < 0 ? "text-red-400/70" : "text-white/20"}
          sub="Open positions"
        />
        <Divider />

        {/* deployed */}
        <MetricRow
          label="Capital Deployed"
          value={allocated > 0 ? formatCurrency(allocated) : "—"}
          valueClass="text-white/70"
          sub={allocated > 0 ? `${Math.round(deployedP)}% of portfolio` : undefined}
        />
        <Divider />

        {/* bots */}
        <div className="py-4">
          <RuleLabel>Active Bots</RuleLabel>
          <div className="flex items-baseline gap-2 mt-1.5">
            <p className={cn("text-xl font-mono font-bold", activeBots > 0 ? "text-primary/80" : "text-white/20")}>
              {activeBots}
            </p>
            {activeBots > 0 && (
              <span className="flex items-center gap-1 text-[9px] font-mono text-primary/40 uppercase tracking-[0.15em]">
                <span className="w-1 h-1 rounded-full bg-primary/60 animate-pulse" />
                running
              </span>
            )}
          </div>
        </div>

        {/* alerts — only if present */}
        <AnimatePresence>
          {alerts.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.25 }}
            >
              <Divider />
              <div className="pt-4">
                <div className="flex items-center justify-between mb-3">
                  <RuleLabel>Pending</RuleLabel>
                  <span className="text-[8px] font-mono px-1.5 py-0.5 bg-yellow-500/10 text-yellow-400/60 rounded-sm">
                    {alerts.length}
                  </span>
                </div>
                <div className="space-y-3">
                  {alerts.map((a, i) => (
                    <div key={i}>
                      <p className="text-[10px] font-semibold text-white/50 leading-snug">{a.label}</p>
                      <div className="flex items-center justify-between mt-0.5">
                        <p className="text-[9px] font-mono text-white/20">{a.sub}</p>
                        {a.href && (
                          <Link href={a.href}>
                            <button className="text-[8px] font-mono tracking-[0.12em] text-primary/40 hover:text-primary/70 transition-colors uppercase">
                              {a.cta ?? "View"} →
                            </button>
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* withdrawable */}
        <Divider className="mt-4" />
        <div className="pt-4 pb-2">
          <RuleLabel>Available to Withdraw</RuleLabel>
          <p className="text-base font-mono font-semibold text-white/55 mt-1.5 tabular-nums">
            {formatCurrency(available)}
          </p>
          {available > 0 && (
            <Link href="/cash-out">
              <button className="mt-2 text-[8px] font-mono tracking-[0.15em] text-primary/40 hover:text-primary/70 transition-colors uppercase">
                Withdraw →
              </button>
            </Link>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
