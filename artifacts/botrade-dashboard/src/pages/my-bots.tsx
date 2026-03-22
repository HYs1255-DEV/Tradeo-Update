import { useState, ReactElement } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { formatCurrency, cn } from "@/lib/utils";
import {
  useBotPortfolio, usePauseResumeInstance, useAddFundsToInstance,
  useDeleteInstance, useDuplicateInstance, useInstanceEvents,
} from "@/hooks/use-dashboard-data";
import { useToast } from "@/hooks/use-toast";
import {
  Bot, Plus, X, Play, Pause, DollarSign, AlertTriangle,
  Copy, CheckCircle2, Loader2, RefreshCw, History, Clock,
  ShieldAlert, ChevronRight, Archive, BarChart2,
} from "lucide-react";

/* ─────────── tiny helpers ─────────── */
const RL = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[9px] font-mono tracking-[0.28em] text-white/25 uppercase select-none">{children}</p>
);
const rise = (d = 0) => ({
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] as any, delay: d } },
});

const STATUS_DOT: Record<string, string> = {
  Active: "bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.7)]",
  Paused: "bg-yellow-400",
  Locked: "bg-red-400",
  Closed: "bg-white/20",
  Archived: "bg-white/10",
};
const STATUS_TEXT: Record<string, string> = {
  Active: "text-emerald-400",
  Paused: "text-yellow-400",
  Locked: "text-red-400",
  Closed: "text-white/25",
  Archived: "text-white/20",
};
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

/* ─────────── Modal Shell ─────────── */
function ModalShell({ onClose, children, width = "max-w-sm" }: { onClose?: () => void; children: React.ReactNode; width?: string }) {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose} className="absolute inset-0 bg-black/80 backdrop-blur-[2px]" />
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className={cn("relative w-full z-10 glass-modal", width)}
      >
        {children}
      </motion.div>
    </div>
  );
}

/* ─────────── Add Funds Modal ─────────── */
function AddFundsModal({ instance, botName, onConfirm, onClose }: { instance: any; botName: string; onConfirm: (n: number) => void; onClose: () => void }) {
  const [amount, setAmount] = useState("");
  const parsed = parseFloat(amount);
  const valid = !isNaN(parsed) && parsed >= 50;
  return (
    <ModalShell onClose={onClose}>
      <div className="p-6 space-y-5">
        <div className="flex justify-between items-start">
          <div>
            <RL>Add Capital</RL>
            <p className="text-white font-bold mt-1">{botName} <span className="text-white/30">#{instance.instanceNumber}</span></p>
          </div>
          <button onClick={onClose} className="btn-glass w-8 h-8 flex items-center justify-center rounded-xl text-white/40 hover:text-white"><X size={14} /></button>
        </div>
        <div className="stat-card rounded-xl px-5 py-3 flex justify-between items-center">
          <RL>Current Capital</RL>
          <span className="text-white font-mono text-sm font-bold">{formatCurrency(instance.capital)}</span>
        </div>
        <div>
          <RL>Amount to Add</RL>
          <div className="relative mt-2">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 font-mono text-sm pointer-events-none">$</span>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)} min={50} className="input-dark pl-8" placeholder="500" />
          </div>
          {valid && <p className="text-[10px] text-emerald-400 font-mono mt-1.5">New total → {formatCurrency(instance.capital + parsed)}</p>}
          {amount && !valid && <p className="text-[10px] text-red-400 font-mono mt-1.5">Minimum $50</p>}
        </div>
        <div className="flex gap-2 pt-1">
          <button onClick={onClose} className="btn-glass flex-1 py-2.5 text-xs font-mono rounded-xl">Cancel</button>
          <button disabled={!valid} onClick={() => valid && onConfirm(parsed)} className="btn-pill flex-1 py-2.5 text-xs font-mono disabled:opacity-30">Add Funds</button>
        </div>
      </div>
    </ModalShell>
  );
}

/* ─────────── Clone Modal ─────────── */
function CloneModal({ instance, botName, onConfirm, onClose }: { instance: any; botName: string; onConfirm: (n: number) => void; onClose: () => void }) {
  const [amount, setAmount] = useState(String(instance.capital));
  const parsed = parseFloat(amount);
  const valid = !isNaN(parsed) && parsed >= 100;
  return (
    <ModalShell onClose={onClose}>
      <div className="p-6 space-y-5">
        <div className="flex justify-between items-start">
          <div>
            <RL>New Instance</RL>
            <p className="text-white font-bold mt-1">{botName}</p>
          </div>
          <button onClick={onClose} className="btn-glass w-8 h-8 flex items-center justify-center rounded-xl text-white/40 hover:text-white"><X size={14} /></button>
        </div>
        <div>
          <RL>Starting Capital</RL>
          <div className="relative mt-2">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 font-mono text-sm pointer-events-none">$</span>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)} min={100} className="input-dark pl-8" placeholder="1000" />
          </div>
          {amount && !valid && <p className="text-[10px] text-red-400 font-mono mt-1.5">Minimum $100</p>}
        </div>
        <div className="flex gap-2 pt-1">
          <button onClick={onClose} className="btn-glass flex-1 py-2.5 text-xs font-mono rounded-xl">Cancel</button>
          <button disabled={!valid} onClick={() => valid && onConfirm(parsed)} className="btn-pill flex-1 py-2.5 text-xs font-mono disabled:opacity-30">Create Instance</button>
        </div>
      </div>
    </ModalShell>
  );
}

/* ─────────── Close Confirm Modal ─────────── */
function CloseModal({ instance, botName, onConfirm, onClose }: { instance: any; botName: string; onConfirm: () => void; onClose: () => void }) {
  return (
    <ModalShell onClose={onClose}>
      <div className="p-6 space-y-5">
        <div className="flex justify-between items-start">
          <div>
            <RL>Close Instance</RL>
            <p className="text-white font-bold mt-1">{botName} <span className="text-white/30">#{instance.instanceNumber}</span></p>
          </div>
          <button onClick={onClose} className="btn-glass w-8 h-8 flex items-center justify-center rounded-xl text-white/40 hover:text-white"><X size={14} /></button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="stat-card p-4 rounded-xl">
            <RL>Capital</RL>
            <p className="text-white font-mono font-bold text-sm mt-2">{formatCurrency(instance.capital)}</p>
          </div>
          <div className="stat-card p-4 rounded-xl">
            <RL>Return Value</RL>
            <p className={cn("font-mono font-bold text-sm mt-2", (instance.realizedPnl ?? 0) >= 0 ? "text-emerald-400" : "text-red-400")}>
              {formatCurrency(instance.currentValue)}
            </p>
          </div>
        </div>
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl border border-red-500/20 bg-red-500/[0.04]">
          <AlertTriangle size={13} className="text-red-400 mt-0.5 shrink-0" />
          <p className="text-[11px] text-red-400/80 leading-relaxed">
            Closing permanently stops all trading. {formatCurrency(instance.currentValue)} will be returned to your balance.
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={onClose} className="btn-glass flex-1 py-2.5 text-xs font-mono rounded-xl">Cancel</button>
          <button onClick={onConfirm} className="btn-danger-premium flex-1 py-2.5 text-xs font-mono rounded-xl">Confirm Close</button>
        </div>
      </div>
    </ModalShell>
  );
}

/* ─────────── Instance Detail Panel ─────────── */
type InnerModal = { type: "addFunds" | "clone" | "close"; instance: any } | null;

function InstancePanel({ instance, botName, onClose }: { instance: any; botName: string; onClose: () => void }) {
  const [innerModal, setInnerModal] = useState<InnerModal>(null);
  const [tab, setTab] = useState<"overview" | "events">("overview");
  const { toast } = useToast();
  const { data: events, isLoading: eventsLoading, refetch: refetchEvents } = useInstanceEvents(instance.instanceId);
  const { data: portfolio } = useBotPortfolio();
  const pauseResume = usePauseResumeInstance();
  const addFunds = useAddFundsToInstance();
  const deleteInst = useDeleteInstance();
  const duplicate = useDuplicateInstance();

  const live = portfolio?.flatMap((g: any) => g.instances).find((i: any) => i.instanceId === instance.instanceId) ?? instance;
  const isActive = live.status === "Active";
  const isLocked = live.status === "Locked";
  const isClosed = live.status === "Closed";
  const realizedPnl = live.realizedPnl ?? live.profit ?? 0;
  const unrealizedPnl = live.unrealizedPnl ?? 0;

  const handleToggle = () =>
    pauseResume.mutate({ id: instance.instanceId }, {
      onSuccess: () => toast({ title: `Instance ${isActive ? "paused" : "resumed"}` }),
      onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
    });

  const handleAddFunds = (amount: number) =>
    addFunds.mutate({ id: instance.instanceId, amount }, {
      onSuccess: () => { setInnerModal(null); toast({ title: "Funds added" }); },
      onError: (e: any) => { setInnerModal(null); toast({ title: "Error", description: e.message, variant: "destructive" }); },
    });

  const handleClone = (amount: number) =>
    duplicate.mutate({ id: instance.instanceId, amount }, {
      onSuccess: () => { setInnerModal(null); toast({ title: "Instance created" }); onClose(); },
      onError: (e: any) => { setInnerModal(null); toast({ title: "Error", description: e.message, variant: "destructive" }); },
    });

  const handleClose = () =>
    deleteInst.mutate({ id: instance.instanceId }, {
      onSuccess: () => { setInnerModal(null); toast({ title: "Instance closed and archived" }); onClose(); },
      onError: (e: any) => { setInnerModal(null); toast({ title: "Error", description: e.message, variant: "destructive" }); },
    });

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-end justify-end">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose} className="absolute inset-0 bg-black/50" />
        <motion.div
          initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 60 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full max-w-[420px] h-full glass-panel flex flex-col overflow-y-auto z-10"
        >
          {/* Header */}
          <div className="p-6 flex items-start justify-between sticky top-0 border-b border-white/[0.055] backdrop-blur-xl"
            style={{ background: "rgba(11,15,28,0.96)" }}>
            <div>
              <RL>{botName}</RL>
              <div className="flex items-center gap-2 mt-1.5">
                <div className={cn("w-1.5 h-1.5 rounded-full shrink-0", STATUS_DOT[live.status] ?? "bg-white/20", isActive && "animate-pulse")} />
                <p className="text-white font-bold font-mono">#{live.instanceNumber}</p>
                <span className={cn("text-[10px] font-mono font-bold", STATUS_TEXT[live.status] ?? "text-white/30")}>{live.status}</span>
              </div>
            </div>
            <button onClick={onClose} className="btn-glass w-8 h-8 flex items-center justify-center rounded-xl text-white/40 hover:text-white mt-0.5">
              <X size={14} />
            </button>
          </div>

          {/* P&L Banner */}
          <div className={cn("px-6 py-5 border-b border-white/[0.055]", realizedPnl >= 0 ? "bg-emerald-500/[0.04]" : "bg-red-500/[0.04]")}>
            <div className="flex items-end justify-between">
              <div>
                <RL>Realized P&L</RL>
                <p className={cn("text-3xl font-mono font-bold mt-1 tabular-nums", realizedPnl >= 0 ? "text-emerald-400" : "text-red-400")}>
                  {realizedPnl >= 0 ? "+" : ""}{formatCurrency(realizedPnl)}
                </p>
              </div>
              <div className="text-right">
                <RL>Unrealized</RL>
                <p className={cn("text-sm font-mono font-bold mt-1", unrealizedPnl >= 0 ? "text-emerald-400/60" : "text-red-400/60")}>
                  {unrealizedPnl >= 0 ? "+" : ""}{formatCurrency(unrealizedPnl)}
                </p>
              </div>
            </div>
          </div>

          {live.adminNote && (
            <div className="px-6 py-3 border-b border-white/[0.055] bg-purple-500/[0.04] flex items-start gap-2">
              <ShieldAlert size={12} className="text-purple-400 shrink-0 mt-0.5" />
              <p className="text-[11px] text-purple-400/80">{live.adminNote}</p>
            </div>
          )}

          {/* Tabs */}
          <div className="flex border-b border-white/[0.055]">
            {[{ id: "overview", label: "Overview" }, { id: "events", label: "Activity" }].map(t => (
              <button key={t.id} onClick={() => setTab(t.id as any)}
                className={cn("flex-1 py-3 text-[10px] font-mono tracking-[0.2em] uppercase transition-colors border-b-[1.5px] -mb-px",
                  tab === t.id ? "text-primary border-primary" : "text-white/20 border-transparent hover:text-white/50"
                )}>
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto">
            <AnimatePresence mode="wait">
              {tab === "overview" && (
                <motion.div key="ov" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  {[
                    { label: "Allocated Capital", value: formatCurrency(live.capital) },
                    { label: "Current Value", value: formatCurrency(live.currentValue), color: live.currentValue >= live.capital ? "text-emerald-400" : "text-red-400" },
                    { label: "Win Rate", value: live.winRate > 0 ? `${live.winRate}%` : "—" },
                    { label: "Total Trades", value: live.totalTrades > 0 ? String(live.totalTrades) : "—" },
                    { label: "Open Positions", value: String(live.openPositions ?? 0) },
                    { label: "Entry Date", value: live.entryDate },
                    { label: "Last Activity", value: live.lastActivity ?? "—" },
                  ].map((row, i, arr) => (
                    <div key={row.label}>
                      <div className="px-6 py-4 flex items-center justify-between">
                        <RL>{row.label}</RL>
                        <span className={cn("text-sm font-mono font-bold", row.color ?? "text-white/80")}>{row.value}</span>
                      </div>
                      {i < arr.length - 1 && <div className="h-px bg-white/[0.04] mx-6" />}
                    </div>
                  ))}
                  {(live.bestTrade !== null || live.worstTrade !== null) && (
                    <>
                      <div className="h-px bg-white/[0.04]" />
                      <div className="grid grid-cols-2 gap-3 p-4">
                        {live.bestTrade !== null && (
                          <div className="stat-card p-4 rounded-xl">
                            <RL>Best Trade</RL>
                            <p className="text-emerald-400 font-mono font-bold text-sm mt-2">+{formatCurrency(live.bestTrade)}</p>
                          </div>
                        )}
                        {live.worstTrade !== null && (
                          <div className="stat-card p-4 rounded-xl">
                            <RL>Worst Trade</RL>
                            <p className="text-red-400 font-mono font-bold text-sm mt-2">{formatCurrency(live.worstTrade)}</p>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </motion.div>
              )}

              {tab === "events" && (
                <motion.div key="ev" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <div className="px-6 py-4 flex items-center justify-between border-b border-white/[0.055]">
                    <RL>Activity Timeline</RL>
                    <button onClick={() => refetchEvents()} className="text-white/20 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/[0.04]">
                      <RefreshCw size={11} />
                    </button>
                  </div>
                  {eventsLoading ? (
                    <div className="flex items-center justify-center py-16"><Loader2 size={16} className="animate-spin text-white/20" /></div>
                  ) : !events || events.length === 0 ? (
                    <div className="flex flex-col items-center py-16 gap-2">
                      <History size={20} className="text-white/10" />
                      <p className="text-[10px] font-mono text-white/20">No events recorded</p>
                    </div>
                  ) : events.map((ev: any, i: number) => (
                    <div key={ev.id}>
                      <div className="px-6 py-4 flex items-start gap-3">
                        <div className="mt-0.5 shrink-0 w-5 h-5 rounded-full bg-white/[0.04] border border-white/[0.07] flex items-center justify-center">
                          {EVENT_ICONS[ev.eventType] ?? EVENT_ICONS["default"]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] text-white/70 leading-relaxed">{ev.description}</p>
                          <p className="text-[9px] font-mono text-white/20 mt-1">{new Date(ev.createdAt).toLocaleString()}</p>
                        </div>
                      </div>
                      {i < events.length - 1 && <div className="h-px bg-white/[0.04]" />}
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Action bar */}
          {!isClosed && !isLocked && (
            <div className="border-t border-white/[0.055] p-4 space-y-2 shrink-0">
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={handleToggle} disabled={pauseResume.isPending}
                  className={cn("py-2.5 text-[10px] font-mono rounded-xl border transition-all flex flex-col items-center gap-1",
                    isActive ? "border-yellow-500/25 text-yellow-400 hover:bg-yellow-500/[0.07]" : "border-emerald-500/25 text-emerald-400 hover:bg-emerald-500/[0.07]"
                  )}
                >
                  {pauseResume.isPending ? <Loader2 size={12} className="animate-spin" /> : isActive ? <Pause size={12} /> : <Play size={12} />}
                  {isActive ? "Pause" : "Resume"}
                </button>
                <button onClick={() => setInnerModal({ type: "addFunds", instance: live })}
                  className="py-2.5 text-[10px] font-mono rounded-xl border border-primary/25 text-primary hover:bg-primary/[0.07] transition-all flex flex-col items-center gap-1">
                  <Plus size={12} />Funds
                </button>
                <button onClick={() => setInnerModal({ type: "clone", instance: live })}
                  className="btn-glass py-2.5 text-[10px] font-mono rounded-xl flex flex-col items-center gap-1">
                  <Copy size={12} />Clone
                </button>
              </div>
              <button onClick={() => setInnerModal({ type: "close", instance: live })}
                className="w-full py-2.5 text-[10px] font-mono rounded-xl border border-red-500/15 text-red-400/60 hover:bg-red-500/[0.05] hover:text-red-400 transition-all flex items-center justify-center gap-2">
                <Archive size={11} /> Close & Archive Instance
              </button>
            </div>
          )}
        </motion.div>
      </div>

      <AnimatePresence>
        {innerModal?.type === "addFunds" && (
          <AddFundsModal instance={innerModal.instance} botName={botName} onConfirm={handleAddFunds} onClose={() => setInnerModal(null)} />
        )}
        {innerModal?.type === "clone" && (
          <CloneModal instance={innerModal.instance} botName={botName} onConfirm={handleClone} onClose={() => setInnerModal(null)} />
        )}
        {innerModal?.type === "close" && (
          <CloseModal instance={innerModal.instance} botName={botName} onConfirm={handleClose} onClose={() => setInnerModal(null)} />
        )}
      </AnimatePresence>
    </>
  );
}

/* ─────────── Instance Row ─────────── */
function InstanceRow({ instance, botName, onClick }: { instance: any; botName: string; onClick: () => void }) {
  const pnl = instance.realizedPnl ?? instance.profit ?? 0;
  const isActive = instance.status === "Active";
  const isClosed = instance.status === "Closed";

  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-4 px-4 py-3.5 text-left group hover:bg-white/[0.025] rounded-xl transition-all"
    >
      {/* Status dot */}
      <div className={cn("w-1.5 h-1.5 rounded-full shrink-0", STATUS_DOT[instance.status] ?? "bg-white/20",
        isActive && "animate-pulse")} />

      {/* Bot name + instance # */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-sm font-bold text-white/80 truncate">{botName}</span>
          <span className="text-[10px] font-mono text-white/25 shrink-0">#{instance.instanceNumber}</span>
        </div>
        <span className={cn("text-[9px] font-mono", STATUS_TEXT[instance.status] ?? "text-white/20")}>{instance.status}</span>
      </div>

      {/* Capital */}
      <div className="text-right shrink-0">
        <p className="text-sm font-mono font-bold text-white/70">{formatCurrency(instance.capital)}</p>
        <p className="text-[9px] font-mono text-white/20">capital</p>
      </div>

      {/* P&L */}
      <div className="text-right shrink-0 w-24">
        <p className={cn("text-sm font-mono font-bold tabular-nums", pnl >= 0 ? "text-emerald-400" : "text-red-400")}>
          {pnl >= 0 ? "+" : ""}{formatCurrency(pnl)}
        </p>
        <p className="text-[9px] font-mono text-white/20">realized</p>
      </div>

      {/* Win rate (only for active/paused) */}
      {!isClosed && instance.winRate > 0 && (
        <div className="text-right shrink-0 w-14 hidden sm:block">
          <p className="text-sm font-mono font-bold text-white/50">{instance.winRate}%</p>
          <p className="text-[9px] font-mono text-white/20">win rate</p>
        </div>
      )}

      {/* Entry date */}
      <div className="text-right shrink-0 hidden md:block">
        <p className="text-[10px] font-mono text-white/25">{instance.entryDate}</p>
      </div>

      <ChevronRight size={12} className="text-white/15 group-hover:text-primary/50 transition-colors shrink-0" />
    </button>
  );
}

/* ─────────── Page ─────────── */
type LifecycleTab = "active" | "paused" | "history";

export default function MyBots() {
  const { data: portfolio, isLoading } = useBotPortfolio();
  const [selectedInstance, setSelectedInstance] = useState<{ instance: any; botName: string } | null>(null);
  const [tab, setTab] = useState<LifecycleTab>("active");

  if (isLoading) return (
    <div className="animate-pulse space-y-5 pb-12">
      <div className="glass-card h-12" />
      <div className="grid grid-cols-3 gap-3">{[0,1,2].map(i => <div key={i} className="stat-card h-20" />)}</div>
      {[0,1,2].map(i => <div key={i} className="glass-card h-14" />)}
    </div>
  );

  // Flatten all instances from all groups
  const allInstances: Array<{ instance: any; botName: string }> = (portfolio ?? []).flatMap((g: any) =>
    (g.instances ?? []).map((inst: any) => ({ instance: inst, botName: g.botName }))
  );

  const activeInstances = allInstances.filter(({ instance }) => instance.status === "Active");
  const pausedInstances = allInstances.filter(({ instance }) => instance.status === "Paused" || instance.status === "Locked");
  const closedInstances = allInstances.filter(({ instance }) => instance.status === "Closed");

  const totalDeployed = activeInstances.concat(pausedInstances).reduce((s, { instance }) => s + (instance.capital ?? 0), 0);
  const totalPnl = allInstances.reduce((s, { instance }) => s + (instance.realizedPnl ?? instance.profit ?? 0), 0);

  const tabInstances: Record<LifecycleTab, typeof allInstances> = {
    active: activeInstances,
    paused: pausedInstances,
    history: closedInstances,
  };

  const shown = tabInstances[tab];

  return (
    <motion.div initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }} className="pb-16">

      {/* Header */}
      <motion.div variants={rise(0)} className="flex items-end justify-between mb-8">
        <div>
          <RL>Portfolio</RL>
          <h1 className="text-4xl font-bold text-white tracking-tight mt-1.5">My Bots</h1>
        </div>
        <p className="text-[9px] font-mono text-white/20">
          {activeInstances.length} active · {allInstances.length} total
        </p>
      </motion.div>

      {/* Summary Stats */}
      <motion.div variants={rise(0.05)} className="grid grid-cols-3 gap-3 mb-8">
        {[
          { label: "Deployed Capital", value: formatCurrency(totalDeployed), color: "text-white/80" },
          { label: "Total Realized P&L", value: `${totalPnl >= 0 ? "+" : ""}${formatCurrency(totalPnl)}`, color: totalPnl >= 0 ? "text-emerald-400" : "text-red-400" },
          { label: "Active Instances", value: String(activeInstances.length), color: activeInstances.length > 0 ? "text-primary" : "text-white/30" },
        ].map(m => (
          <div key={m.label} className="stat-card p-5">
            <RL>{m.label}</RL>
            <p className={cn("text-2xl font-mono font-bold tabular-nums mt-2", m.color)}>{m.value}</p>
          </div>
        ))}
      </motion.div>

      {/* Empty state */}
      {allInstances.length === 0 ? (
        <motion.div variants={rise(0.1)} className="glass-card flex flex-col items-center py-24 gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/[0.04] border border-white/[0.07] flex items-center justify-center">
            <Bot size={24} className="text-white/15" />
          </div>
          <p className="text-[10px] font-mono tracking-[0.2em] text-white/20 uppercase">No active strategies</p>
          <p className="text-xs text-white/15">Visit the Marketplace to request a trading strategy.</p>
        </motion.div>
      ) : (
        <motion.div variants={rise(0.08)}>
          {/* Lifecycle tabs */}
          <div className="flex gap-2 mb-4">
            {([
              { id: "active" as LifecycleTab, label: "Active", count: activeInstances.length, dot: "bg-emerald-400" },
              { id: "paused" as LifecycleTab, label: "Paused", count: pausedInstances.length, dot: "bg-yellow-400" },
              { id: "history" as LifecycleTab, label: "History", count: closedInstances.length, dot: "bg-white/25" },
            ]).map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={cn("chip-filter flex items-center gap-2", tab === t.id && "chip-active")}>
                <div className={cn("w-1.5 h-1.5 rounded-full", t.id === tab ? "bg-primary" : t.dot)} />
                {t.label}
                {t.count > 0 && (
                  <span className={cn("text-[9px] font-mono font-bold ml-0.5", tab === t.id ? "text-primary" : "text-white/30")}>
                    {t.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Instance list */}
          <div className="glass-card overflow-hidden">
            {/* Table header */}
            <div className="flex items-center gap-4 px-5 py-3 border-b border-white/[0.055]">
              <div className="w-1.5 shrink-0" />
              <div className="flex-1"><RL>Bot / Instance</RL></div>
              <div className="text-right shrink-0 w-20"><RL>Capital</RL></div>
              <div className="text-right shrink-0 w-24"><RL>P&L</RL></div>
              <div className="text-right shrink-0 w-14 hidden sm:block"><RL>Win %</RL></div>
              <div className="text-right shrink-0 hidden md:block w-20"><RL>Entry</RL></div>
              <div className="w-4 shrink-0" />
            </div>

            {shown.length === 0 ? (
              <div className="flex flex-col items-center py-16 gap-3">
                {tab === "history"
                  ? <><Archive size={24} className="text-white/10" /><p className="text-[10px] font-mono text-white/20">No closed instances</p></>
                  : tab === "paused"
                  ? <><Pause size={24} className="text-white/10" /><p className="text-[10px] font-mono text-white/20">No paused instances</p></>
                  : <><Bot size={24} className="text-white/10" /><p className="text-[10px] font-mono text-white/20">No active instances</p></>
                }
              </div>
            ) : (
              <div className="p-2 space-y-0.5">
                {shown.map(({ instance, botName }, i) => (
                  <div key={instance.instanceId}>
                    <InstanceRow
                      instance={instance}
                      botName={botName}
                      onClick={() => setSelectedInstance({ instance, botName })}
                    />
                    {i < shown.length - 1 && <div className="h-px bg-white/[0.03] mx-4" />}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* History note */}
          {tab === "history" && closedInstances.length > 0 && (
            <div className="flex items-center gap-2.5 mt-3 px-4 py-3 rounded-xl border border-white/[0.05] bg-white/[0.02]">
              <Archive size={12} className="text-white/20 shrink-0" />
              <p className="text-[10px] font-mono text-white/20">Closed instances are archived permanently. Capital was returned to your balance at close.</p>
            </div>
          )}
        </motion.div>
      )}

      {/* Instance panel */}
      <AnimatePresence>
        {selectedInstance && (
          <InstancePanel
            instance={selectedInstance.instance}
            botName={selectedInstance.botName}
            onClose={() => setSelectedInstance(null)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
