import { useState, useMemo, ReactElement } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { formatCurrency, cn } from "@/lib/utils";
import {
  useBotPortfolio, usePauseResumeInstance, useAddFundsToInstance,
  useDeleteInstance, useDuplicateInstance, useInstanceEvents,
  useAvailableBots, useDashboardStats,
} from "@/hooks/use-dashboard-data";
import { useMarketWebSocket } from "@/hooks/use-market-ws";
import { useToast } from "@/hooks/use-toast";
import {
  Bot, Plus, X, Play, Pause, AlertTriangle, Copy, CheckCircle2,
  Loader2, RefreshCw, History, Clock, ShieldAlert, ChevronDown,
  ChevronUp, Archive, TrendingUp, Zap, Activity,
} from "lucide-react";

/* ─── helpers ─── */
const RL = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[9px] font-mono tracking-[0.28em] text-white/25 uppercase select-none">{children}</p>
);
const rise = (d = 0) => ({
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as any, delay: d } },
});
const RISK_COLOR: Record<string, string> = { Low: "text-emerald-400", Medium: "text-yellow-400", High: "text-red-400" };
const RISK_BG: Record<string, string>    = { Low: "bg-emerald-400/[0.09]", Medium: "bg-yellow-400/[0.09]", High: "bg-red-400/[0.09]" };
const RISK_BR: Record<string, string>    = { Low: "border-emerald-400/20", Medium: "border-yellow-400/20", High: "border-red-400/20" };

/* deterministic signal bars based on bot name seed */
function signalBars(seed: string | null | undefined, n = 14): number[] {
  const s = seed ?? "";
  let h = 0;
  for (const c of s) h = (Math.imul(h, 31) + c.charCodeAt(0)) | 0;
  return Array.from({ length: n }, (_, i) => 20 + (Math.abs((h >> i) & 0x7f) / 127) * 80);
}

/* ─── Modal Shell ─── */
function ModalShell({ onClose, children, width = "max-w-sm" }: { onClose?: () => void; children: React.ReactNode; width?: string }) {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose} className="absolute inset-0 bg-black/80 backdrop-blur-[2px]" />
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 8 }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className={cn("relative w-full z-10 glass-modal max-h-[92vh] overflow-y-auto", width)}
      >
        {children}
      </motion.div>
    </div>
  );
}

/* ─── Buy Instance Modal ─── */
function BuyInstanceModal({
  botName, botInfo, refInstanceId, availableBalance, existingInstances, onClose,
}: {
  botName: string; botInfo: any; refInstanceId: string;
  availableBalance: number; existingInstances: any[]; onClose: () => void;
}) {
  const [amount, setAmount] = useState("");
  const [done, setDone] = useState(false);
  const { toast } = useToast();
  const duplicate = useDuplicateInstance();

  const parsed = parseFloat(amount);
  const minDeposit = botInfo?.minDeposit ?? 100;
  const valid = !isNaN(parsed) && parsed >= minDeposit;
  const insufficient = valid && parsed > availableBalance;

  const activeCount = existingInstances.filter(i => i.status === "Active").length;
  const pausedCount = existingInstances.filter(i => i.status === "Paused" || i.status === "Locked").length;
  const closedCount = existingInstances.filter(i => i.status === "Closed").length;

  const handleCreate = () => {
    if (!valid || insufficient) return;
    duplicate.mutate({ id: refInstanceId, amount: parsed }, {
      onSuccess: () => setDone(true),
      onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
    });
  };

  if (done) return (
    <ModalShell>
      <div className="p-8 flex flex-col items-center gap-5 text-center">
        <div className="w-16 h-16 rounded-2xl bg-emerald-400/10 border border-emerald-400/25 flex items-center justify-center"
          style={{ boxShadow: "0 0 40px rgba(52,211,153,0.12)" }}>
          <CheckCircle2 size={28} className="text-emerald-400" />
        </div>
        <div>
          <p className="text-white font-bold text-lg tracking-tight">Instance Created</p>
          <p className="text-[10px] font-mono text-white/30 mt-1">{botName} · Now active</p>
        </div>
        <p className="text-[11px] text-white/25 leading-relaxed max-w-xs font-mono">
          {formatCurrency(parsed)} has been allocated and the new instance is live.
        </p>
        <button onClick={onClose} className="btn-pill w-full py-3 text-sm font-mono font-bold mt-1">Done</button>
      </div>
    </ModalShell>
  );

  return (
    <ModalShell onClose={onClose} width="max-w-md">
      <div className="p-6 space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <RL>New Instance</RL>
            <p className="text-white font-bold text-lg tracking-tight mt-1">{botName}</p>
            {botInfo && (
              <div className="flex items-center gap-2 mt-1.5">
                <span className="text-[10px] font-mono text-white/30">{botInfo.pair}</span>
                <span className={cn("text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border",
                  RISK_COLOR[botInfo.riskLevel], RISK_BG[botInfo.riskLevel], RISK_BR[botInfo.riskLevel])}>
                  {botInfo.riskLevel}
                </span>
              </div>
            )}
          </div>
          <button onClick={onClose} className="btn-glass w-9 h-9 flex items-center justify-center rounded-xl text-white/40 hover:text-white shrink-0">
            <X size={15} />
          </button>
        </div>

        {/* Current instances summary */}
        <div className="glass-card rounded-xl p-4">
          <RL>Current Instances</RL>
          <div className="flex items-center gap-4 mt-3">
            {[
              { count: activeCount, label: "Active", color: "text-emerald-400", dot: "bg-emerald-400 animate-pulse" },
              { count: pausedCount, label: "Paused", color: "text-yellow-400", dot: "bg-yellow-400" },
              { count: closedCount, label: "Closed", color: "text-white/25", dot: "bg-white/20" },
            ].map(s => (
              <div key={s.label} className="flex items-center gap-2">
                <div className={cn("w-1.5 h-1.5 rounded-full shrink-0", s.dot)} />
                <span className={cn("text-xs font-mono font-bold", s.color)}>{s.count}</span>
                <span className="text-[9px] font-mono text-white/20">{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Fee info */}
        {botInfo && (
          <div className="flex items-center justify-between px-4 py-3 rounded-xl border border-white/[0.07] bg-white/[0.025]">
            <RL>Monthly Fee</RL>
            <span className="text-sm font-mono font-bold text-primary">${botInfo.monthlyPrice}<span className="text-white/25">/mo</span></span>
          </div>
        )}

        {/* Balance */}
        <div className="flex items-center justify-between px-4 py-3 rounded-xl border border-white/[0.07] bg-white/[0.025]">
          <RL>Available Balance</RL>
          <span className={cn("text-sm font-mono font-bold", availableBalance > 0 ? "text-white/80" : "text-red-400")}>
            {formatCurrency(availableBalance)}
          </span>
        </div>

        {/* Amount input */}
        <div>
          <RL>Capital Allocation</RL>
          <div className="relative mt-2.5">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35 font-mono text-sm pointer-events-none select-none">$</span>
            <input
              type="number" value={amount} onChange={e => setAmount(e.target.value)}
              min={minDeposit} step="100"
              className="input-dark pl-9 text-base font-mono"
              placeholder={`Min. ${formatCurrency(minDeposit)}`}
            />
          </div>
          {amount && !valid && (
            <p className="text-[10px] text-red-400 font-mono mt-1.5">Minimum deposit: {formatCurrency(minDeposit)}</p>
          )}
          {insufficient && (
            <p className="text-[10px] text-red-400 font-mono mt-1.5">Insufficient balance</p>
          )}
          {valid && !insufficient && (
            <p className="text-[10px] text-emerald-400 font-mono mt-1.5">
              Balance after: {formatCurrency(availableBalance - parsed)}
            </p>
          )}
        </div>

        {/* Note */}
        <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl border border-white/[0.06] bg-white/[0.02]">
          <Zap size={11} className="text-primary/50 mt-0.5 shrink-0" />
          <p className="text-[10px] font-mono text-white/25 leading-relaxed">
            Capital is deducted immediately. The instance starts trading as soon as it is created.
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-1">
          <button onClick={onClose} className="btn-glass flex-1 py-3 text-xs font-mono rounded-xl">Cancel</button>
          <button
            disabled={!valid || insufficient || duplicate.isPending}
            onClick={handleCreate}
            className="btn-pill flex-1 py-3 text-xs font-mono disabled:opacity-30 flex items-center justify-center gap-2"
          >
            {duplicate.isPending ? <Loader2 size={13} className="animate-spin" /> : <Plus size={13} />}
            Create Instance
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

/* ─── Add Funds Modal ─── */
function AddFundsModal({ instance, botName, balance, onConfirm, onClose }: {
  instance: any; botName: string; balance: number; onConfirm: (n: number) => void; onClose: () => void;
}) {
  const [amount, setAmount] = useState("");
  const parsed = parseFloat(amount);
  const valid = !isNaN(parsed) && parsed >= 50;
  const insufficient = valid && parsed > balance;

  return (
    <ModalShell onClose={onClose}>
      <div className="p-6 space-y-5">
        <div className="flex justify-between items-start">
          <div>
            <RL>Add Capital</RL>
            <p className="text-white font-bold mt-1">{botName} <span className="text-white/30">#{instance.instanceNumber}</span></p>
          </div>
          <button onClick={onClose} className="btn-glass w-9 h-9 flex items-center justify-center rounded-xl text-white/40 hover:text-white">
            <X size={15} />
          </button>
        </div>
        <div className="flex items-center justify-between px-4 py-3 rounded-xl border border-white/[0.07] bg-white/[0.025]">
          <RL>Current Capital</RL>
          <span className="text-sm font-mono font-bold text-white/80">{formatCurrency(instance.capital)}</span>
        </div>
        <div className="flex items-center justify-between px-4 py-3 rounded-xl border border-white/[0.07] bg-white/[0.025]">
          <RL>Available Balance</RL>
          <span className={cn("text-sm font-mono font-bold", balance > 0 ? "text-white/80" : "text-red-400")}>{formatCurrency(balance)}</span>
        </div>
        <div>
          <RL>Amount to Add</RL>
          <div className="relative mt-2.5">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35 font-mono text-sm pointer-events-none select-none">$</span>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)}
              min={50} className="input-dark pl-9" placeholder="Min. $50" />
          </div>
          {valid && !insufficient && <p className="text-[10px] text-emerald-400 font-mono mt-1.5">New total → {formatCurrency(instance.capital + parsed)}</p>}
          {amount && !valid && <p className="text-[10px] text-red-400 font-mono mt-1.5">Minimum $50</p>}
          {insufficient && <p className="text-[10px] text-red-400 font-mono mt-1.5">Insufficient balance</p>}
        </div>
        <div className="flex gap-2 pt-1">
          <button onClick={onClose} className="btn-glass flex-1 py-2.5 text-xs font-mono rounded-xl">Cancel</button>
          <button disabled={!valid || insufficient} onClick={() => onConfirm(parsed)}
            className="btn-pill flex-1 py-2.5 text-xs font-mono disabled:opacity-30">
            Add Funds
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

/* ─── Close Modal ─── */
function CloseModal({ instance, botName, onConfirm, onClose }: {
  instance: any; botName: string; onConfirm: () => void; onClose: () => void;
}) {
  return (
    <ModalShell onClose={onClose}>
      <div className="p-6 space-y-5">
        <div className="flex justify-between items-start">
          <div>
            <RL>Close Instance</RL>
            <p className="text-white font-bold mt-1">{botName} <span className="text-white/30">#{instance.instanceNumber}</span></p>
          </div>
          <button onClick={onClose} className="btn-glass w-9 h-9 flex items-center justify-center rounded-xl text-white/40 hover:text-white"><X size={15} /></button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="glass-card p-4 rounded-xl">
            <RL>Capital</RL>
            <p className="text-white font-mono font-bold text-sm mt-2">{formatCurrency(instance.capital)}</p>
          </div>
          <div className="glass-card p-4 rounded-xl">
            <RL>Return Value</RL>
            <p className={cn("font-mono font-bold text-sm mt-2", (instance.realizedPnl ?? 0) >= 0 ? "text-emerald-400" : "text-red-400")}>
              {formatCurrency(instance.currentValue ?? instance.capital)}
            </p>
          </div>
        </div>
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl border border-red-500/20 bg-red-500/[0.04]">
          <AlertTriangle size={13} className="text-red-400 mt-0.5 shrink-0" />
          <p className="text-[11px] text-red-400/80 leading-relaxed">
            Closing permanently stops all trading. {formatCurrency(instance.currentValue ?? instance.capital)} will be returned to your available balance.
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={onClose} className="btn-glass flex-1 py-2.5 text-xs font-mono rounded-xl">Cancel</button>
          <button onClick={onConfirm} className="btn-danger-premium flex-1 py-2.5 text-xs font-mono">Confirm Close</button>
        </div>
      </div>
    </ModalShell>
  );
}

/* ─── Instance Detail Panel (side drawer) ─── */
const EVENT_ICONS: Record<string, ReactElement> = {
  created: <CheckCircle2 size={11} className="text-emerald-400" />,
  activated: <Play size={11} className="text-emerald-400" />,
  paused: <Pause size={11} className="text-yellow-400" />,
  resumed: <Play size={11} className="text-blue-400" />,
  funds_added: <Plus size={11} className="text-primary" />,
  closed: <X size={11} className="text-red-400" />,
  admin_adjustment: <ShieldAlert size={11} className="text-purple-400" />,
  default: <Clock size={11} className="text-white/30" />,
};

function InstancePanel({ instance, botName, availableBalance, onClose }: {
  instance: any; botName: string; availableBalance: number; onClose: () => void;
}) {
  const [tab, setTab] = useState<"overview" | "events">("overview");
  const [inner, setInner] = useState<"addFunds" | "close" | null>(null);
  const { toast } = useToast();
  const { data: events, isLoading: eventsLoading, refetch } = useInstanceEvents(instance.instanceId);
  const pauseResume = usePauseResumeInstance();
  const addFunds = useAddFundsToInstance();
  const closeInst = useDeleteInstance();

  // Read live status from the portfolio cache so the panel reacts immediately
  // when pause/resume is toggled (optimistic update) without a page reload.
  const { data: portfolio } = useBotPortfolio();
  const liveStatus: string = useMemo(() => {
    if (!portfolio) return instance.status;
    for (const g of portfolio as any[]) {
      const hit = (g.instances ?? []).find((i: any) => i.instanceId === instance.instanceId);
      if (hit) return hit.status;
    }
    return instance.status;
  }, [portfolio, instance.instanceId, instance.status]);

  const realizedPnl = instance.realizedPnl ?? instance.profit ?? 0;
  const unrealizedPnl = instance.unrealizedPnl ?? 0;
  const isActive = liveStatus === "Active";
  const isClosed = liveStatus === "Closed";
  const isLocked = liveStatus === "Locked";

  const handleToggle = () =>
    pauseResume.mutate({ id: instance.instanceId }, {
      onSuccess: () => toast({ title: `Instance ${isActive ? "paused" : "resumed"}` }),
      onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
    });

  const handleAddFunds = (amt: number) =>
    addFunds.mutate({ id: instance.instanceId, amount: amt }, {
      onSuccess: () => { setInner(null); toast({ title: "Funds added" }); },
      onError: (e: any) => { setInner(null); toast({ title: "Error", description: e.message, variant: "destructive" }); },
    });

  const handleClose = () =>
    closeInst.mutate({ id: instance.instanceId }, {
      onSuccess: () => { setInner(null); toast({ title: "Instance closed and archived" }); onClose(); },
      onError: (e: any) => { setInner(null); toast({ title: "Error", description: e.message, variant: "destructive" }); },
    });

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-end justify-end">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose} className="absolute inset-0 bg-black/50" />
        <motion.div
          initial={{ x: 80, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 80, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full max-w-[420px] h-full glass-panel flex flex-col z-10"
        >
          {/* Header */}
          <div className="p-5 flex items-start justify-between border-b border-white/[0.055] shrink-0 sticky top-0"
            style={{ background: "rgba(11,15,28,0.97)", backdropFilter: "blur(20px)" }}>
            <div>
              <RL>{botName}</RL>
              <div className="flex items-center gap-2.5 mt-1.5">
                <div className={cn("w-1.5 h-1.5 rounded-full shrink-0",
                  isActive ? "bg-emerald-400 animate-pulse shadow-[0_0_6px_rgba(52,211,153,0.7)]"
                    : liveStatus === "Paused" ? "bg-yellow-400"
                    : liveStatus === "Locked" ? "bg-red-400"
                    : "bg-white/20"
                )} />
                <p className="text-white font-bold">#{instance.instanceNumber}</p>
                <span className={cn("text-[10px] font-mono font-bold",
                  isActive ? "text-emerald-400" : liveStatus === "Paused" ? "text-yellow-400" : isClosed ? "text-white/25" : "text-red-400"
                )}>
                  {liveStatus}
                </span>
              </div>
            </div>
            <button onClick={onClose}
              className="btn-glass w-9 h-9 flex items-center justify-center rounded-xl text-white/40 hover:text-white shrink-0">
              <X size={15} />
            </button>
          </div>

          {/* P&L banner */}
          <div className={cn("px-5 py-5 shrink-0 border-b border-white/[0.055]",
            realizedPnl >= 0 ? "bg-emerald-400/[0.04]" : "bg-red-400/[0.04]")}>
            <div className="flex items-end justify-between gap-4">
              <div className="min-w-0">
                <RL>Realized P&L</RL>
                <p className={cn("text-3xl font-mono font-bold tabular-nums mt-1.5 leading-none",
                  realizedPnl >= 0 ? "text-emerald-400" : "text-red-400")}>
                  {realizedPnl >= 0 ? "+" : ""}{formatCurrency(realizedPnl)}
                </p>
              </div>
              {unrealizedPnl !== 0 && (
                <div className="text-right shrink-0">
                  <RL>Unrealized</RL>
                  <p className={cn("text-sm font-mono font-bold mt-1.5 tabular-nums",
                    unrealizedPnl >= 0 ? "text-emerald-400/60" : "text-red-400/60")}>
                    {unrealizedPnl >= 0 ? "+" : ""}{formatCurrency(unrealizedPnl)}
                  </p>
                </div>
              )}
            </div>
          </div>

          {instance.adminNote && (
            <div className="px-5 py-3 border-b border-white/[0.055] bg-purple-500/[0.04] flex items-start gap-2 shrink-0">
              <ShieldAlert size={12} className="text-purple-400 mt-0.5 shrink-0" />
              <p className="text-[11px] text-purple-400/80 leading-relaxed">{instance.adminNote}</p>
            </div>
          )}

          {/* Tabs */}
          <div className="flex border-b border-white/[0.055] shrink-0">
            {[{ id: "overview", l: "Overview" }, { id: "events", l: "Activity" }].map(t => (
              <button key={t.id} onClick={() => setTab(t.id as any)}
                className={cn("flex-1 py-3 text-[10px] font-mono tracking-[0.2em] uppercase transition-colors border-b-[1.5px] -mb-px",
                  tab === t.id ? "text-primary border-primary" : "text-white/20 border-transparent hover:text-white/40"
                )}>{t.l}
              </button>
            ))}
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto">
            {tab === "overview" && (
              <div>
                {[
                  { label: "Allocated Capital", value: formatCurrency(instance.capital) },
                  { label: "Current Value", value: formatCurrency(instance.currentValue ?? instance.capital), color: (instance.currentValue ?? instance.capital) >= instance.capital ? "text-emerald-400" : "text-red-400" },
                  { label: "Win Rate", value: instance.winRate > 0 ? `${instance.winRate}%` : "—" },
                  { label: "Total Trades", value: instance.totalTrades > 0 ? String(instance.totalTrades) : "—" },
                  { label: "Open Positions", value: String(instance.openPositions ?? 0) },
                  { label: "Entry Date", value: instance.entryDate ?? "—" },
                  { label: "Last Activity", value: instance.lastActivity ?? "—" },
                ].map((row, i, arr) => (
                  <div key={row.label}>
                    <div className="px-5 py-4 flex items-center justify-between gap-4">
                      <RL>{row.label}</RL>
                      <span className={cn("text-sm font-mono font-bold tabular-nums text-right", row.color ?? "text-white/80")}>{row.value}</span>
                    </div>
                    {i < arr.length - 1 && <div className="h-px bg-white/[0.04]" />}
                  </div>
                ))}
                {(instance.bestTrade != null || instance.worstTrade != null) && (
                  <div className="grid grid-cols-2 gap-3 p-4 border-t border-white/[0.04]">
                    {instance.bestTrade != null && (
                      <div className="glass-card p-4 rounded-xl"><RL>Best Trade</RL><p className="text-emerald-400 font-mono font-bold text-sm mt-2">+{formatCurrency(instance.bestTrade)}</p></div>
                    )}
                    {instance.worstTrade != null && (
                      <div className="glass-card p-4 rounded-xl"><RL>Worst Trade</RL><p className="text-red-400 font-mono font-bold text-sm mt-2">{formatCurrency(instance.worstTrade)}</p></div>
                    )}
                  </div>
                )}
              </div>
            )}

            {tab === "events" && (
              <div>
                <div className="flex items-center justify-between px-5 py-3 border-b border-white/[0.04]">
                  <RL>Activity Timeline</RL>
                  <button onClick={() => refetch()} className="text-white/20 hover:text-white/50 transition-colors rounded-lg p-1 hover:bg-white/[0.04]">
                    <RefreshCw size={11} />
                  </button>
                </div>
                {eventsLoading ? (
                  <div className="flex items-center justify-center py-16"><Loader2 size={16} className="animate-spin text-white/20" /></div>
                ) : !events || events.length === 0 ? (
                  <div className="flex flex-col items-center py-16 gap-3">
                    <History size={22} className="text-white/10" />
                    <p className="text-[10px] font-mono text-white/20">No events yet</p>
                  </div>
                ) : events.map((ev: any, i: number) => (
                  <div key={ev.id}>
                    <div className="px-5 py-4 flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-white/[0.04] border border-white/[0.07] flex items-center justify-center shrink-0 mt-0.5">
                        {EVENT_ICONS[ev.eventType] ?? EVENT_ICONS["default"]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] text-white/60 leading-relaxed">{ev.description}</p>
                        <p className="text-[9px] font-mono text-white/20 mt-1">{new Date(ev.createdAt).toLocaleString()}</p>
                      </div>
                    </div>
                    {i < events.length - 1 && <div className="h-px bg-white/[0.04]" />}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action bar (only for non-closed) */}
          {!isClosed && !isLocked && (
            <div className="border-t border-white/[0.055] p-4 space-y-2 shrink-0">
              <div className="grid grid-cols-2 gap-2">
                <button onClick={handleToggle} disabled={pauseResume.isPending}
                  className={cn("py-2.5 text-[10px] font-mono rounded-xl border transition-all flex items-center justify-center gap-1.5",
                    isActive ? "border-yellow-500/25 text-yellow-400 hover:bg-yellow-500/[0.07]" : "border-emerald-500/25 text-emerald-400 hover:bg-emerald-500/[0.07]"
                  )}>
                  {pauseResume.isPending ? <Loader2 size={12} className="animate-spin" /> : isActive ? <Pause size={12} /> : <Play size={12} />}
                  {isActive ? "Pause" : "Resume"}
                </button>
                <button onClick={() => setInner("addFunds")}
                  className="py-2.5 text-[10px] font-mono rounded-xl border border-primary/25 text-primary hover:bg-primary/[0.07] transition-all flex items-center justify-center gap-1.5">
                  <Plus size={12} /> Add Funds
                </button>
              </div>
              <button onClick={() => setInner("close")}
                className="w-full py-2.5 text-[10px] font-mono rounded-xl border border-red-500/15 text-red-400/60 hover:bg-red-500/[0.05] hover:text-red-400 transition-all flex items-center justify-center gap-1.5">
                <Archive size={11} /> Close & Archive
              </button>
            </div>
          )}
        </motion.div>
      </div>

      <AnimatePresence>
        {inner === "addFunds" && (
          <AddFundsModal instance={instance} botName={botName} balance={availableBalance}
            onConfirm={handleAddFunds} onClose={() => setInner(null)} />
        )}
        {inner === "close" && (
          <CloseModal instance={instance} botName={botName}
            onConfirm={handleClose} onClose={() => setInner(null)} />
        )}
      </AnimatePresence>
    </>
  );
}

/* ─── Premium Bot Card ─── */
function BotCard({ group, botInfo, availableBalance, onSelectInstance }: {
  group: any; botInfo: any; availableBalance: number;
  onSelectInstance: (inst: any) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [buyModal, setBuyModal] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const { toast } = useToast();
  const pauseResume = usePauseResumeInstance();

  const handleCardToggle = (inst: any) => {
    if (togglingId) return;
    setTogglingId(inst.instanceId);
    pauseResume.mutate({ id: inst.instanceId }, {
      onSettled: () => setTogglingId(null),
      onError: () => toast({ title: "Failed to update", description: "Could not change instance status.", variant: "destructive" }),
    });
  };

  const instances: any[] = group.instances ?? [];

  // Only non-closed instances count toward live metrics
  const liveInstances = instances.filter(i => i.status !== "Closed");
  const activeInstances = instances.filter(i => i.status === "Active");
  const pausedInstances = instances.filter(i => i.status === "Paused" || i.status === "Locked");
  const closedInstances = instances.filter(i => i.status === "Closed");

  const totalCapital = liveInstances.reduce((s, i) => s + (i.capital ?? 0), 0);
  const totalRealizedPnl = instances.reduce((s, i) => s + (i.realizedPnl ?? i.profit ?? 0), 0);
  const totalUnrealizedPnl = activeInstances.reduce((s, i) => s + (i.unrealizedPnl ?? 0), 0);
  const avgWinRate = liveInstances.length > 0
    ? liveInstances.reduce((s, i) => s + (i.winRate ?? 0), 0) / liveInstances.length : 0;

  const hasActive = activeInstances.length > 0;
  const hasPaused = pausedInstances.length > 0;

  // Best reference instance for duplication (active > paused > locked > closed)
  const STATUS_PRIO: Record<string, number> = { Active: 4, Paused: 3, Locked: 2, Closed: 1 };
  const refInstance = [...instances].sort((a, b) =>
    (STATUS_PRIO[b.status] ?? 0) - (STATUS_PRIO[a.status] ?? 0)
  )[0];

  const bars = useMemo(() => signalBars(group.botName ?? group.name, 16), [group.botName, group.name]);
  const pnlPositive = totalRealizedPnl >= 0;

  // Card glow class
  const glowStyle = hasActive
    ? { boxShadow: "0 0 0 1px rgba(52,211,153,0.10), 0 8px 40px rgba(0,0,0,0.55)" }
    : hasPaused
    ? { boxShadow: "0 0 0 1px rgba(255,193,7,0.08), 0 8px 36px rgba(0,0,0,0.5)" }
    : { boxShadow: "0 8px 32px rgba(0,0,0,0.45)" };

  return (
    <>
      <div className="card-premium card-sweep relative rounded-2xl overflow-hidden" style={glowStyle}>

        {/* Top accent line */}
        <div className="absolute top-0 left-0 right-0 h-px pointer-events-none" style={{
          background: hasActive
            ? "linear-gradient(90deg, transparent 0%, rgba(52,211,153,0.5) 50%, transparent 100%)"
            : hasPaused
            ? "linear-gradient(90deg, transparent 0%, rgba(250,204,21,0.4) 50%, transparent 100%)"
            : "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.08) 50%, transparent 100%)",
        }} />

        {/* Header */}
        <div className="p-6 pb-4">
          <div className="flex items-start justify-between gap-4">
            {/* Icon + name */}
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="relative shrink-0">
                <div className="w-11 h-11 rounded-2xl bg-primary/[0.08] border border-primary/[0.15] flex items-center justify-center">
                  <Bot size={18} className="text-primary/70" />
                </div>
                {hasActive && (
                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0e0e16] shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
                )}
              </div>
              <div className="min-w-0 pt-0.5">
                <h3 className="text-base font-bold text-white leading-tight truncate">{group.name ?? group.botName ?? "—"}</h3>
                <p className="text-[10px] font-mono text-white/30 mt-0.5">{group.pair ?? botInfo?.pair ?? "—"}</p>
              </div>
            </div>

            {/* Right badges */}
            <div className="flex flex-col items-end gap-2 shrink-0">
              {botInfo?.riskLevel && (
                <span className={cn("text-[9px] font-mono font-bold px-2.5 py-1 rounded-full border",
                  RISK_COLOR[botInfo.riskLevel], RISK_BG[botInfo.riskLevel], RISK_BR[botInfo.riskLevel])}>
                  {botInfo.riskLevel} Risk
                </span>
              )}
              <span className={cn("text-[9px] font-mono font-bold",
                hasActive ? "text-emerald-400" : hasPaused ? "text-yellow-400" : "text-white/25")}>
                {hasActive ? "● LIVE" : hasPaused ? "○ PAUSED" : "✕ CLOSED"}
              </span>
            </div>
          </div>

          {/* Signal bars visualization */}
          <div className="flex items-end gap-[2px] h-9 mt-5">
            {bars.map((h, i) => (
              <div key={i} className="flex-1 rounded-t-[2px] transition-all duration-1000" style={{
                height: `${Math.round(h)}%`,
                background: pnlPositive
                  ? `rgba(52,211,153,${0.15 + (i / bars.length) * 0.35})`
                  : `rgba(239,68,68,${0.12 + (i / bars.length) * 0.28})`,
                transitionDelay: `${i * 40}ms`,
              }} />
            ))}
          </div>
        </div>

        {/* Metrics grid */}
        <div className="border-t border-white/[0.055] grid grid-cols-3">
          {[
            { label: "Capital", value: totalCapital > 0 ? formatCurrency(totalCapital) : "—", color: "text-white/80" },
            {
              label: "Realized P&L",
              value: totalRealizedPnl !== 0 ? `${pnlPositive ? "+" : ""}${formatCurrency(totalRealizedPnl)}` : "—",
              color: totalRealizedPnl > 0 ? "text-emerald-400" : totalRealizedPnl < 0 ? "text-red-400" : "text-white/25"
            },
            {
              label: avgWinRate > 0 ? "Win Rate" : "Instances",
              value: avgWinRate > 0 ? `${avgWinRate.toFixed(0)}%` : String(liveInstances.length),
              color: "text-white/70"
            },
          ].map((m, i) => (
            <div key={m.label} className={cn("px-4 py-4", i > 0 && "border-l border-white/[0.055]")}>
              <RL>{m.label}</RL>
              <p className={cn("text-base font-mono font-bold tabular-nums mt-2 leading-none", m.color)}>{m.value}</p>
            </div>
          ))}
        </div>

        {/* Unrealized P&L (if any active) */}
        {totalUnrealizedPnl !== 0 && (
          <div className="border-t border-white/[0.055] px-4 py-3 flex items-center justify-between">
            <RL>Unrealized P&L</RL>
            <span className={cn("text-xs font-mono font-bold tabular-nums",
              totalUnrealizedPnl >= 0 ? "text-emerald-400/70" : "text-red-400/70")}>
              {totalUnrealizedPnl >= 0 ? "+" : ""}{formatCurrency(totalUnrealizedPnl)}
            </span>
          </div>
        )}

        {/* Instance pills + description */}
        <div className="border-t border-white/[0.055] px-5 py-4 space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            {activeInstances.length > 0 && (
              <span className="flex items-center gap-1.5 text-[9px] font-mono font-bold text-emerald-400 bg-emerald-400/[0.08] border border-emerald-400/20 px-2.5 py-1 rounded-full">
                <span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />{activeInstances.length} Active
              </span>
            )}
            {pausedInstances.length > 0 && (
              <span className="flex items-center gap-1.5 text-[9px] font-mono font-bold text-yellow-400 bg-yellow-400/[0.07] border border-yellow-400/20 px-2.5 py-1 rounded-full">
                ○ {pausedInstances.length} Paused
              </span>
            )}
            {closedInstances.length > 0 && (
              <span className="flex items-center gap-1.5 text-[9px] font-mono text-white/25 border border-white/[0.07] px-2.5 py-1 rounded-full">
                ✕ {closedInstances.length} Closed
              </span>
            )}
          </div>
          {botInfo?.description && (
            <p className="text-[10px] text-white/20 leading-relaxed line-clamp-2">{botInfo.description}</p>
          )}
        </div>

        {/* Expanded instance list */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-white/[0.055]"
            >
              {/* ── Live instances ── */}
              {liveInstances.length > 0 && (
                <>
                  <div className="px-4 pt-3.5 pb-1.5 flex items-center gap-2">
                    <span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />
                    <RL>Active Instances</RL>
                  </div>
                  {liveInstances.map((inst, i) => {
                    const pnl = inst.realizedPnl ?? inst.profit ?? 0;
                    const isActive = inst.status === "Active";
                    const botName = group.name ?? group.botName;
                    return (
                      <div key={inst.instanceId}>
                        <div className="flex items-center gap-3 px-4 py-3 hover:bg-white/[0.025] transition-all">
                          <div className={cn("w-1.5 h-1.5 rounded-full shrink-0",
                            isActive ? "bg-emerald-400 animate-pulse" : inst.status === "Paused" ? "bg-yellow-400" : "bg-primary/50"
                          )} />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-mono font-bold text-white/75">#{inst.instanceNumber}</span>
                              <span className="text-[10px] font-mono font-semibold text-white/50 truncate">{botName}</span>
                              <span className="text-[9px] font-mono text-white/25">{formatCurrency(inst.capital)}</span>
                            </div>
                            <span className={cn("text-[9px] font-mono",
                              isActive ? "text-emerald-400" : inst.status === "Paused" ? "text-yellow-400" : "text-primary/60"
                            )}>{inst.status}</span>
                          </div>
                          <span className={cn("text-[11px] font-mono font-bold tabular-nums shrink-0",
                            pnl >= 0 ? "text-emerald-400" : "text-red-400")}>
                            {pnl >= 0 ? "+" : ""}{formatCurrency(pnl)}
                          </span>
                          {inst.status !== "Locked" && (
                            <button
                              onClick={() => handleCardToggle(inst)}
                              disabled={!!togglingId}
                              title={isActive ? "Pause" : "Resume"}
                              className={cn(
                                "w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-all",
                                isActive
                                  ? "border-yellow-500/25 text-yellow-400/70 hover:bg-yellow-500/[0.08] hover:border-yellow-500/40"
                                  : "border-emerald-500/25 text-emerald-400/70 hover:bg-emerald-500/[0.08] hover:border-emerald-500/40",
                                togglingId === inst.instanceId && "opacity-60"
                              )}
                            >
                              {togglingId === inst.instanceId
                                ? <Loader2 size={9} className="animate-spin" />
                                : isActive ? <Pause size={9} /> : <Play size={9} />}
                            </button>
                          )}
                          <button onClick={() => onSelectInstance({ instance: inst, botName })}
                            className="text-[9px] font-mono text-white/20 hover:text-primary transition-colors px-2 py-1 rounded-lg hover:bg-primary/[0.07] shrink-0">
                            Open →
                          </button>
                        </div>
                        {i < liveInstances.length - 1 && <div className="h-px bg-white/[0.03] mx-4" />}
                      </div>
                    );
                  })}
                </>
              )}

              {/* ── Archived (Closed) instances ── */}
              {closedInstances.length > 0 && (
                <div className={cn("border-t", liveInstances.length > 0 ? "border-white/[0.06] mt-1" : "border-transparent")}>
                  <button
                    onClick={() => setArchiveOpen(o => !o)}
                    className="w-full px-4 py-2.5 flex items-center justify-between hover:bg-white/[0.02] transition-all group"
                  >
                    <div className="flex items-center gap-2">
                      <Archive size={10} className="text-white/15 group-hover:text-white/30 transition-colors" />
                      <span className="text-[9px] font-mono tracking-[0.28em] text-white/20 uppercase group-hover:text-white/35 transition-colors">
                        Archived · {closedInstances.length}
                      </span>
                    </div>
                    {archiveOpen
                      ? <ChevronUp size={10} className="text-white/20" />
                      : <ChevronDown size={10} className="text-white/20" />}
                  </button>
                  <AnimatePresence>
                    {archiveOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        {closedInstances.map((inst, i) => {
                          const pnl = inst.realizedPnl ?? inst.profit ?? 0;
                          const botName = group.name ?? group.botName;
                          return (
                            <div key={inst.instanceId} className="opacity-40">
                              <div className="flex items-center gap-3 px-4 py-2.5">
                                <div className="w-1.5 h-1.5 rounded-full shrink-0 bg-white/15" />
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="text-[11px] font-mono font-bold text-white/60">#{inst.instanceNumber}</span>
                                    <span className="text-[10px] font-mono text-white/40 truncate">{botName}</span>
                                    <span className="text-[9px] font-mono text-white/25">{formatCurrency(inst.capital)}</span>
                                  </div>
                                  <span className="text-[9px] font-mono text-white/20">Archived</span>
                                </div>
                                <span className={cn("text-[11px] font-mono font-bold tabular-nums shrink-0",
                                  pnl >= 0 ? "text-emerald-400/60" : "text-red-400/60")}>
                                  {pnl >= 0 ? "+" : ""}{formatCurrency(pnl)}
                                </span>
                              </div>
                              {i < closedInstances.length - 1 && <div className="h-px bg-white/[0.02] mx-4" />}
                            </div>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action row */}
        <div className="border-t border-white/[0.055] p-4 flex gap-2">
          <button onClick={() => setExpanded(e => !e)}
            className="btn-glass flex-1 py-2.5 text-[10px] font-mono flex items-center justify-center gap-1.5 rounded-xl">
            {expanded ? <><ChevronUp size={12} /> Hide</> : <><ChevronDown size={12} /> Manage</>}
          </button>
          {refInstance && (
            <button onClick={() => setBuyModal(true)}
              className="btn-pill flex-1 py-2.5 text-[10px] font-mono flex items-center justify-center gap-1.5">
              <Plus size={11} /> Buy Instance
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {buyModal && (
          <BuyInstanceModal
            botName={group.name ?? group.botName}
            botInfo={botInfo}
            refInstanceId={refInstance.instanceId}
            availableBalance={availableBalance}
            existingInstances={instances}
            onClose={() => setBuyModal(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}

/* ─── Page ─── */
export default function MyBots() {
  const { data: portfolio, isLoading: portLoading } = useBotPortfolio();
  const { data: availableBots } = useAvailableBots();
  const { data: stats } = useDashboardStats();
  const market = useMarketWebSocket();
  const [selectedInstance, setSelectedInstance] = useState<{ instance: any; botName: string } | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);

  const availableBalance = stats?.availableBalance ?? 0;

  // ALL hooks must be called before any early return — Rules of Hooks
  const groups: any[] = portfolio ?? [];

  // Join with available-bots for extra info
  const botInfoMap = useMemo(() => {
    const map: Record<string, any> = {};
    for (const b of availableBots ?? []) map[b.name] = b;
    return map;
  }, [availableBots]);

  // Aggregate stats — only non-closed instances
  const allInstances = groups.flatMap(g => g.instances ?? []);
  const liveInstances = allInstances.filter(i => i.status !== "Closed");
  const activeInstances = allInstances.filter(i => i.status === "Active");
  const totalDeployed = liveInstances.reduce((s, i) => s + (i.capital ?? 0), 0);
  const totalPnl = allInstances.reduce((s, i) => s + (i.realizedPnl ?? i.profit ?? 0), 0);

  // Separate live groups (with at least one non-closed instance) from fully-closed groups
  const liveGroups = groups.filter(g => (g.instances ?? []).some((i: any) => i.status !== "Closed"));
  const closedGroups = groups.filter(g => (g.instances ?? []).every((i: any) => i.status === "Closed"));

  // Early return AFTER all hooks
  if (portLoading) return (
    <div className="animate-pulse space-y-5 pb-12">
      <div className="glass-card h-14" />
      <div className="grid grid-cols-3 gap-3">{[0,1,2].map(i => <div key={i} className="stat-card h-20" />)}</div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">{[0,1,2,3].map(i => <div key={i} className="card-premium h-72 rounded-2xl" />)}</div>
    </div>
  );

  return (
    <motion.div initial="hidden" animate="show"
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
      className="pb-16">

      {/* Header */}
      <motion.div variants={rise(0)} className="flex items-end justify-between mb-6">
        <div>
          <RL>Portfolio</RL>
          <h1 className="text-4xl font-bold text-white tracking-tight mt-1.5">My Bots</h1>
        </div>
        <p className="text-[9px] font-mono text-white/20">
          {activeInstances.length} active · {liveGroups.length} strategies
        </p>
      </motion.div>

      {market.connected && market.price && (
        <motion.div variants={rise(0.02)} className="glass-card px-5 py-3 flex items-center gap-4 mb-8">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[9px] font-mono text-emerald-400/50 uppercase tracking-wider">Market</span>
          </div>
          <div className="w-px h-4 bg-white/[0.06]" />
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-white/30">BTC/USDT</span>
            <span className="text-sm font-mono font-bold text-white tabular-nums">
              ${market.price.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className={cn(
              "text-[10px] font-mono font-bold tabular-nums",
              market.price.change >= 0 ? "text-emerald-400" : "text-red-400"
            )}>
              {market.price.change >= 0 ? "+" : ""}{(market.price.change * 100).toFixed(3)}%
            </span>
          </div>
          {market.price.event && (
            <>
              <div className="w-px h-4 bg-white/[0.06]" />
              <span className="text-[8px] font-mono px-1.5 py-0.5 bg-yellow-400/10 text-yellow-400/70 border border-yellow-400/15 rounded uppercase tracking-wider">
                <Zap size={7} className="inline mr-0.5" />{market.price.event}
              </span>
            </>
          )}
          <div className="ml-auto flex items-center gap-2 text-[9px] font-mono text-white/20">
            {market.bots.length > 0 && (
              <span>{market.bots[0].marketCondition}</span>
            )}
          </div>
        </motion.div>
      )}

      {/* Summary stats */}
      <motion.div variants={rise(0.05)} className="grid grid-cols-3 gap-3 mb-8">
        {[
          { label: "Deployed Capital", value: totalDeployed > 0 ? formatCurrency(totalDeployed) : "—", color: "text-white/80" },
          { label: "Total Realized P&L", value: totalPnl !== 0 ? `${totalPnl >= 0 ? "+" : ""}${formatCurrency(totalPnl)}` : "—", color: totalPnl > 0 ? "text-emerald-400" : totalPnl < 0 ? "text-red-400" : "text-white/25" },
          { label: "Active Instances", value: String(activeInstances.length), color: activeInstances.length > 0 ? "text-primary" : "text-white/25" },
        ].map(m => (
          <div key={m.label} className="stat-card p-5">
            <RL>{m.label}</RL>
            <p className={cn("text-xl font-mono font-bold tabular-nums mt-2", m.color)}>{m.value}</p>
          </div>
        ))}
      </motion.div>

      {/* Empty state */}
      {groups.length === 0 && (
        <motion.div variants={rise(0.1)} className="glass-card flex flex-col items-center py-24 gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/[0.04] border border-white/[0.07] flex items-center justify-center">
            <Bot size={24} className="text-white/15" />
          </div>
          <p className="text-[10px] font-mono tracking-[0.2em] text-white/20 uppercase">No active strategies</p>
          <p className="text-xs text-white/15">Visit the Marketplace to request a trading strategy.</p>
        </motion.div>
      )}

      {/* Live strategy cards */}
      {liveGroups.length > 0 && (
        <motion.div variants={rise(0.08)}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {liveGroups.map((group, i) => (
              <motion.div key={group.id ?? group.botName ?? i} variants={rise(0.1 + i * 0.06)}>
                <BotCard
                  group={group}
                  botInfo={botInfoMap[group.botName]}
                  availableBalance={availableBalance}
                  onSelectInstance={({ instance, botName }) => setSelectedInstance({ instance, botName })}
                />
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* History: fully-closed strategy groups */}
      {closedGroups.length > 0 && (
        <motion.div variants={rise(0.15)} className="mt-8">
          <button onClick={() => setHistoryOpen(o => !o)}
            className="flex items-center gap-3 w-full mb-4 group">
            <Archive size={12} className="text-white/20" />
            <RL>Closed Strategies ({closedGroups.length})</RL>
            <div className="flex-1 h-px bg-white/[0.04]" />
            {historyOpen ? <ChevronUp size={12} className="text-white/20" /> : <ChevronDown size={12} className="text-white/20" />}
          </button>
          <AnimatePresence>
            {historyOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="glass-card overflow-hidden">
                  {closedGroups.map((group, i) => {
                    const closedPnl = (group.instances ?? []).reduce((s: number, inst: any) => s + (inst.realizedPnl ?? inst.profit ?? 0), 0);
                    return (
                      <div key={group.id ?? group.botName ?? i}>
                        <div className="flex items-center justify-between px-5 py-4 opacity-50">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-8 h-8 rounded-xl bg-white/[0.04] border border-white/[0.07] flex items-center justify-center shrink-0">
                              <Bot size={14} className="text-white/20" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-white/50 truncate">{group.name ?? group.botName ?? "—"}</p>
                              <p className="text-[9px] font-mono text-white/20">{(group.instances ?? []).length} closed</p>
                            </div>
                          </div>
                          <p className={cn("text-sm font-mono font-bold tabular-nums shrink-0",
                            closedPnl >= 0 ? "text-emerald-400/50" : "text-red-400/50")}>
                            {closedPnl >= 0 ? "+" : ""}{formatCurrency(closedPnl)}
                          </p>
                        </div>
                        {i < closedGroups.length - 1 && <div className="h-px bg-white/[0.04]" />}
                      </div>
                    );
                  })}
                </div>
                <p className="text-[9px] font-mono text-white/15 mt-3 text-center">
                  Closed strategies are permanently archived. Capital was returned at close.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Instance detail panel */}
      <AnimatePresence>
        {selectedInstance && (
          <InstancePanel
            instance={selectedInstance.instance}
            botName={selectedInstance.botName}
            availableBalance={availableBalance}
            onClose={() => setSelectedInstance(null)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
