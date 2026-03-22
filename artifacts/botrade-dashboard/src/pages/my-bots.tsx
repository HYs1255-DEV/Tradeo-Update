import { useState, ReactElement } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, Button, Badge } from "@/components/ui/core";
import { formatCurrency, cn } from "@/lib/utils";
import {
  Bot, TrendingUp, TrendingDown, Plus, X, Play, Pause,
  Trash2, DollarSign, Activity, AlertTriangle, Layers,
  Clock, ChevronRight, BarChart3, Target, ShieldAlert, Copy,
  CheckCircle2, Loader2, RefreshCw, History, ArrowUpRight, ArrowDownRight,
} from "lucide-react";
import {
  useBotPortfolio, usePauseResumeInstance, useAddFundsToInstance,
  useDeleteInstance, useDuplicateInstance, useInstanceEvents,
} from "@/hooks/use-dashboard-data";
import { useToast } from "@/hooks/use-toast";

const cv = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } };
const iv = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } } };

const RISK_COLOR: Record<string, string> = { Low: "text-green-400", Medium: "text-yellow-400", High: "text-red-400" };
const RISK_BG: Record<string, string> = { Low: "bg-green-500/10 border-green-500/20", Medium: "bg-yellow-500/10 border-yellow-500/20", High: "bg-red-500/10 border-red-500/20" };

const STATUS_CONFIG: Record<string, { label: string; dot: string; text: string; badge: string }> = {
  Active:  { label: "Active",  dot: "bg-green-400",  text: "text-green-400",  badge: "bg-green-500/10 border-green-500/20" },
  Paused:  { label: "Paused",  dot: "bg-yellow-400", text: "text-yellow-400", badge: "bg-yellow-500/10 border-yellow-500/20" },
  Locked:  { label: "Locked",  dot: "bg-red-400",    text: "text-red-400",    badge: "bg-red-500/10 border-red-500/20" },
  Closed:  { label: "Closed",  dot: "bg-white/20",   text: "text-muted-foreground", badge: "bg-white/5 border-white/10" },
  default: { label: "Unknown", dot: "bg-white/20",   text: "text-muted-foreground", badge: "bg-white/5 border-white/10" },
};

const EVENT_ICONS: Record<string, ReactElement> = {
  created: <CheckCircle2 size={12} className="text-green-400" />,
  activated: <Play size={12} className="text-green-400" />,
  paused: <Pause size={12} className="text-yellow-400" />,
  resumed: <Play size={12} className="text-blue-400" />,
  funds_added: <Plus size={12} className="text-primary" />,
  closed: <X size={12} className="text-red-400" />,
  admin_adjustment: <ShieldAlert size={12} className="text-purple-400" />,
  note_added: <Activity size={12} className="text-muted-foreground" />,
  default: <Clock size={12} className="text-muted-foreground" />,
};

// ─── Add Funds Modal ─────────────────────────────────────────────────────────
function AddFundsModal({ instance, botName, onConfirm, onClose }: { instance: any; botName: string; onConfirm: (amount: number) => void; onClose: () => void }) {
  const [amount, setAmount] = useState("");
  const parsed = parseFloat(amount);
  const valid = !isNaN(parsed) && parsed >= 50;
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <motion.div initial={{ opacity: 0, scale: 0.96, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ type: "spring", stiffness: 400, damping: 30 }} className="relative w-full max-w-sm z-10">
        <Card className="p-6 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <div><p className="text-xs text-muted-foreground">Add capital</p><p className="font-bold text-white">{botName} #{instance.instanceNumber}</p></div>
            <button onClick={onClose} className="p-1.5 rounded-full text-muted-foreground hover:text-white hover:bg-white/5"><X size={16} /></button>
          </div>
          <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Current capital</span>
            <span className="font-bold text-white">{formatCurrency(instance.capital)}</span>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-muted-foreground">Amount to add</label>
            <div className="relative">
              <DollarSign size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input type="number" value={amount} onChange={e => setAmount(e.target.value)} min={50} className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl pl-8 pr-4 py-3 text-white text-sm focus:outline-none focus:border-primary/40 transition-all" placeholder="e.g. 500" />
            </div>
            {valid && <p className="text-xs text-green-400">New total: {formatCurrency(instance.capital + parsed)}</p>}
            {amount && !valid && <p className="text-xs text-red-400">Minimum $50</p>}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button variant="success" size="sm" className="flex-1" disabled={!valid} onClick={() => valid && onConfirm(parsed)}>
              <Plus size={13} className="mr-1.5" /> Add Funds
            </Button>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}

// ─── Duplicate Modal ─────────────────────────────────────────────────────────
function DuplicateModal({ instance, botName, onConfirm, onClose }: { instance: any; botName: string; onConfirm: (amount: number) => void; onClose: () => void }) {
  const [amount, setAmount] = useState(String(instance.capital));
  const parsed = parseFloat(amount);
  const valid = !isNaN(parsed) && parsed >= 100;
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <motion.div initial={{ opacity: 0, scale: 0.96, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ type: "spring", stiffness: 400, damping: 30 }} className="relative w-full max-w-sm z-10">
        <Card className="p-6 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <div><p className="text-xs text-muted-foreground">New instance</p><p className="font-bold text-white">{botName} strategy</p></div>
            <button onClick={onClose} className="p-1.5 rounded-full text-muted-foreground hover:text-white hover:bg-white/5"><X size={16} /></button>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-muted-foreground">Capital for this instance</label>
            <div className="relative">
              <DollarSign size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input type="number" value={amount} onChange={e => setAmount(e.target.value)} min={100} className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl pl-8 pr-4 py-3 text-white text-sm focus:outline-none focus:border-primary/40 transition-all" placeholder="Min. $100" />
            </div>
            {amount && !valid && <p className="text-xs text-red-400">Minimum $100</p>}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button size="sm" className="flex-1" disabled={!valid} onClick={() => valid && onConfirm(parsed)}>
              <Copy size={13} className="mr-1.5" /> Create Instance
            </Button>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}

// ─── Close Confirm Modal ─────────────────────────────────────────────────────
function CloseModal({ instance, botName, onConfirm, onClose }: { instance: any; botName: string; onConfirm: () => void; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <motion.div initial={{ opacity: 0, scale: 0.96, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ type: "spring", stiffness: 400, damping: 30 }} className="relative w-full max-w-sm z-10">
        <Card className="p-6 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <div><p className="text-xs text-muted-foreground">Close instance</p><p className="font-bold text-white">{botName} #{instance.instanceNumber}</p></div>
            <button onClick={onClose} className="p-1.5 rounded-full text-muted-foreground hover:text-white hover:bg-white/5"><X size={16} /></button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3">
              <p className="text-xs text-muted-foreground mb-0.5">Capital</p>
              <p className="text-sm font-bold text-white">{formatCurrency(instance.capital)}</p>
            </div>
            <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3">
              <p className="text-xs text-muted-foreground mb-0.5">Current value</p>
              <p className={cn("text-sm font-bold", instance.realizedPnl >= 0 ? "text-green-400" : "text-red-400")}>{formatCurrency(instance.currentValue)}</p>
            </div>
          </div>
          <div className="bg-red-500/[0.06] border border-red-500/20 rounded-xl p-3 flex gap-2">
            <AlertTriangle size={14} className="text-red-400 shrink-0 mt-0.5" />
            <p className="text-xs text-red-400/90 leading-relaxed">Closing this instance will stop all trading. {formatCurrency(instance.currentValue)} will be returned to your balance.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button variant="danger" size="sm" className="flex-1" onClick={onConfirm}>Confirm Close</Button>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}

// ─── Instance Detail Panel ────────────────────────────────────────────────────
type InnerModal = { type: "addFunds" | "duplicate" | "close"; instance: any } | null;

function InstanceDetailPanel({ instance, botName, onClose }: { instance: any; botName: string; onClose: () => void }) {
  const [innerModal, setInnerModal] = useState<InnerModal>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "events">("overview");
  const { toast } = useToast();
  const { data: events, isLoading: eventsLoading, refetch: refetchEvents } = useInstanceEvents(instance.instanceId);
  const { data: portfolio } = useBotPortfolio();
  const pauseResume = usePauseResumeInstance();
  const addFunds = useAddFundsToInstance();
  const deleteInst = useDeleteInstance();
  const duplicate = useDuplicateInstance();

  // Use live data from cache so optimistic updates (pause/resume) are reflected immediately
  const liveInstance = portfolio?.flatMap((g: any) => g.instances).find((i: any) => i.instanceId === instance.instanceId) ?? instance;

  const cfg = STATUS_CONFIG[liveInstance.status] ?? STATUS_CONFIG["default"];
  const isActive = liveInstance.status === "Active";
  const isLocked = liveInstance.status === "Locked";
  const isClosed = liveInstance.status === "Closed";
  const realizedPnl = liveInstance.realizedPnl ?? liveInstance.profit ?? 0;
  const unrealizedPnl = liveInstance.unrealizedPnl ?? 0;

  const handleToggle = () => {
    pauseResume.mutate({ id: instance.instanceId }, {
      onSuccess: () => toast({ title: `Instance ${isActive ? "paused" : "resumed"}` }),
      onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
    });
  };

  const handleAddFunds = (amount: number) => {
    addFunds.mutate({ id: instance.instanceId, amount }, {
      onSuccess: () => { setInnerModal(null); toast({ title: "Funds added", description: `$${amount.toLocaleString()} added.` }); },
      onError: (err: any) => { setInnerModal(null); toast({ title: "Error", description: err.message, variant: "destructive" }); },
    });
  };

  const handleDuplicate = (amount: number) => {
    duplicate.mutate({ id: instance.instanceId, amount }, {
      onSuccess: () => { setInnerModal(null); toast({ title: "Instance created" }); onClose(); },
      onError: (err: any) => { setInnerModal(null); toast({ title: "Error", description: err.message, variant: "destructive" }); },
    });
  };

  const handleClose = () => {
    deleteInst.mutate({ id: instance.instanceId }, {
      onSuccess: () => { setInnerModal(null); toast({ title: "Instance closed", description: `${formatCurrency(liveInstance.currentValue)} returned.` }); onClose(); },
      onError: (err: any) => { setInnerModal(null); toast({ title: "Error", description: err.message, variant: "destructive" }); },
    });
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-end p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
        <motion.div
          initial={{ opacity: 0, x: 80 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 80 }}
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
          className="relative w-full max-w-md h-full max-h-[calc(100vh-2rem)] overflow-y-auto z-10"
        >
          <Card className="p-6 flex flex-col gap-5 h-full">
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <h2 className="font-bold text-white">{botName} #{liveInstance.instanceNumber}</h2>
                  <span className={cn("inline-flex items-center gap-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full border", cfg.badge, cfg.text)}>
                    <span className={cn("w-1.5 h-1.5 rounded-full", cfg.dot, isActive && "animate-pulse")} />
                    {cfg.label}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">Instance #{liveInstance.instanceNumber} · Started {liveInstance.entryDate}</p>
              </div>
              <button onClick={onClose} className="p-1.5 rounded-full text-muted-foreground hover:text-white hover:bg-white/5 shrink-0"><X size={18} /></button>
            </div>

            {/* Admin note */}
            {liveInstance.adminNote && (
              <div className="bg-purple-500/[0.06] border border-purple-500/20 rounded-xl p-3 flex gap-2">
                <ShieldAlert size={13} className="text-purple-400 shrink-0 mt-0.5" />
                <p className="text-xs text-purple-400/90">{liveInstance.adminNote}</p>
              </div>
            )}

            {/* P&L summary bar */}
            <div className={cn("rounded-xl border p-4", realizedPnl >= 0 ? "bg-green-500/[0.04] border-green-500/15" : "bg-red-500/[0.04] border-red-500/15")}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-muted-foreground/70">Realized P&L</span>
                <span className={cn("text-xl font-display font-bold", realizedPnl >= 0 ? "text-green-400" : "text-red-400")}>
                  {realizedPnl >= 0 ? "+" : ""}{formatCurrency(realizedPnl)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground/50">Unrealized</span>
                <span className={cn(unrealizedPnl >= 0 ? "text-green-400/60" : "text-red-400/60")}>
                  {unrealizedPnl >= 0 ? "+" : ""}{formatCurrency(unrealizedPnl)}
                </span>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-white/[0.06]">
              {[
                { id: "overview", label: "Overview", icon: <BarChart3 size={12} /> },
                { id: "events", label: "Activity", icon: <History size={12} /> },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={cn(
                    "flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold border-b-2 transition-all",
                    activeTab === tab.id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-white"
                  )}
                >
                  {tab.icon} {tab.label}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {activeTab === "overview" && (
                <motion.div key="overview" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-col gap-4">
                  {/* Stats grid */}
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { label: "Allocated Capital", value: formatCurrency(liveInstance.capital) },
                      { label: "Current Value", value: formatCurrency(liveInstance.currentValue), color: liveInstance.currentValue >= liveInstance.capital ? "text-green-400" : "text-red-400" },
                      { label: "Win Rate", value: liveInstance.winRate > 0 ? `${liveInstance.winRate}%` : "—" },
                      { label: "Total Trades", value: liveInstance.totalTrades > 0 ? String(liveInstance.totalTrades) : "—" },
                      { label: "Open Positions", value: liveInstance.openPositions > 0 ? String(liveInstance.openPositions) : "0" },
                      { label: "Closed Positions", value: liveInstance.closedPositions > 0 ? String(liveInstance.closedPositions) : "0" },
                    ].map(s => (
                      <div key={s.label} className="bg-white/[0.02] border border-white/[0.04] rounded-lg p-3">
                        <p className="text-[9px] text-muted-foreground/50 uppercase tracking-wider mb-1">{s.label}</p>
                        <p className={cn("text-sm font-bold", s.color ?? "text-white")}>{s.value}</p>
                      </div>
                    ))}
                  </div>

                  {/* Best / Worst trade */}
                  {(liveInstance.bestTrade !== null || liveInstance.worstTrade !== null) && (
                    <div className="grid grid-cols-2 gap-2">
                      {liveInstance.bestTrade !== null && (
                        <div className="bg-green-500/[0.04] border border-green-500/15 rounded-lg p-3 flex items-center gap-2">
                          <ArrowUpRight size={14} className="text-green-400 shrink-0" />
                          <div>
                            <p className="text-[9px] text-muted-foreground/50 uppercase tracking-wider mb-0.5">Best Trade</p>
                            <p className="text-xs font-bold text-green-400">+{formatCurrency(liveInstance.bestTrade)}</p>
                          </div>
                        </div>
                      )}
                      {liveInstance.worstTrade !== null && (
                        <div className="bg-red-500/[0.04] border border-red-500/15 rounded-lg p-3 flex items-center gap-2">
                          <ArrowDownRight size={14} className="text-red-400 shrink-0" />
                          <div>
                            <p className="text-[9px] text-muted-foreground/50 uppercase tracking-wider mb-0.5">Worst Trade</p>
                            <p className="text-xs font-bold text-red-400">{formatCurrency(liveInstance.worstTrade)}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Timestamps */}
                  <div className="space-y-2 text-xs">
                    {[
                      { label: "Entry Date", value: liveInstance.entryDate },
                      { label: "Last Execution", value: liveInstance.lastExecutionAt ? new Date(liveInstance.lastExecutionAt).toLocaleString() : "—" },
                      { label: "Last Activity", value: liveInstance.lastActivity ?? "—" },
                    ].map(f => (
                      <div key={f.label} className="flex justify-between py-1.5 border-b border-white/[0.04]">
                        <span className="text-muted-foreground/60">{f.label}</span>
                        <span className="text-white/70 font-mono text-[11px]">{f.value}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === "events" && (
                <motion.div key="events" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs text-muted-foreground">Activity Timeline</p>
                    <button onClick={() => refetchEvents()} className="p-1.5 rounded-lg text-muted-foreground hover:text-white transition-colors">
                      <RefreshCw size={11} />
                    </button>
                  </div>
                  {eventsLoading ? (
                    <div className="flex items-center justify-center py-10">
                      <Loader2 size={18} className="animate-spin text-muted-foreground/40" />
                    </div>
                  ) : !events || events.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 py-10 text-center">
                      <History size={22} className="text-muted-foreground/20" />
                      <p className="text-xs text-muted-foreground/50">No events recorded yet</p>
                    </div>
                  ) : (
                    <div className="relative pl-5">
                      <div className="absolute left-1.5 top-2 bottom-2 w-px bg-white/[0.06]" />
                      <div className="space-y-4">
                        {events.map((event: any, idx: number) => (
                          <motion.div
                            key={event.id}
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.04 }}
                            className="relative"
                          >
                            <div className="absolute -left-[14px] top-0.5 w-5 h-5 rounded-full bg-[#0F1320] border border-white/[0.08] flex items-center justify-center">
                              {EVENT_ICONS[event.eventType] ?? EVENT_ICONS["default"]}
                            </div>
                            <div className="bg-white/[0.02] border border-white/[0.04] rounded-xl p-3">
                              <p className="text-xs text-white/80 leading-relaxed">{event.description}</p>
                              <p className="text-[10px] text-muted-foreground/40 mt-1.5 font-mono">{new Date(event.createdAt).toLocaleString()}</p>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Action buttons */}
            {!isClosed && !isLocked && (
              <div className="pt-2 border-t border-white/[0.06] flex flex-col gap-2 mt-auto">
                <div className="grid grid-cols-3 gap-2">
                  <Button variant="outline" size="sm" onClick={handleToggle} disabled={pauseResume.isPending} className={isActive ? "text-yellow-400 border-yellow-400/20 hover:bg-yellow-400/[0.08]" : "text-green-400 border-green-400/20 hover:bg-green-400/[0.08]"}>
                    {pauseResume.isPending ? <Loader2 size={12} className="animate-spin" /> : isActive ? <Pause size={12} /> : <Play size={12} />}
                    <span className="ml-1.5">{isActive ? "Pause" : "Resume"}</span>
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setInnerModal({ type: "addFunds", instance: liveInstance })} className="text-blue-400 border-blue-400/20 hover:bg-blue-400/[0.08]">
                    <Plus size={12} /><span className="ml-1.5">Funds</span>
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setInnerModal({ type: "duplicate", instance: liveInstance })} className="text-primary border-primary/20 hover:bg-primary/[0.08]">
                    <Copy size={12} /><span className="ml-1.5">Clone</span>
                  </Button>
                </div>
                <Button variant="outline" size="sm" onClick={() => setInnerModal({ type: "close", instance: liveInstance })} className="w-full text-red-400/70 border-red-400/15 hover:bg-red-400/[0.08] hover:text-red-400">
                  <Trash2 size={12} className="mr-1.5" /> Close Instance
                </Button>
              </div>
            )}

            {isClosed && (
              <div className="mt-auto pt-2 border-t border-white/[0.06]">
                <p className="text-center text-xs text-muted-foreground/40">This instance is closed.</p>
              </div>
            )}
          </Card>
        </motion.div>
      </div>

      <AnimatePresence>
        {innerModal?.type === "addFunds" && (
          <AddFundsModal instance={innerModal.instance} botName={botName} onConfirm={handleAddFunds} onClose={() => setInnerModal(null)} />
        )}
        {innerModal?.type === "duplicate" && (
          <DuplicateModal instance={innerModal.instance} botName={botName} onConfirm={handleDuplicate} onClose={() => setInnerModal(null)} />
        )}
        {innerModal?.type === "close" && (
          <CloseModal instance={innerModal.instance} botName={botName} onConfirm={handleClose} onClose={() => setInnerModal(null)} />
        )}
      </AnimatePresence>
    </>
  );
}

// ─── Strategy Card ─────────────────────────────────────────────────────────────
function StrategyCard({ group, onSelectInstance }: { group: any; onSelectInstance: (inst: any) => void }) {
  const totalPnl = group.totalPnl ?? (group.totalRealizedPnl + group.totalUnrealizedPnl);
  const isProfit = totalPnl >= 0;

  const nonClosedInstances: any[] = group.instances.filter((i: any) => i.status !== "Closed");
  const closedInstances: any[] = group.instances.filter((i: any) => i.status === "Closed");
  const firstManageable = nonClosedInstances[0] ?? group.instances[0];

  return (
    <Card className="p-5 flex flex-col h-full hover:border-white/12 transition-all">
      <div className="flex items-start gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
          <Bot size={18} className="text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-white">{group.name}</h3>
          <p className="text-xs text-muted-foreground">{group.pair} · {group.strategyType}</p>
        </div>
        <span className={cn("text-[10px] font-bold px-2 py-1 rounded-lg border shrink-0", RISK_COLOR[group.riskLevel], RISK_BG[group.riskLevel])}>{group.riskLevel}</span>
      </div>

      {/* Portfolio summary */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="bg-white/[0.03] border border-white/5 rounded-lg p-2.5">
          <div className="flex items-center gap-1 mb-1"><Layers size={10} className="text-blue-400" /><p className="text-[9px] text-muted-foreground/50 uppercase tracking-wider">Instances</p></div>
          <p className="text-xs font-bold text-white">
            {group.activeCount} active{group.pausedCount > 0 ? ` · ${group.pausedCount} paused` : ""}
            {closedInstances.length > 0 && <span className="text-muted-foreground/40"> · {closedInstances.length} closed</span>}
          </p>
        </div>
        <div className="bg-white/[0.03] border border-white/5 rounded-lg p-2.5">
          <div className="flex items-center gap-1 mb-1"><DollarSign size={10} className="text-green-400" /><p className="text-[9px] text-muted-foreground/50 uppercase tracking-wider">Capital</p></div>
          <p className="text-xs font-bold text-white">{formatCurrency(group.totalCapital)}</p>
        </div>
        <div className="bg-white/[0.03] border border-white/5 rounded-lg p-2.5">
          <div className="flex items-center gap-1 mb-1">
            {isProfit ? <TrendingUp size={10} className="text-green-400" /> : <TrendingDown size={10} className="text-red-400" />}
            <p className="text-[9px] text-muted-foreground/50 uppercase tracking-wider">Total P&L</p>
          </div>
          <p className={cn("text-xs font-bold", isProfit ? "text-green-400" : "text-red-400")}>{isProfit ? "+" : ""}{formatCurrency(totalPnl)}</p>
        </div>
        <div className="bg-white/[0.03] border border-white/5 rounded-lg p-2.5">
          <div className="flex items-center gap-1 mb-1"><Target size={10} className="text-primary" /><p className="text-[9px] text-muted-foreground/50 uppercase tracking-wider">Avg Win Rate</p></div>
          <p className="text-xs font-bold text-white">{group.avgWinRate > 0 ? `${group.avgWinRate}%` : "—"}</p>
        </div>
      </div>

      {/* Active / paused instance list */}
      <div className="flex flex-col gap-1.5 mb-4">
        {nonClosedInstances.map((inst: any) => {
          const cfg = STATUS_CONFIG[inst.status] ?? STATUS_CONFIG["default"];
          return (
            <button
              key={inst.instanceId}
              onClick={() => onSelectInstance(inst)}
              className="flex items-center gap-3 p-2.5 rounded-xl border border-white/[0.05] bg-white/[0.015] hover:bg-white/[0.04] hover:border-white/10 transition-all text-left w-full group"
            >
              <span className={cn("text-[10px] font-bold w-6 h-6 rounded-lg flex items-center justify-center border shrink-0 transition-colors", cfg.badge, cfg.text)}>#{inst.instanceNumber}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", cfg.dot, inst.status === "Active" && "animate-pulse")} />
                  <span className="text-xs text-white/70">{cfg.label}</span>
                  <span className="text-xs text-muted-foreground/40">·</span>
                  <span className="text-xs text-white/50">{formatCurrency(inst.capital)}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={cn("text-xs font-bold", inst.realizedPnl >= 0 ? "text-green-400" : "text-red-400")}>
                  {inst.realizedPnl >= 0 ? "+" : ""}{formatCurrency(inst.realizedPnl ?? inst.profit ?? 0)}
                </span>
                <ChevronRight size={12} className="text-muted-foreground/30 group-hover:text-white/40 transition-colors" />
              </div>
            </button>
          );
        })}

        {/* Collapsed closed instances row */}
        {closedInstances.length > 0 && (
          <button
            onClick={() => onSelectInstance(closedInstances[0])}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-white/[0.04] bg-white/[0.01] hover:bg-white/[0.03] transition-all text-left w-full"
          >
            <span className="text-[10px] text-muted-foreground/40">
              {closedInstances.length} closed instance{closedInstances.length > 1 ? "s" : ""} — view history
            </span>
            <ChevronRight size={10} className="text-muted-foreground/20 ml-auto" />
          </button>
        )}
      </div>

      <div className="mt-auto">
        <Button variant="outline" className="w-full" size="sm" onClick={() => onSelectInstance(firstManageable)}>
          <Activity size={13} className="mr-1.5" /> Manage Instances
        </Button>
      </div>
    </Card>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function MyBots() {
  const { data: portfolio, isLoading } = useBotPortfolio();
  const [selectedInstance, setSelectedInstance] = useState<{ inst: any; group: any } | null>(null);

  const activePortfolio = portfolio?.filter(g => g.instances.some((i: any) => i.status !== "Closed")) ?? [];
  const closedPortfolio = portfolio?.filter(g => g.instances.every((i: any) => i.status === "Closed")) ?? [];

  const totalCapital = activePortfolio.reduce((s: number, g: any) => s + g.totalCapital, 0);
  const totalPnl = activePortfolio.reduce((s: number, g: any) => s + g.totalRealizedPnl + g.totalUnrealizedPnl, 0);
  const totalRealizedPnl = activePortfolio.reduce((s: number, g: any) => s + g.totalRealizedPnl, 0);
  const totalUnrealizedPnl = activePortfolio.reduce((s: number, g: any) => s + g.totalUnrealizedPnl, 0);
  const totalActive = activePortfolio.reduce((s: number, g: any) => s + g.activeCount, 0);

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12">
        <div className="skeleton h-8 w-48 rounded mb-2" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[0,1,2].map(i => <div key={i} className="skeleton h-72 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <>
      <motion.div variants={cv} initial="hidden" animate="show" className="space-y-7 pb-14">
        {/* Header + summary */}
        <motion.div variants={iv} className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">My Bots</h1>
            <p className="text-xs text-muted-foreground/50 mt-1 tracking-widest uppercase font-medium">Active Strategy Portfolio</p>
          </div>
          {activePortfolio.length > 0 && (
            <div className="flex items-center gap-4 flex-wrap">
              {[
                { label: "Capital deployed", value: formatCurrency(totalCapital), color: "text-white" },
                { label: "Realized P&L", value: `${totalRealizedPnl >= 0 ? "+" : ""}${formatCurrency(totalRealizedPnl)}`, color: totalRealizedPnl >= 0 ? "text-green-400" : "text-red-400" },
                { label: "Unrealized P&L", value: `${totalUnrealizedPnl >= 0 ? "+" : ""}${formatCurrency(totalUnrealizedPnl)}`, color: totalUnrealizedPnl >= 0 ? "text-green-400/70" : "text-red-400/70" },
                { label: "Active instances", value: String(totalActive), color: "text-primary" },
              ].map(s => (
                <div key={s.label} className="text-right">
                  <p className="text-[10px] text-muted-foreground/40 uppercase tracking-wider mb-0.5">{s.label}</p>
                  <p className={cn("text-sm font-bold", s.color)}>{s.value}</p>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Empty state */}
        {activePortfolio.length === 0 && (
          <motion.div variants={iv} className="flex flex-col items-center gap-5 py-24 text-center">
            <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.07] flex items-center justify-center">
              <Bot size={28} className="text-muted-foreground/30" />
            </div>
            <div>
              <h3 className="font-bold text-white text-lg mb-1">No active strategies</h3>
              <p className="text-sm text-muted-foreground/60 max-w-xs leading-relaxed">Visit the Marketplace to request access to a trading strategy. Once activated, your instances will appear here.</p>
            </div>
          </motion.div>
        )}

        {/* Active strategies grid */}
        {activePortfolio.length > 0 && (
          <motion.div variants={cv} className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {activePortfolio.map((group: any) => (
              <motion.div key={group.id} variants={iv}>
                <StrategyCard
                  group={group}
                  onSelectInstance={inst => setSelectedInstance({ inst, group })}
                />
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Closed (archived) */}
        {closedPortfolio.length > 0 && (
          <motion.div variants={iv}>
            <div className="flex items-center gap-3 mb-4">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-widest">Archived</h2>
              <div className="flex-1 h-px bg-white/[0.04]" />
              <span className="text-xs text-muted-foreground/40">{closedPortfolio.length} strategy</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 opacity-50">
              {closedPortfolio.map((group: any) => (
                <StrategyCard key={group.id} group={group} onSelectInstance={inst => setSelectedInstance({ inst, group })} />
              ))}
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Instance Detail Slide Panel */}
      <AnimatePresence>
        {selectedInstance && (
          <InstanceDetailPanel
            key={selectedInstance.inst.instanceId}
            instance={selectedInstance.inst}
            botName={selectedInstance.group.name}
            onClose={() => setSelectedInstance(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
