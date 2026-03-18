import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, Button } from "@/components/ui/core";
import { formatCurrency, cn } from "@/lib/utils";
import {
  Bot,
  TrendingUp,
  TrendingDown,
  Plus,
  X,
  Eye,
  Play,
  Pause,
  Copy,
  Trash2,
  DollarSign,
  Activity,
  AlertTriangle,
  Layers,
  CheckCircle2,
  Clock,
} from "lucide-react";
import {
  MOCK_BOT_PORTFOLIO,
  type BotStrategyGroup,
  type BotInstance,
} from "@/lib/fake-data";
import { AddInstanceModal } from "@/components/add-instance-modal";

// ─── Animation Variants (match marketplace) ───────────────────────────────────

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } },
};

// ─── Risk helpers (match marketplace) ─────────────────────────────────────────

const RISK_COLOR: Record<string, string> = {
  Low: "text-green-400",
  Medium: "text-yellow-400",
  High: "text-red-400",
};
const RISK_BG: Record<string, string> = {
  Low: "bg-green-500/10 border-green-500/20",
  Medium: "bg-yellow-500/10 border-yellow-500/20",
  High: "bg-red-500/10 border-red-500/20",
};

// ─── Duplicate Modal ───────────────────────────────────────────────────────────

function DuplicateModal({
  instance,
  botName,
  onConfirm,
  onClose,
}: {
  instance: BotInstance;
  botName: string;
  onConfirm: (amount: number) => void;
  onClose: () => void;
}) {
  const [amount, setAmount] = useState(String(instance.investedAmount));
  const parsed = parseFloat(amount);
  const valid = !isNaN(parsed) && parsed >= 100;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <motion.div initial={{ opacity: 0, scale: 0.96, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 12 }} transition={{ type: "spring", stiffness: 400, damping: 30 }} className="relative w-full max-w-sm z-10">
        <Card className="p-6 flex flex-col gap-5">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-xs text-muted-foreground">Duplicate instance</p>
              <p className="font-bold text-white">{botName} #{instance.instanceNumber}</p>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-full text-muted-foreground hover:text-white hover:bg-white/5 transition-colors"><X size={16} /></button>
          </div>
          <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Original capital</span>
            <span className="font-bold text-white">{formatCurrency(instance.investedAmount)}</span>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-muted-foreground">New capital amount</label>
            <div className="relative">
              <DollarSign size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input type="number" value={amount} onChange={e => setAmount(e.target.value)} min={100} className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl pl-8 pr-4 py-3 text-white text-sm focus:outline-none focus:border-primary/40 transition-all" placeholder="e.g. 2500" />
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

// ─── Add Funds Modal ───────────────────────────────────────────────────────────

function AddFundsModal({
  instance,
  botName,
  onConfirm,
  onClose,
}: {
  instance: BotInstance;
  botName: string;
  onConfirm: (amount: number) => void;
  onClose: () => void;
}) {
  const [amount, setAmount] = useState("");
  const parsed = parseFloat(amount);
  const valid = !isNaN(parsed) && parsed >= 50;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <motion.div initial={{ opacity: 0, scale: 0.96, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 12 }} transition={{ type: "spring", stiffness: 400, damping: 30 }} className="relative w-full max-w-sm z-10">
        <Card className="p-6 flex flex-col gap-5">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-xs text-muted-foreground">Add funds</p>
              <p className="font-bold text-white">{botName} #{instance.instanceNumber}</p>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-full text-muted-foreground hover:text-white hover:bg-white/5 transition-colors"><X size={16} /></button>
          </div>
          <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Current capital</span>
            <span className="font-bold text-white">{formatCurrency(instance.investedAmount)}</span>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-muted-foreground">Amount to add</label>
            <div className="relative">
              <DollarSign size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input type="number" value={amount} onChange={e => setAmount(e.target.value)} min={50} className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl pl-8 pr-4 py-3 text-white text-sm focus:outline-none focus:border-primary/40 transition-all" placeholder="e.g. 500" />
            </div>
            {valid && <p className="text-xs text-green-400">New total: {formatCurrency(instance.investedAmount + parsed)}</p>}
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

// ─── Withdraw Modal ────────────────────────────────────────────────────────────

function WithdrawModal({
  instance,
  botName,
  onConfirm,
  onClose,
}: {
  instance: BotInstance;
  botName: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <motion.div initial={{ opacity: 0, scale: 0.96, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 12 }} transition={{ type: "spring", stiffness: 400, damping: 30 }} className="relative w-full max-w-sm z-10">
        <Card className="p-6 flex flex-col gap-5">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-xs text-muted-foreground">Withdraw</p>
              <p className="font-bold text-white">{botName} #{instance.instanceNumber}</p>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-full text-muted-foreground hover:text-white hover:bg-white/5 transition-colors"><X size={16} /></button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3">
              <p className="text-xs text-muted-foreground mb-0.5">Capital</p>
              <p className="text-sm font-bold text-white">{formatCurrency(instance.investedAmount)}</p>
            </div>
            <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3">
              <p className="text-xs text-muted-foreground mb-0.5">Current value</p>
              <p className={cn("text-sm font-bold", instance.profit >= 0 ? "text-green-400" : "text-red-400")}>{formatCurrency(instance.currentValue)}</p>
            </div>
          </div>
          <div className="bg-yellow-500/[0.06] border border-yellow-500/20 rounded-xl p-3 flex gap-2">
            <AlertTriangle size={14} className="text-yellow-400 shrink-0 mt-0.5" />
            <p className="text-xs text-yellow-400/90 leading-relaxed">Withdrawing will close this instance and stop all trading. This cannot be undone.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button variant="danger" size="sm" className="flex-1" onClick={onConfirm}>Confirm Withdraw</Button>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}

// ─── Instance row inside detail modal ─────────────────────────────────────────

type InnerModal =
  | { type: "duplicate"; instance: BotInstance }
  | { type: "addFunds"; instance: BotInstance }
  | { type: "withdraw"; instance: BotInstance }
  | null;

function InstanceRow({
  instance,
  onToggle,
  onAction,
}: {
  instance: BotInstance;
  onToggle: () => void;
  onAction: (type: "duplicate" | "addFunds" | "withdraw" | "delete") => void;
}) {
  const isActive = instance.status === "Active";
  const isProfit = instance.profit >= 0;

  return (
    <div className={cn(
      "rounded-xl border p-4 transition-colors",
      isActive ? "border-white/[0.07] bg-white/[0.02]" : "border-white/[0.04] bg-transparent opacity-80"
    )}>
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <span className={cn(
            "text-xs font-bold w-7 h-7 rounded-lg flex items-center justify-center border",
            isActive ? "bg-primary/10 border-primary/20 text-primary" : "bg-white/[0.04] border-white/[0.06] text-muted-foreground"
          )}>
            #{instance.instanceNumber}
          </span>
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-1.5 w-1.5">
              {isActive && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-60" />}
              <span className={cn("relative inline-flex rounded-full h-1.5 w-1.5", isActive ? "bg-green-400" : "bg-white/20")} />
            </span>
            <span className="text-xs text-muted-foreground">{instance.status}</span>
          </div>
          <span className="text-xs text-muted-foreground/50 flex items-center gap-1">
            <Clock size={9} /> {instance.lastActivity}
          </span>
        </div>
        {/* Actions */}
        <div className="flex items-center gap-1">
          <button onClick={onToggle} title={isActive ? "Pause" : "Start"} className={cn("p-1.5 rounded-lg border text-xs transition-colors", isActive ? "text-yellow-400 border-yellow-400/20 bg-yellow-400/[0.06] hover:bg-yellow-400/[0.12]" : "text-green-400 border-green-400/20 bg-green-400/[0.06] hover:bg-green-400/[0.12]")}>
            {isActive ? <Pause size={11} /> : <Play size={11} />}
          </button>
          <button onClick={() => onAction("addFunds")} title="Add Funds" className="p-1.5 rounded-lg border text-blue-400 border-blue-400/20 bg-blue-400/[0.06] hover:bg-blue-400/[0.12] transition-colors">
            <Plus size={11} />
          </button>
          <button onClick={() => onAction("withdraw")} title="Withdraw" className="p-1.5 rounded-lg border text-muted-foreground border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.07] hover:text-white transition-colors">
            <TrendingDown size={11} />
          </button>
          <button onClick={() => onAction("duplicate")} title="Duplicate" className="p-1.5 rounded-lg border text-primary border-primary/20 bg-primary/[0.06] hover:bg-primary/[0.12] transition-colors">
            <Copy size={11} />
          </button>
          <button onClick={() => onAction("delete")} title="Delete" className="p-1.5 rounded-lg border text-red-400/50 border-red-400/10 bg-transparent hover:bg-red-400/[0.08] hover:text-red-400 transition-colors">
            <Trash2 size={11} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        <div>
          <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wider mb-0.5">Capital</p>
          <p className="text-sm font-bold text-white">{formatCurrency(instance.investedAmount)}</p>
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wider mb-0.5">Value</p>
          <p className="text-sm font-bold text-white">{formatCurrency(instance.currentValue)}</p>
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wider mb-0.5">P&L</p>
          <p className={cn("text-sm font-bold flex items-center gap-0.5", isProfit ? "text-green-400" : "text-red-400")}>
            {isProfit ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
            {isProfit ? "+" : ""}{instance.profitPercent.toFixed(1)}%
          </p>
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wider mb-0.5">Win Rate</p>
          <p className="text-sm font-bold text-white">{instance.winRate > 0 ? `${instance.winRate}%` : "—"}</p>
        </div>
      </div>
    </div>
  );
}

// ─── Details Modal ─────────────────────────────────────────────────────────────

function DetailsModal({
  group,
  onUpdate,
  onClose,
}: {
  group: BotStrategyGroup;
  onUpdate: (updated: BotStrategyGroup) => void;
  onClose: () => void;
}) {
  const [instances, setInstances] = useState<BotInstance[]>(group.instances);
  const [innerModal, setInnerModal] = useState<InnerModal>(null);

  const push = (updated: BotInstance[]) => {
    setInstances(updated);
    onUpdate({ ...group, instances: updated });
  };

  const toggleStatus = (id: string) =>
    push(instances.map(i => i.instanceId === id ? { ...i, status: i.status === "Active" ? "Paused" : "Active" } : i));

  const handleDuplicate = (id: string, amount: number) => {
    const src = instances.find(i => i.instanceId === id);
    if (!src) return;
    push([...instances, {
      ...src,
      instanceId: `${id}-dup-${Date.now()}`,
      instanceNumber: Math.max(...instances.map(i => i.instanceNumber)) + 1,
      investedAmount: amount,
      currentValue: amount,
      profit: 0,
      profitPercent: 0,
      status: "Active",
      entryDate: new Date().toISOString().split("T")[0],
      lastActivity: "Just now",
      chartData: [{ t: "Now", v: amount }],
    }]);
    setInnerModal(null);
  };

  const handleAddFunds = (id: string, amount: number) => {
    push(instances.map(i => i.instanceId === id ? { ...i, investedAmount: i.investedAmount + amount, currentValue: i.currentValue + amount } : i));
    setInnerModal(null);
  };

  const handleWithdraw = (id: string) => {
    push(instances.filter(i => i.instanceId !== id));
    setInnerModal(null);
  };

  const handleDelete = (id: string) => {
    push(instances.filter(i => i.instanceId !== id));
  };

  const totalInvested = instances.reduce((s, i) => s + i.investedAmount, 0);
  const totalProfit = instances.reduce((s, i) => s + i.profit, 0);
  const activeCount = instances.filter(i => i.status === "Active").length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 16 }}
        transition={{ type: "spring", stiffness: 380, damping: 30 }}
        className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto z-10"
      >
        <Card className="p-6 flex flex-col gap-5">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                <Bot size={18} className="text-primary" />
              </div>
              <div>
                <h2 className="font-bold text-white">{group.name}</h2>
                <p className="text-xs text-muted-foreground">{group.pair} · {group.strategyType}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-full text-muted-foreground hover:text-white hover:bg-white/5 transition-colors shrink-0">
              <X size={18} />
            </button>
          </div>

          {/* Summary row */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Instances", value: `${activeCount}/${instances.length} active` },
              { label: "Total invested", value: formatCurrency(totalInvested) },
              { label: "Total P&L", value: `${totalProfit >= 0 ? "+" : ""}${formatCurrency(totalProfit)}`, color: totalProfit >= 0 ? "text-green-400" : "text-red-400" },
            ].map(s => (
              <div key={s.label} className="bg-white/[0.02] border border-white/5 rounded-xl p-3">
                <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wider mb-0.5">{s.label}</p>
                <p className={cn("text-sm font-bold", s.color ?? "text-white")}>{s.value}</p>
              </div>
            ))}
          </div>

          {/* Instances */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Instances</p>
              <button
                onClick={() => {
                  const src = instances[0];
                  if (src) setInnerModal({ type: "duplicate", instance: src });
                }}
                className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors"
              >
                <Plus size={11} /> Add instance
              </button>
            </div>

            {instances.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-8 text-center">
                <Layers size={24} className="text-muted-foreground/30" />
                <p className="text-sm text-muted-foreground">No active instances for this strategy</p>
                <Button size="sm" variant="outline" onClick={() => setInnerModal({ type: "duplicate", instance: { instanceId: "new", instanceNumber: 1, investedAmount: 1000, currentValue: 1000, profit: 0, profitPercent: 0, winRate: 0, status: "Active", entryDate: new Date().toISOString().split("T")[0], lastActivity: "Now", chartData: [] } })}>
                  <Plus size={13} className="mr-1.5" /> Create your first instance
                </Button>
              </div>
            ) : (
              <AnimatePresence>
                {instances.map((inst, idx) => (
                  <motion.div
                    key={inst.instanceId}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ delay: idx * 0.04 }}
                  >
                    <InstanceRow
                      instance={inst}
                      onToggle={() => toggleStatus(inst.instanceId)}
                      onAction={type => {
                        if (type === "delete") { handleDelete(inst.instanceId); return; }
                        setInnerModal({ type, instance: inst });
                      }}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>
        </Card>
      </motion.div>

      {/* Inner modals */}
      <AnimatePresence>
        {innerModal?.type === "duplicate" && (
          <DuplicateModal instance={innerModal.instance} botName={group.name} onConfirm={amount => handleDuplicate(innerModal.instance.instanceId, amount)} onClose={() => setInnerModal(null)} />
        )}
        {innerModal?.type === "addFunds" && (
          <AddFundsModal instance={innerModal.instance} botName={group.name} onConfirm={amount => handleAddFunds(innerModal.instance.instanceId, amount)} onClose={() => setInnerModal(null)} />
        )}
        {innerModal?.type === "withdraw" && (
          <WithdrawModal instance={innerModal.instance} botName={group.name} onConfirm={() => handleWithdraw(innerModal.instance.instanceId)} onClose={() => setInnerModal(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Bot Card (main page — matches marketplace) ────────────────────────────────

function BotCard({
  group,
  onViewDetails,
  onAddInstance,
}: {
  group: BotStrategyGroup;
  onViewDetails: () => void;
  onAddInstance: () => void;
}) {
  const totalInvested = group.instances.reduce((s, i) => s + i.investedAmount, 0);
  const totalProfit = group.instances.reduce((s, i) => s + i.profit, 0);
  const activeCount = group.instances.filter(i => i.status === "Active").length;
  const isProfit = totalProfit >= 0;

  return (
    <Card className="p-5 flex flex-col h-full hover:border-white/12 transition-all">
      {/* Bot header — same as marketplace */}
      <div className="flex items-start gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
          <Bot size={18} className="text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-white">{group.name}</h3>
          <p className="text-xs text-muted-foreground">{group.pair} · {group.strategyType}</p>
        </div>
        <span className={cn("text-xs font-semibold px-2.5 py-1 rounded-full border shrink-0", RISK_COLOR[group.riskLevel], RISK_BG[group.riskLevel])}>
          {group.riskLevel} Risk
        </span>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="bg-white/[0.03] border border-white/5 rounded-lg p-2.5">
          <div className="flex items-center gap-1 mb-1">
            <Layers size={11} className="text-blue-400" />
            <span className="text-[10px] text-muted-foreground">Instances</span>
          </div>
          <p className="text-sm font-semibold text-white">
            {group.instances.length}
            <span className="text-xs text-muted-foreground font-normal ml-1">({activeCount} active)</span>
          </p>
        </div>
        <div className="bg-white/[0.03] border border-white/5 rounded-lg p-2.5">
          <div className="flex items-center gap-1 mb-1">
            <DollarSign size={11} className="text-yellow-400" />
            <span className="text-[10px] text-muted-foreground">Total invested</span>
          </div>
          <p className="text-sm font-semibold text-white">{formatCurrency(totalInvested)}</p>
        </div>
        <div className="bg-white/[0.03] border border-white/5 rounded-lg p-2.5">
          <div className="flex items-center gap-1 mb-1">
            {isProfit ? <TrendingUp size={11} className="text-green-400" /> : <TrendingDown size={11} className="text-red-400" />}
            <span className="text-[10px] text-muted-foreground">Total P&L</span>
          </div>
          <p className={cn("text-sm font-semibold", isProfit ? "text-green-400" : "text-red-400")}>
            {isProfit ? "+" : ""}{formatCurrency(totalProfit)}
          </p>
        </div>
        <div className="bg-white/[0.03] border border-white/5 rounded-lg p-2.5">
          <div className="flex items-center gap-1 mb-1">
            <Activity size={11} className="text-primary" />
            <span className="text-[10px] text-muted-foreground">Status</span>
          </div>
          <p className="text-sm font-semibold">
            {activeCount > 0 ? (
              <span className="text-green-400 flex items-center gap-1">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-60" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-400" />
                </span>
                Running
              </span>
            ) : (
              <span className="text-muted-foreground">Paused</span>
            )}
          </p>
        </div>
      </div>

      {/* CTAs — same layout as marketplace */}
      <div className="mt-auto flex gap-2">
        <Button variant="outline" className="flex-1" size="sm" onClick={onViewDetails}>
          <Eye size={13} className="mr-1.5" /> View Details
        </Button>
        <Button className="flex-1" size="sm" onClick={onAddInstance}>
          <Plus size={13} className="mr-1.5" /> Add Instance
        </Button>
      </div>
    </Card>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function MyBots() {
  const [portfolio, setPortfolio] = useState<BotStrategyGroup[]>(MOCK_BOT_PORTFOLIO);
  const [detailGroup, setDetailGroup] = useState<BotStrategyGroup | null>(null);
  const [addInstanceGroup, setAddInstanceGroup] = useState<BotStrategyGroup | null>(null);

  const handleUpdate = (updated: BotStrategyGroup) => {
    const next = portfolio.map(g => g.id === updated.id ? updated : g);
    setPortfolio(next);
    if (detailGroup?.id === updated.id) setDetailGroup(updated);
  };

  const handleAddInstance = (groupId: string, amount: number) => {
    const group = portfolio.find(g => g.id === groupId);
    if (!group) return;
    const newInstance: BotInstance = {
      instanceId: `${groupId}-inst-${Date.now()}`,
      instanceNumber: Math.max(0, ...group.instances.map(i => i.instanceNumber)) + 1,
      investedAmount: amount,
      currentValue: amount,
      profit: 0,
      profitPercent: 0,
      winRate: 0,
      status: "Active",
      entryDate: new Date().toISOString().split("T")[0],
      lastActivity: "Just now",
      chartData: [{ t: "Now", v: amount }],
    };
    const updated = { ...group, instances: [...group.instances, newInstance] };
    handleUpdate(updated);
  };

  const allInstances = portfolio.flatMap(g => g.instances);
  const totalInvested = allInstances.reduce((s, i) => s + i.investedAmount, 0);
  const totalProfit = allInstances.reduce((s, i) => s + i.profit, 0);
  const activeCount = allInstances.filter(i => i.status === "Active").length;

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8 pb-12 max-w-6xl mx-auto">
      {/* Header */}
      <motion.div variants={itemVariants}>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight flex items-center gap-3">
              <Bot className="text-primary w-7 h-7" /> My Bots
            </h1>
            <p className="text-muted-foreground mt-1">Your active trading bots and capital allocation.</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground bg-white/[0.03] border border-white/8 rounded-lg px-3 py-2 w-fit">
            <CheckCircle2 size={12} className="text-green-400" />
            <span>{activeCount} instance{activeCount !== 1 ? "s" : ""} running · {portfolio.length} strateg{portfolio.length !== 1 ? "ies" : "y"}</span>
          </div>
        </div>
      </motion.div>

      {/* Summary stats */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Strategies owned", value: portfolio.length },
          { label: "Total instances", value: allInstances.length, color: "text-blue-400" },
          { label: "Active capital", value: formatCurrency(totalInvested), color: "text-white" },
          { label: "Total P&L", value: `${totalProfit >= 0 ? "+" : ""}${formatCurrency(totalProfit)}`, color: totalProfit >= 0 ? "text-green-400" : "text-red-400" },
        ].map(s => (
          <Card key={s.label} className="p-4">
            <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
            <p className={cn("text-2xl font-display font-bold", s.color || "text-white")}>{s.value}</p>
          </Card>
        ))}
      </motion.div>

      {/* Bot grid */}
      {portfolio.length === 0 ? (
        <motion.div variants={itemVariants} className="flex flex-col items-center gap-4 py-20 text-center">
          <div className="w-14 h-14 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
            <Bot size={24} className="text-muted-foreground/40" />
          </div>
          <div>
            <p className="text-white font-semibold">No bots yet</p>
            <p className="text-sm text-muted-foreground mt-1">Visit the marketplace to request access to your first bot.</p>
          </div>
          <Button variant="outline">Go to Marketplace</Button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {portfolio.map(group => (
            <motion.div key={group.id} variants={itemVariants}>
              <BotCard
                group={group}
                onViewDetails={() => setDetailGroup(group)}
                onAddInstance={() => setAddInstanceGroup(group)}
              />
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {detailGroup && (
          <DetailsModal
            group={detailGroup}
            onUpdate={handleUpdate}
            onClose={() => setDetailGroup(null)}
          />
        )}
        {addInstanceGroup && (
          <AddInstanceModal
            config={{
              botName: addInstanceGroup.name,
              pair: addInstanceGroup.pair,
              strategyType: addInstanceGroup.strategyType,
              riskLevel: addInstanceGroup.riskLevel,
            }}
            onConfirm={(amount) => handleAddInstance(addInstanceGroup.id, amount)}
            onClose={() => setAddInstanceGroup(null)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
