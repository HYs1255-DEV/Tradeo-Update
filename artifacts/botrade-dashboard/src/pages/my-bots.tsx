import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, Button, Badge } from "@/components/ui/core";
import { formatCurrency, cn } from "@/lib/utils";
import {
  ChevronDown,
  Play,
  Pause,
  Plus,
  Copy,
  Settings,
  Trash2,
  X,
  DollarSign,
  Activity,
  Zap,
  Clock,
  Target,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  BarChart3,
} from "lucide-react";
import { LineChart, Line, ResponsiveContainer, Tooltip } from "recharts";
import {
  MOCK_BOT_PORTFOLIO,
  type BotStrategyGroup,
  type BotInstance,
} from "@/lib/fake-data";

// ─── Animated Counter ──────────────────────────────────────────────────────────

function useCountUp(target: number, duration = 900) {
  const [value, setValue] = useState(0);
  const frame = useRef<number>(0);
  useEffect(() => {
    const start = performance.now();
    const animate = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      setValue(target * ease);
      if (t < 1) frame.current = requestAnimationFrame(animate);
    };
    frame.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame.current);
  }, [target, duration]);
  return value;
}

// ─── Mini Sparkline ────────────────────────────────────────────────────────────

function Sparkline({ data, positive }: { data: { t: string; v: number }[]; positive: boolean }) {
  const color = positive ? "#10b981" : "#ef4444";
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
        <Tooltip
          contentStyle={{
            background: "hsl(var(--card))",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 8,
            fontSize: 11,
            color: "#fff",
            padding: "4px 8px",
          }}
          itemStyle={{ color }}
          formatter={(v: number) => [`$${v.toLocaleString()}`, ""]}
          labelFormatter={() => ""}
        />
        <Line
          type="monotone"
          dataKey="v"
          stroke={color}
          strokeWidth={1.5}
          dot={false}
          activeDot={{ r: 3, fill: color }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

// ─── Status Dot ────────────────────────────────────────────────────────────────

function StatusDot({ status }: { status: "Active" | "Paused" }) {
  return (
    <span className="relative flex h-2 w-2">
      {status === "Active" && (
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
      )}
      <span
        className={cn(
          "relative inline-flex rounded-full h-2 w-2",
          status === "Active" ? "bg-emerald-400" : "bg-white/20"
        )}
      />
    </span>
  );
}

// ─── Risk Badge ────────────────────────────────────────────────────────────────

function RiskBadge({ level }: { level: "Low" | "Medium" | "High" }) {
  return (
    <span
      className={cn(
        "text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full border",
        level === "Low" && "text-emerald-400 border-emerald-400/20 bg-emerald-400/10",
        level === "Medium" && "text-amber-400 border-amber-400/20 bg-amber-400/10",
        level === "High" && "text-red-400 border-red-400/20 bg-red-400/10"
      )}
    >
      {level}
    </span>
  );
}

function StrategyTag({ type }: { type: BotStrategyGroup["strategyType"] }) {
  const colors: Record<string, string> = {
    Scalping: "text-primary border-primary/20 bg-primary/10",
    "AI/ML": "text-violet-400 border-violet-400/20 bg-violet-400/10",
    Grid: "text-sky-400 border-sky-400/20 bg-sky-400/10",
    Trend: "text-cyan-400 border-cyan-400/20 bg-cyan-400/10",
    Aggressive: "text-red-400 border-red-400/20 bg-red-400/10",
    Swing: "text-indigo-400 border-indigo-400/20 bg-indigo-400/10",
  };
  return (
    <span
      className={cn(
        "text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full border",
        colors[type] ?? "text-muted-foreground border-white/10 bg-white/5"
      )}
    >
      {type}
    </span>
  );
}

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
        className="relative w-full max-w-sm z-10"
      >
        <Card className="p-6 flex flex-col gap-5">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                <Copy size={14} className="text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Duplicate instance</p>
                <p className="text-sm font-bold text-white">{botName}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-muted-foreground hover:text-white hover:bg-white/5 transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Original capital</span>
            <span className="font-bold text-white">{formatCurrency(instance.investedAmount)}</span>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
              New capital amount
            </label>
            <div className="relative">
              <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min={100}
                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl pl-8 pr-4 py-3 text-white text-sm focus:outline-none focus:border-primary/40 focus:bg-white/[0.05] transition-all placeholder:text-muted-foreground"
                placeholder="e.g. 2500"
              />
            </div>
            {amount && !valid && (
              <p className="text-xs text-red-400">Minimum capital is $100</p>
            )}
          </div>

          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button
              className="flex-1"
              size="sm"
              disabled={!valid}
              onClick={() => valid && onConfirm(parsed)}
            >
              <Copy size={13} className="mr-1.5" />
              Create Instance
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
        className="relative w-full max-w-sm z-10"
      >
        <Card className="p-6 flex flex-col gap-5">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                <Plus size={14} className="text-emerald-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Add funds</p>
                <p className="text-sm font-bold text-white">
                  {botName} #{instance.instanceNumber}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-muted-foreground hover:text-white hover:bg-white/5 transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Current capital</span>
            <span className="font-bold text-white">{formatCurrency(instance.investedAmount)}</span>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
              Amount to add
            </label>
            <div className="relative">
              <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min={50}
                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl pl-8 pr-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-400/40 focus:bg-white/[0.05] transition-all placeholder:text-muted-foreground"
                placeholder="e.g. 500"
              />
            </div>
            {amount && !valid && (
              <p className="text-xs text-red-400">Minimum deposit is $50</p>
            )}
            {valid && (
              <p className="text-xs text-emerald-400">
                New total: {formatCurrency(instance.investedAmount + parsed)}
              </p>
            )}
          </div>

          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="success"
              className="flex-1"
              size="sm"
              disabled={!valid}
              onClick={() => valid && onConfirm(parsed)}
            >
              <Plus size={13} className="mr-1.5" />
              Add Funds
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
        className="relative w-full max-w-sm z-10"
      >
        <Card className="p-6 flex flex-col gap-5">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                <TrendingDown size={14} className="text-amber-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Withdraw</p>
                <p className="text-sm font-bold text-white">
                  {botName} #{instance.instanceNumber}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-muted-foreground hover:text-white hover:bg-white/5 transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3">
              <p className="text-xs text-muted-foreground mb-0.5">Capital</p>
              <p className="text-sm font-bold text-white">{formatCurrency(instance.investedAmount)}</p>
            </div>
            <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3">
              <p className="text-xs text-muted-foreground mb-0.5">Current value</p>
              <p className={cn("text-sm font-bold", instance.profit >= 0 ? "text-emerald-400" : "text-red-400")}>
                {formatCurrency(instance.currentValue)}
              </p>
            </div>
          </div>

          <div className="bg-amber-500/[0.06] border border-amber-500/20 rounded-xl p-3 flex gap-2 items-start">
            <AlertTriangle size={14} className="text-amber-400 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-400/90 leading-relaxed">
              Withdrawing will close this instance and stop all active trading. This action cannot be undone.
            </p>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="danger" className="flex-1" size="sm" onClick={onConfirm}>
              Confirm Withdraw
            </Button>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}

// ─── Delete Confirm Modal ──────────────────────────────────────────────────────

function DeleteModal({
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
        className="relative w-full max-w-sm z-10"
      >
        <Card className="p-6 flex flex-col gap-5">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                <Trash2 size={14} className="text-red-400" />
              </div>
              <p className="text-sm font-bold text-white">Delete Instance #{instance.instanceNumber}</p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-muted-foreground hover:text-white hover:bg-white/5 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete{" "}
            <span className="text-white font-medium">{botName} #{instance.instanceNumber}</span>?
            All data for this instance will be permanently removed.
          </p>
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="danger" className="flex-1" size="sm" onClick={onConfirm}>
              Delete
            </Button>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}

// ─── Instance Card ─────────────────────────────────────────────────────────────

type ModalState =
  | { type: "duplicate"; instance: BotInstance; groupId: string }
  | { type: "addFunds"; instance: BotInstance; groupId: string }
  | { type: "withdraw"; instance: BotInstance; groupId: string }
  | { type: "delete"; instance: BotInstance; groupId: string }
  | null;

function InstanceCard({
  instance,
  botName,
  index,
  onToggleStatus,
  onOpenModal,
}: {
  instance: BotInstance;
  botName: string;
  index: number;
  onToggleStatus: () => void;
  onOpenModal: (type: "duplicate" | "addFunds" | "withdraw" | "delete") => void;
}) {
  const isActive = instance.status === "Active";
  const isProfit = instance.profit >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8, scale: 0.97 }}
      transition={{ delay: index * 0.05, type: "spring", stiffness: 350, damping: 28 }}
      whileHover={{ y: -2 }}
      className={cn(
        "group relative rounded-2xl border p-4 transition-all duration-300",
        "bg-white/[0.02] hover:bg-white/[0.04]",
        isActive
          ? "border-white/[0.07] hover:border-emerald-500/20 hover:shadow-[0_0_24px_rgba(16,185,129,0.06)]"
          : "border-white/[0.04] opacity-80 hover:opacity-100"
      )}
    >
      {/* Active glow strip */}
      {isActive && (
        <div className="absolute top-0 left-0 right-0 h-[1px] rounded-t-2xl bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />
      )}

      <div className="flex items-start gap-4">
        {/* Instance number + status */}
        <div className="flex flex-col items-center gap-1.5 pt-0.5">
          <div
            className={cn(
              "w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold border transition-colors",
              isActive
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                : "bg-white/[0.04] border-white/[0.06] text-muted-foreground"
            )}
          >
            #{instance.instanceNumber}
          </div>
          <StatusDot status={instance.status} />
        </div>

        {/* Main data */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-3 gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={cn(
                "text-xs font-semibold px-2 py-0.5 rounded-full border",
                isActive
                  ? "text-emerald-400 border-emerald-400/20 bg-emerald-400/[0.08]"
                  : "text-muted-foreground border-white/10 bg-white/[0.04]"
              )}>
                {instance.status}
              </span>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock size={10} />
                {instance.lastActivity}
              </span>
            </div>
            {/* Action group */}
            <div className="flex items-center gap-1">
              <button
                onClick={onToggleStatus}
                title={isActive ? "Pause" : "Start"}
                className={cn(
                  "p-1.5 rounded-lg border transition-all duration-200",
                  isActive
                    ? "text-amber-400 border-amber-400/20 bg-amber-400/[0.06] hover:bg-amber-400/[0.12]"
                    : "text-emerald-400 border-emerald-400/20 bg-emerald-400/[0.06] hover:bg-emerald-400/[0.12]"
                )}
              >
                {isActive ? <Pause size={12} /> : <Play size={12} />}
              </button>
              <button
                onClick={() => onOpenModal("addFunds")}
                title="Add Funds"
                className="p-1.5 rounded-lg border text-sky-400 border-sky-400/20 bg-sky-400/[0.06] hover:bg-sky-400/[0.12] transition-all duration-200"
              >
                <Plus size={12} />
              </button>
              <button
                onClick={() => onOpenModal("withdraw")}
                title="Withdraw"
                className="p-1.5 rounded-lg border text-muted-foreground border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.07] hover:text-white transition-all duration-200"
              >
                <TrendingDown size={12} />
              </button>
              <button
                onClick={() => onOpenModal("duplicate")}
                title="Duplicate"
                className="p-1.5 rounded-lg border text-primary border-primary/20 bg-primary/[0.06] hover:bg-primary/[0.12] transition-all duration-200"
              >
                <Copy size={12} />
              </button>
              <button
                onClick={() => onOpenModal("delete")}
                title="Delete"
                className="p-1.5 rounded-lg border text-red-400/60 border-red-400/10 bg-red-400/[0.03] hover:bg-red-400/[0.08] hover:text-red-400 transition-all duration-200"
              >
                <Trash2 size={12} />
              </button>
            </div>
          </div>

          {/* Metrics row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <p className="text-[10px] text-muted-foreground/70 uppercase tracking-wider mb-0.5 font-medium">Capital</p>
              <p className="text-sm font-bold text-white">{formatCurrency(instance.investedAmount)}</p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground/70 uppercase tracking-wider mb-0.5 font-medium">Value</p>
              <p className="text-sm font-bold text-white">{formatCurrency(instance.currentValue)}</p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground/70 uppercase tracking-wider mb-0.5 font-medium">P&amp;L</p>
              <p className={cn("text-sm font-bold flex items-center gap-0.5", isProfit ? "text-emerald-400" : "text-red-400")}>
                {isProfit ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                {isProfit ? "+" : ""}{instance.profitPercent.toFixed(2)}%
              </p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground/70 uppercase tracking-wider mb-0.5 font-medium">Win Rate</p>
              <p className="text-sm font-bold text-white">
                {instance.winRate > 0 ? `${instance.winRate}%` : "—"}
              </p>
            </div>
          </div>

          {/* Chart + entry date */}
          <div className="mt-3 flex items-center gap-3">
            <div className="flex-1 h-10">
              <Sparkline data={instance.chartData} positive={isProfit} />
            </div>
            <div className="text-right">
              <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wider">Entry date</p>
              <p className="text-xs text-muted-foreground font-medium">
                {new Date(instance.entryDate).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Bot Group Card ────────────────────────────────────────────────────────────

function BotGroupCard({
  group,
  defaultOpen,
  onPortfolioUpdate,
}: {
  group: BotStrategyGroup;
  defaultOpen: boolean;
  onPortfolioUpdate: (updatedGroup: BotStrategyGroup) => void;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [modal, setModal] = useState<ModalState>(null);
  const [instances, setInstances] = useState<BotInstance[]>(group.instances);

  const totalInvested = instances.reduce((s, i) => s + i.investedAmount, 0);
  const totalProfit = instances.reduce((s, i) => s + i.profit, 0);
  const profitPercent = totalInvested > 0 ? (totalProfit / totalInvested) * 100 : 0;
  const activeCount = instances.filter((i) => i.status === "Active").length;
  const isGroupProfit = totalProfit >= 0;

  const updateInstances = (updated: BotInstance[]) => {
    setInstances(updated);
    onPortfolioUpdate({ ...group, instances: updated });
  };

  const toggleStatus = (instanceId: string) => {
    updateInstances(
      instances.map((i) =>
        i.instanceId === instanceId
          ? { ...i, status: i.status === "Active" ? "Paused" : "Active" }
          : i
      )
    );
  };

  const handleDuplicate = (instanceId: string, amount: number) => {
    const src = instances.find((i) => i.instanceId === instanceId);
    if (!src) return;
    const newInstance: BotInstance = {
      ...src,
      instanceId: `${instanceId}-dup-${Date.now()}`,
      instanceNumber: Math.max(...instances.map((i) => i.instanceNumber)) + 1,
      investedAmount: amount,
      currentValue: amount,
      profit: 0,
      profitPercent: 0,
      status: "Active",
      entryDate: new Date().toISOString().split("T")[0],
      lastActivity: "Just now",
      chartData: [{ t: "Now", v: amount }],
    };
    updateInstances([...instances, newInstance]);
    setModal(null);
  };

  const handleAddFunds = (instanceId: string, amount: number) => {
    updateInstances(
      instances.map((i) =>
        i.instanceId === instanceId
          ? {
              ...i,
              investedAmount: i.investedAmount + amount,
              currentValue: i.currentValue + amount,
            }
          : i
      )
    );
    setModal(null);
  };

  const handleWithdraw = (instanceId: string) => {
    updateInstances(instances.filter((i) => i.instanceId !== instanceId));
    setModal(null);
  };

  const handleDelete = (instanceId: string) => {
    updateInstances(instances.filter((i) => i.instanceId !== instanceId));
    setModal(null);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 26 }}
        className={cn(
          "relative rounded-2xl border transition-all duration-300",
          activeCount > 0
            ? "border-white/[0.07] bg-white/[0.015]"
            : "border-white/[0.04] bg-white/[0.01]"
        )}
      >
        {/* Top glow for active groups */}
        {activeCount > 0 && (
          <div className="absolute top-0 left-0 right-0 h-[1px] rounded-t-2xl bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
        )}

        {/* Group header */}
        <button
          onClick={() => setOpen((v) => !v)}
          className="w-full text-left p-5 flex items-center justify-between gap-4 rounded-2xl transition-colors hover:bg-white/[0.02]"
        >
          <div className="flex items-center gap-4 flex-1 min-w-0">
            {/* Icon */}
            <div
              className={cn(
                "w-10 h-10 rounded-xl border flex items-center justify-center shrink-0",
                activeCount > 0
                  ? "bg-primary/10 border-primary/20"
                  : "bg-white/[0.04] border-white/[0.06]"
              )}
            >
              <Zap size={16} className={activeCount > 0 ? "text-primary" : "text-muted-foreground"} />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <h3 className="text-base font-bold text-white">{group.name}</h3>
                <span className="text-xs text-muted-foreground font-mono">{group.pair}</span>
                <StrategyTag type={group.strategyType} />
                <RiskBadge level={group.riskLevel} />
              </div>
              <p className="text-xs text-muted-foreground line-clamp-1">{group.description}</p>
            </div>
          </div>

          {/* Aggregate stats */}
          <div className="hidden sm:flex items-center gap-6 shrink-0">
            <div className="text-right">
              <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wider mb-0.5">Total capital</p>
              <p className="text-sm font-bold text-white">{formatCurrency(totalInvested)}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wider mb-0.5">Total P&L</p>
              <p className={cn("text-sm font-bold", isGroupProfit ? "text-emerald-400" : "text-red-400")}>
                {isGroupProfit ? "+" : ""}{profitPercent.toFixed(1)}%
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wider mb-0.5">Instances</p>
              <p className="text-sm font-bold text-white">
                {activeCount}/{instances.length}
                <span className="text-muted-foreground font-normal text-xs ml-1">active</span>
              </p>
            </div>
          </div>

          <motion.div
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="text-muted-foreground shrink-0"
          >
            <ChevronDown size={18} />
          </motion.div>
        </button>

        {/* Mobile stats (shown always) */}
        <div className="sm:hidden px-5 pb-3 flex items-center gap-4 text-sm border-t border-white/[0.04] pt-3">
          <span className="text-white font-bold">{formatCurrency(totalInvested)}</span>
          <span className={cn("font-bold", isGroupProfit ? "text-emerald-400" : "text-red-400")}>
            {isGroupProfit ? "+" : ""}{profitPercent.toFixed(1)}%
          </span>
          <span className="text-muted-foreground">{activeCount}/{instances.length} active</span>
        </div>

        {/* Expandable instances */}
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 350, damping: 35 }}
              className="overflow-hidden"
            >
              <div className="px-5 pb-5 flex flex-col gap-3 border-t border-white/[0.04] pt-4">
                {instances.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-center gap-3 py-8 text-center"
                  >
                    <div className="w-10 h-10 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
                      <BarChart3 size={18} className="text-muted-foreground/50" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">No active instances for this strategy</p>
                      <p className="text-xs text-muted-foreground/60 mt-0.5">Allocate capital to start trading</p>
                    </div>
                    <Button size="sm" variant="outline" className="mt-1">
                      <Plus size={13} className="mr-1.5" />
                      Create your first instance
                    </Button>
                  </motion.div>
                ) : (
                  <>
                    <AnimatePresence>
                      {instances.map((inst, idx) => (
                        <InstanceCard
                          key={inst.instanceId}
                          instance={inst}
                          botName={group.name}
                          index={idx}
                          onToggleStatus={() => toggleStatus(inst.instanceId)}
                          onOpenModal={(type) =>
                            setModal({ type, instance: inst, groupId: group.id })
                          }
                        />
                      ))}
                    </AnimatePresence>

                    <motion.button
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: instances.length * 0.05 }}
                      onClick={() => {
                        const src = instances[0];
                        if (src) setModal({ type: "duplicate", instance: src, groupId: group.id });
                      }}
                      className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-dashed border-white/[0.08] text-xs text-muted-foreground hover:text-white hover:border-white/[0.15] hover:bg-white/[0.02] transition-all duration-200"
                    >
                      <Plus size={12} />
                      Add new instance
                    </motion.button>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Modals */}
      <AnimatePresence>
        {modal?.type === "duplicate" && (
          <DuplicateModal
            instance={modal.instance}
            botName={group.name}
            onConfirm={(amount) => handleDuplicate(modal.instance.instanceId, amount)}
            onClose={() => setModal(null)}
          />
        )}
        {modal?.type === "addFunds" && (
          <AddFundsModal
            instance={modal.instance}
            botName={group.name}
            onConfirm={(amount) => handleAddFunds(modal.instance.instanceId, amount)}
            onClose={() => setModal(null)}
          />
        )}
        {modal?.type === "withdraw" && (
          <WithdrawModal
            instance={modal.instance}
            botName={group.name}
            onConfirm={() => handleWithdraw(modal.instance.instanceId)}
            onClose={() => setModal(null)}
          />
        )}
        {modal?.type === "delete" && (
          <DeleteModal
            instance={modal.instance}
            botName={group.name}
            onConfirm={() => handleDelete(modal.instance.instanceId)}
            onClose={() => setModal(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}

// ─── Portfolio Overview ────────────────────────────────────────────────────────

function PortfolioOverview({ groups }: { groups: BotStrategyGroup[] }) {
  const allInstances = groups.flatMap((g) => g.instances);
  const totalInvested = allInstances.reduce((s, i) => s + i.investedAmount, 0);
  const totalValue = allInstances.reduce((s, i) => s + i.currentValue, 0);
  const totalProfit = totalValue - totalInvested;
  const profitPercent = totalInvested > 0 ? (totalProfit / totalInvested) * 100 : 0;
  const activeInstances = allInstances.filter((i) => i.status === "Active").length;

  const highRiskInvested = groups
    .filter((g) => g.riskLevel === "High")
    .flatMap((g) => g.instances)
    .reduce((s, i) => s + i.investedAmount, 0);
  const medRiskInvested = groups
    .filter((g) => g.riskLevel === "Medium")
    .flatMap((g) => g.instances)
    .reduce((s, i) => s + i.investedAmount, 0);
  const riskScore = totalInvested > 0
    ? (highRiskInvested * 2 + medRiskInvested) / totalInvested
    : 0;
  const riskLabel = riskScore > 1 ? "High" : riskScore > 0.4 ? "Medium" : "Low";
  const riskColor =
    riskLabel === "High"
      ? "text-red-400"
      : riskLabel === "Medium"
      ? "text-amber-400"
      : "text-emerald-400";

  const animatedInvested = useCountUp(totalInvested);
  const animatedProfit = useCountUp(Math.abs(totalProfit));

  const stats = [
    {
      label: "Active Capital",
      value: `$${animatedInvested.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      sub: `${allInstances.length} instance${allInstances.length !== 1 ? "s" : ""} total`,
      icon: <DollarSign size={16} />,
      iconColor: "text-primary bg-primary/10 border-primary/20",
    },
    {
      label: "Total P&L",
      value: `${totalProfit >= 0 ? "+" : "-"}$${animatedProfit.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      sub: `${profitPercent >= 0 ? "+" : ""}${profitPercent.toFixed(2)}% all time`,
      icon: totalProfit >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />,
      iconColor: totalProfit >= 0
        ? "text-emerald-400 bg-emerald-400/10 border-emerald-400/20"
        : "text-red-400 bg-red-400/10 border-red-400/20",
      valueColor: totalProfit >= 0 ? "text-emerald-400" : "text-red-400",
    },
    {
      label: "Active Instances",
      value: String(activeInstances),
      sub: `${allInstances.length - activeInstances} paused`,
      icon: <Activity size={16} />,
      iconColor: "text-sky-400 bg-sky-400/10 border-sky-400/20",
    },
    {
      label: "Risk Exposure",
      value: riskLabel,
      sub: "Portfolio risk level",
      icon: <Target size={16} />,
      iconColor:
        riskLabel === "High"
          ? "text-red-400 bg-red-400/10 border-red-400/20"
          : riskLabel === "Medium"
          ? "text-amber-400 bg-amber-400/10 border-amber-400/20"
          : "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
      valueColor: riskColor,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06, type: "spring", stiffness: 300, damping: 26 }}
        >
          <Card className="p-4 flex flex-col gap-3 hover:border-white/10 transition-colors duration-300">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                {stat.label}
              </p>
              <div className={cn("w-7 h-7 rounded-lg border flex items-center justify-center", stat.iconColor)}>
                {stat.icon}
              </div>
            </div>
            <div>
              <p className={cn("text-xl font-display font-bold", stat.valueColor ?? "text-white")}>
                {stat.value}
              </p>
              <p className="text-xs text-muted-foreground/70 mt-0.5">{stat.sub}</p>
            </div>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function MyBots() {
  const [portfolio, setPortfolio] = useState<BotStrategyGroup[]>(MOCK_BOT_PORTFOLIO);

  const handlePortfolioUpdate = (updatedGroup: BotStrategyGroup) => {
    setPortfolio((prev) =>
      prev.map((g) => (g.id === updatedGroup.id ? updatedGroup : g))
    );
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
            My Portfolio
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Algorithmic strategies · Capital allocation · Active instances
          </p>
        </div>
        <Button size="sm">
          <Plus size={14} className="mr-1.5" />
          New Strategy
        </Button>
      </motion.div>

      {/* Portfolio overview */}
      <PortfolioOverview groups={portfolio} />

      {/* Strategy groups */}
      <div className="space-y-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex items-center justify-between"
        >
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            Active Strategies
          </h2>
          <span className="text-xs text-muted-foreground/60">
            {portfolio.length} strateg{portfolio.length !== 1 ? "ies" : "y"}
          </span>
        </motion.div>

        <div className="space-y-3">
          {portfolio.map((group, i) => (
            <BotGroupCard
              key={group.id}
              group={group}
              defaultOpen={i === 0}
              onPortfolioUpdate={handlePortfolioUpdate}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
