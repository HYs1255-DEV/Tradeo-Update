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
import { useMarketWebSocket, type LiveBot } from "@/hooks/use-market-ws";
import { formatCurrency, cn } from "@/lib/utils";
import { ArrowUpRight, Minus, Radio, TrendingUp, TrendingDown, Wallet, Bot, Activity, Zap, Signal } from "lucide-react";

const fade = {
  hidden: { opacity: 0 },
  show:   { opacity: 1, transition: { duration: 0.4, ease: "easeOut" } },
};
const rise = (delay = 0) => ({
  hidden: { opacity: 0, y: 18 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1], delay } },
});
const slideRight = (delay = 0) => ({
  hidden: { opacity: 0, x: -10 },
  show:   { opacity: 1, x: 0, transition: { duration: 0.38, ease: "easeOut", delay } },
});

function RuleLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[9px] font-mono tracking-[0.28em] text-white/25 uppercase select-none">
      {children}
    </p>
  );
}

function Skeleton() {
  return (
    <div className="space-y-5 pb-16 animate-pulse">
      <div className="glass-card h-12" />
      <div className="glass-card h-44" />
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_252px] gap-5">
        <div className="glass-card h-72" />
        <div className="space-y-3">
          {[1, 2, 3, 4].map(i => <div key={i} className="stat-card h-20" />)}
        </div>
      </div>
    </div>
  );
}

function MiniChart({ data, width = 120, height = 32 }: { data: number[]; width?: number; height?: number }) {
  if (data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / range) * height;
    return `${x},${y}`;
  }).join(" ");
  const isUp = data[data.length - 1] >= data[0];
  const color = isUp ? "#34d399" : "#f87171";
  return (
    <svg width={width} height={height} className="overflow-visible">
      <polyline points={pts} fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" opacity={0.7} />
      <circle cx={(data.length - 1) / (data.length - 1) * width} cy={height - ((data[data.length - 1] - min) / range) * height} r={2} fill={color} />
    </svg>
  );
}

function LiveBotRow({ bot }: { bot: LiveBot }) {
  const isInPosition = bot.position !== null;
  const totalPnl = bot.pnl + bot.unrealizedPnl;
  const pnlPos = totalPnl >= 0;
  return (
    <div className="flex items-center gap-3 py-2.5 px-2 -mx-2 rounded-xl hover:bg-white/[0.025] transition-colors">
      <div className={cn(
        "w-1 h-5 rounded-full shrink-0",
        isInPosition ? "bg-primary shadow-[0_0_6px_rgba(255,122,0,0.6)]" : "bg-emerald-400/40"
      )} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold text-white/85 truncate">{bot.name}</span>
          <span className="text-[8px] font-mono text-white/20 uppercase">{bot.pair}</span>
        </div>
        <p className="text-[9px] font-mono text-white/30 truncate mt-0.5">{bot.lastAction}</p>
      </div>
      <div className="text-right shrink-0">
        {isInPosition && (
          <span className={cn(
            "text-[8px] font-mono px-1.5 py-0.5 rounded-md uppercase tracking-wider",
            bot.position === "long" ? "bg-emerald-400/10 text-emerald-400/80 border border-emerald-400/20" : "bg-red-400/10 text-red-400/80 border border-red-400/20"
          )}>
            {bot.position}
          </span>
        )}
        <p className={cn(
          "text-[10px] font-mono font-bold tabular-nums mt-0.5",
          pnlPos ? "text-emerald-400/80" : "text-red-400/70"
        )}>
          {totalPnl !== 0 ? `${pnlPos ? "+" : ""}$${Math.abs(totalPnl).toFixed(2)}` : "—"}
        </p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: portfolio, isLoading: portLoading } = useBotPortfolio();
  const { data: paymentRequests } = usePaymentRequests();
  const { data: withdrawals }     = useWithdrawalRequests();
  const { data: botRequests }     = useBotAccessRequests();
  const { data: deletionRequests } = useUserDeletionRequests();
  const market = useMarketWebSocket();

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
      label: `Payment ready — ${r.botName}`, sub: `$${r.monthlyPrice}/mo`, href: "/marketplace", cta: "Confirm",
    })),
    ...(withdrawals ?? []).filter((r: any) => r.status === "Pending" || r.status === "UnderReview").map((r: any): AlertItem => ({
      label: `Withdrawal under review`, sub: formatCurrency(r.amount), href: "/cash-out", cta: "Track",
    })),
    ...(botRequests ?? []).filter((r: any) => r.status === "Pending").map((r: any): AlertItem => ({
      label: `Bot access pending`, sub: r.botName,
    })),
    ...((portfolio ?? []) as any[]).filter((g) => g.pausedCount > 0 && g.totalCapital > 0).map((g: any): AlertItem => ({
      label: `${g.botName} paused`, sub: `${formatCurrency(g.totalCapital)} idle`, href: "/my-bots", cta: "Manage",
    })),
    ...(deletionRequests ?? []).filter((r: any) => r.status === "Pending").map((): AlertItem => ({
      label: "Deletion request pending", sub: "Under review",
    })),
  ];

  const now = new Date();
  const sessionStr = now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }).toUpperCase()
    + " · " + now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false }) + " UTC";

  const portfolioList = (portfolio ?? []) as any[];

  return (
    <motion.div initial="hidden" animate="show" variants={fade} className="space-y-5 pb-16">

      {/* ── Session strip ─────────────────────────────────────────── */}
      <motion.div variants={rise(0)} className="glass-card px-5 py-3 flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Radio size={9} className="text-primary/70" />
          <span className="text-[9px] font-mono tracking-[0.2em] text-white/25 uppercase">{sessionStr}</span>
        </div>
        {activeBots > 0 && (
          <>
            <div className="w-px h-3 bg-white/[0.08]" />
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              <span className="text-[9px] font-mono text-primary/60 uppercase tracking-[0.18em]">
                {activeBots} bot{activeBots > 1 ? "s" : ""} live
              </span>
            </div>
          </>
        )}
        <div className="ml-auto flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400/70 animate-pulse" />
          <span className="text-[9px] font-mono text-white/20 uppercase tracking-widest">System Online</span>
        </div>
      </motion.div>

      {/* ── Live Market Feed ──────────────────────────────────────── */}
      {market.connected && market.price && (
        <motion.div variants={rise(0.03)} className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-5">
          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <Activity size={12} className="text-primary" />
                </div>
                <div>
                  <RuleLabel>Live Market</RuleLabel>
                  <p className="text-white font-bold text-sm tracking-tight mt-0.5">BTC/USDT</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <MiniChart data={market.priceHistory.map(p => p.price)} width={100} height={28} />
              </div>
            </div>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-2xl font-display font-bold text-white tabular-nums tracking-tight">
                  ${market.price.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className={cn(
                    "text-[10px] font-mono font-bold tabular-nums",
                    market.price.change >= 0 ? "text-emerald-400" : "text-red-400"
                  )}>
                    {market.price.change >= 0 ? "+" : ""}{(market.price.change * 100).toFixed(3)}%
                  </span>
                  {market.price.event && (
                    <span className="text-[8px] font-mono px-1.5 py-0.5 bg-yellow-400/10 text-yellow-400/80 border border-yellow-400/20 rounded-md uppercase tracking-wider">
                      <Zap size={7} className="inline mr-0.5" />{market.price.event}
                    </span>
                  )}
                </div>
              </div>
              <div className="text-right">
                <p className="text-[9px] font-mono text-white/20">VOL</p>
                <p className="text-[11px] font-mono text-white/40 tabular-nums">{market.price.volume.toLocaleString()}</p>
              </div>
            </div>
          </div>

          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center">
                  <Signal size={12} className="text-emerald-400" />
                </div>
                <div>
                  <RuleLabel>Bot Activity</RuleLabel>
                  <p className="text-white font-bold text-sm tracking-tight mt-0.5">Live Feed</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[8px] font-mono text-emerald-400/60 uppercase tracking-wider">
                  {market.bots.filter(b => b.position !== null).length} in position
                </span>
              </div>
            </div>
            <div className="space-y-0.5 max-h-[200px] overflow-y-auto scrollbar-thin">
              {market.bots.map(bot => <LiveBotRow key={bot.id} bot={bot} />)}
            </div>
          </div>
        </motion.div>
      )}

      {/* ── Balance Hero Card ────────────────────────────────────── */}
      <motion.div variants={rise(0.06)} className="glass-card p-8">
        <RuleLabel>Net Assets</RuleLabel>
        <p className="text-[3.4rem] sm:text-[4.2rem] font-display font-bold text-white leading-none tracking-[-0.02em] mt-3 tabular-nums">
          {formatCurrency(totalBal)}
        </p>

        {/* Allocation bar — rounded pill */}
        <div className="alloc-bar mt-6">
          {freeP > 0 && (
            <div className="alloc-bar-segment" style={{ width: `${freeP}%`, background: "linear-gradient(90deg, #FF8C1A, #FF6A00)", opacity: 0.8 }} />
          )}
          {deployedP > 0 && (
            <div className="alloc-bar-segment" style={{ width: `${deployedP}%`, background: "linear-gradient(90deg, #60a5fa, #3b82f6)", opacity: 0.7 }} />
          )}
          {lockedP > 0 && (
            <div className="alloc-bar-segment" style={{ width: `${lockedP}%`, background: "linear-gradient(90deg, #fbbf24, #f59e0b)", opacity: 0.65 }} />
          )}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-5 mt-3.5">
          {[
            { color: "bg-primary", label: "Free", amount: formatCurrency(available) },
            ...(allocated > 0 ? [{ color: "bg-blue-400", label: "Invested", amount: formatCurrency(allocated) }] : []),
            ...(locked > 0 ? [{ color: "bg-yellow-400", label: "Processing", amount: formatCurrency(locked) }] : []),
          ].map(l => (
            <div key={l.label} className="flex items-center gap-2">
              <div className={cn("w-1.5 h-1.5 rounded-full shrink-0 opacity-70", l.color)} />
              <span className="text-[10px] font-mono text-white/35">
                {l.amount} <span className="text-white/20">{l.label}</span>
              </span>
            </div>
          ))}
          {deployedP > 0 && (
            <span className="ml-auto text-[10px] font-mono text-white/20">
              {Math.round(deployedP)}% deployed
            </span>
          )}
        </div>
      </motion.div>

      {/* ── Main Grid: Positions + Right Panel ───────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_252px] gap-5">

        {/* Positions card */}
        <motion.div variants={rise(0.13)} className="glass-card p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <RuleLabel>Active Positions</RuleLabel>
              <p className="text-white font-bold mt-0.5 tracking-tight">Portfolio</p>
            </div>
            <Link href="/my-bots">
              <button className="flex items-center gap-1.5 text-[9px] font-mono tracking-[0.15em] text-white/25 uppercase hover:text-primary/70 transition-colors px-3 py-1.5 rounded-lg hover:bg-white/[0.04]">
                All positions <ArrowUpRight size={9} />
              </button>
            </Link>
          </div>

          {portfolioList.length === 0 ? (
            <div className="py-14 text-center">
              <div className="w-10 h-10 rounded-2xl bg-white/[0.04] border border-white/[0.07] flex items-center justify-center mx-auto mb-3">
                <Bot size={18} className="text-white/15" />
              </div>
              <p className="text-[11px] font-mono text-white/15 uppercase tracking-[0.2em]">No active positions</p>
              <p className="text-[10px] text-white/10 mt-1.5 font-mono">
                Visit the{" "}
                <Link href="/marketplace">
                  <span className="text-primary/50 hover:text-primary/80 transition-colors cursor-pointer">marketplace</span>
                </Link>{" "}
                to get started.
              </p>
            </div>
          ) : (
            <div>
              {/* Column headers */}
              <div className="grid grid-cols-[1fr_100px_110px_80px_24px] gap-4 pb-2.5 border-b border-white/[0.05]">
                {["Strategy", "Capital", "P&L", "Status", ""].map(h => (
                  <p key={h} className="text-[8px] font-mono tracking-[0.22em] text-white/15 uppercase">{h}</p>
                ))}
              </div>

              {portfolioList.map((group, idx) => {
                const isActive = group.activeCount > 0;
                const isPaused = !isActive && group.pausedCount > 0;
                const pnl      = group.totalRealizedPnl ?? group.totalPnl ?? 0;
                const pnlPos   = pnl >= 0;
                const statusLabel = isActive ? "Live" : isPaused ? "Paused" : "Closed";
                const displayName = group.botName ?? group.name ?? "—";
                return (
                  <motion.div key={group.id ?? group.botName} variants={slideRight(0.18 + idx * 0.06)}>
                    <div className={cn(
                      "grid grid-cols-[1fr_100px_110px_80px_24px] gap-4 items-center py-4",
                      "hover:bg-white/[0.025] transition-colors rounded-xl -mx-2 px-2",
                      !isActive && !isPaused && "opacity-40"
                    )}>
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={cn(
                          "w-1 h-5 rounded-full shrink-0",
                          isActive ? "bg-primary shadow-[0_0_6px_rgba(255,122,0,0.6)]" : isPaused ? "bg-yellow-400/50" : "bg-white/15"
                        )} />
                        <span className="text-sm font-semibold text-white/90 truncate tracking-tight">{displayName}</span>
                      </div>
                      <p className="text-[11px] font-mono text-white/55 tabular-nums">
                        {group.totalCapital > 0 ? formatCurrency(group.totalCapital) : <Minus size={10} className="text-white/15" />}
                      </p>
                      <p className={cn("text-[12px] font-mono font-bold tabular-nums", pnlPos ? "text-emerald-400/85" : "text-red-400/80")}>
                        {pnl !== 0
                          ? `${pnlPos ? "+" : ""}${formatCurrency(pnl)}`
                          : <span className="text-white/15">—</span>
                        }
                      </p>
                      <div className="flex items-center gap-2">
                        {isActive && <span className="w-1 h-1 rounded-full bg-primary animate-pulse shrink-0 shadow-[0_0_4px_rgba(255,122,0,0.8)]" />}
                        <span className={cn(
                          "text-[9px] font-mono tracking-[0.12em] uppercase",
                          isActive ? "text-primary/70" : isPaused ? "text-yellow-400/50" : "text-white/20"
                        )}>
                          {statusLabel}
                        </span>
                      </div>
                      <Link href="/my-bots">
                        <button className="text-white/15 hover:text-primary/60 transition-colors rounded-lg p-0.5 hover:bg-white/[0.04]">
                          <ArrowUpRight size={11} />
                        </button>
                      </Link>
                    </div>
                    <div className="h-px bg-white/[0.04] -mx-2" />
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* Right panel — metric cards */}
        <motion.div variants={rise(0.1)} className="space-y-3">

          {/* Realized P&L */}
          <div className="stat-card p-5">
            <div className="flex items-start justify-between">
              <RuleLabel>Realized P&L</RuleLabel>
              <TrendingUp size={13} className={cn(realized > 0 ? "text-emerald-400/50" : "text-white/15")} />
            </div>
            <p className={cn("text-xl font-mono font-bold mt-2 tabular-nums tracking-tight",
              realized > 0 ? "text-emerald-400" : realized < 0 ? "text-red-400/80" : "text-white/20"
            )}>
              {realized !== 0 ? `${realized > 0 ? "+" : ""}${formatCurrency(realized)}` : "—"}
            </p>
            <p className="text-[9px] text-white/20 font-mono mt-0.5">Closed positions</p>
          </div>

          {/* Unrealized P&L */}
          <div className="stat-card p-5">
            <div className="flex items-start justify-between">
              <RuleLabel>Unrealized P&L</RuleLabel>
              <TrendingDown size={13} className={cn(unrealized < 0 ? "text-red-400/40" : "text-white/15")} />
            </div>
            <p className={cn("text-xl font-mono font-bold mt-2 tabular-nums tracking-tight",
              unrealized > 0 ? "text-emerald-400/80" : unrealized < 0 ? "text-red-400/70" : "text-white/20"
            )}>
              {unrealized !== 0 ? `${unrealized > 0 ? "+" : ""}${formatCurrency(unrealized)}` : "—"}
            </p>
            <p className="text-[9px] text-white/20 font-mono mt-0.5">Open positions</p>
          </div>

          {/* Capital Deployed */}
          <div className="stat-card p-5">
            <div className="flex items-start justify-between">
              <RuleLabel>Capital Deployed</RuleLabel>
              <Wallet size={13} className="text-blue-400/30" />
            </div>
            <p className="text-xl font-mono font-bold mt-2 text-white/70 tabular-nums tracking-tight">
              {allocated > 0 ? formatCurrency(allocated) : "—"}
            </p>
            {allocated > 0 && (
              <p className="text-[9px] font-mono text-white/20 mt-0.5">{Math.round(deployedP)}% of portfolio</p>
            )}
          </div>

          {/* Active Bots */}
          <div className="stat-card p-5">
            <div className="flex items-start justify-between">
              <RuleLabel>Active Bots</RuleLabel>
              <Bot size={13} className={cn(activeBots > 0 ? "text-primary/40" : "text-white/15")} />
            </div>
            <div className="flex items-baseline gap-2 mt-2">
              <p className={cn("text-xl font-mono font-bold", activeBots > 0 ? "text-primary/85" : "text-white/20")}>
                {activeBots}
              </p>
              {activeBots > 0 && (
                <span className="flex items-center gap-1 text-[9px] font-mono text-primary/45 uppercase tracking-[0.15em]">
                  <span className="w-1 h-1 rounded-full bg-primary/70 animate-pulse" />
                  running
                </span>
              )}
            </div>
          </div>

          {/* Available to withdraw */}
          <div className="stat-card p-5">
            <RuleLabel>Available to Withdraw</RuleLabel>
            <p className="text-base font-mono font-semibold text-white/60 mt-2 tabular-nums">
              {formatCurrency(available)}
            </p>
            {available > 0 && (
              <Link href="/cash-out">
                <button className="mt-2 text-[8px] font-mono tracking-[0.15em] text-primary/45 hover:text-primary/80 transition-colors uppercase">
                  Withdraw →
                </button>
              </Link>
            )}
          </div>

          {/* Alerts */}
          <AnimatePresence>
            {alerts.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.3 }}
                className="glass-card p-5"
                style={{ borderColor: "rgba(255,122,0,0.12)" }}
              >
                <div className="flex items-center justify-between mb-3">
                  <RuleLabel>Pending</RuleLabel>
                  <span className="text-[8px] font-mono px-2 py-0.5 bg-yellow-500/10 text-yellow-400/70 rounded-full border border-yellow-500/15">
                    {alerts.length}
                  </span>
                </div>
                <div className="space-y-3">
                  {alerts.map((a, i) => (
                    <div key={i} className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-semibold text-white/55 leading-snug">{a.label}</p>
                        <p className="text-[9px] font-mono text-white/20 mt-0.5">{a.sub}</p>
                      </div>
                      {a.href && (
                        <Link href={a.href}>
                          <button className="text-[8px] font-mono tracking-[0.12em] text-primary/45 hover:text-primary/80 transition-colors uppercase shrink-0">
                            {a.cta ?? "View"} →
                          </button>
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </motion.div>
      </div>
    </motion.div>
  );
}
