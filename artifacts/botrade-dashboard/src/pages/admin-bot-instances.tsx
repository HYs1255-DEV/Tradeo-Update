import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, Button, Badge } from "@/components/ui/core";
import { formatCurrency, cn } from "@/lib/utils";
import {
  Bot, User, X, ShieldAlert, DollarSign, TrendingUp, TrendingDown,
  Pause, Play, AlertTriangle, Save, Loader2, Clock, CheckCircle, XCircle,
  ChevronLeft, RefreshCw, Activity, Layers,
} from "lucide-react";
import { useAdminBotInstances, useUpdateAdminBotInstance, useAdminStats } from "@/hooks/use-dashboard-data";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

const cv = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const iv = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } } };

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; dot: string }> = {
  Active:  { label: "Active",  color: "text-green-400",       bg: "bg-green-500/10 border-green-500/20",   dot: "bg-green-400" },
  Paused:  { label: "Paused",  color: "text-yellow-400",      bg: "bg-yellow-500/10 border-yellow-500/20", dot: "bg-yellow-400" },
  Locked:  { label: "Locked",  color: "text-red-400",         bg: "bg-red-500/10 border-red-500/20",       dot: "bg-red-400" },
  Closed:  { label: "Closed",  color: "text-muted-foreground", bg: "bg-white/5 border-white/10",           dot: "bg-white/20" },
  default: { label: "Unknown", color: "text-muted-foreground", bg: "bg-white/5 border-white/10",           dot: "bg-white/20" },
};

// ─── Edit Instance Modal ─────────────────────────────────────────────────────
function EditInstanceModal({ inst, onClose }: { inst: any; onClose: () => void }) {
  const [status, setStatus] = useState(inst.status);
  const [adminNote, setAdminNote] = useState(inst.adminNote ?? "");
  const [capitalAdj, setCapitalAdj] = useState("");
  const [pnlAdj, setPnlAdj] = useState("");
  const { toast } = useToast();
  const update = useUpdateAdminBotInstance();

  const handleSave = () => {
    const payload: any = { id: inst.id };
    if (status !== inst.status) payload.status = status;
    if (adminNote !== (inst.adminNote ?? "")) payload.adminNote = adminNote;
    const parsedCap = parseFloat(capitalAdj);
    if (!isNaN(parsedCap) && parsedCap !== 0) payload.capitalAdjustment = parsedCap;
    const parsedPnl = parseFloat(pnlAdj);
    if (!isNaN(parsedPnl) && parsedPnl !== 0) payload.pnlAdjustment = parsedPnl;

    update.mutate(payload, {
      onSuccess: () => { toast({ title: "Instance updated" }); onClose(); },
      onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }}
        transition={{ type: "spring", stiffness: 360, damping: 28 }}
        className="relative w-full max-w-lg z-10"
      >
        <Card className="p-6 flex flex-col gap-5">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                <ShieldAlert size={18} className="text-primary" />
              </div>
              <div>
                <h2 className="font-bold text-white">Edit Instance</h2>
                <p className="text-xs text-muted-foreground">{inst.botName} #{inst.instanceNumber} · {inst.userName}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-full text-muted-foreground hover:text-white hover:bg-white/5"><X size={18} /></button>
          </div>

          {/* Current values */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Capital", value: formatCurrency(inst.capital) },
              { label: "Realized P&L", value: formatCurrency(inst.realizedPnl), color: inst.realizedPnl >= 0 ? "text-green-400" : "text-red-400" },
              { label: "Total Trades", value: inst.totalTrades > 0 ? String(inst.totalTrades) : "—" },
            ].map(f => (
              <div key={f.label} className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-3">
                <p className="text-[9px] text-muted-foreground/40 uppercase tracking-wider mb-0.5">{f.label}</p>
                <p className={cn("text-sm font-bold", f.color ?? "text-white")}>{f.value}</p>
              </div>
            ))}
          </div>

          {/* Status change */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-muted-foreground">Status</label>
            <div className="flex gap-2">
              {["Active", "Paused", "Locked", "Closed"].map(s => {
                const cfg = STATUS_CONFIG[s];
                return (
                  <button
                    key={s}
                    onClick={() => setStatus(s)}
                    className={cn(
                      "flex-1 py-2 rounded-xl border text-xs font-bold transition-all",
                      status === s ? `${cfg.bg} ${cfg.color}` : "border-white/[0.06] text-muted-foreground hover:border-white/12"
                    )}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Capital adjustment */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-muted-foreground">Capital Adjustment ($)</label>
              <div className="relative">
                <DollarSign size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/50" />
                <input
                  type="number" value={capitalAdj} onChange={e => setCapitalAdj(e.target.value)}
                  placeholder="e.g. +500 or -200"
                  className="w-full pl-7 pr-3 py-2.5 bg-white/[0.03] border border-white/[0.08] rounded-xl text-white text-sm focus:outline-none focus:border-primary/30 transition-all"
                />
              </div>
              <p className="text-[10px] text-muted-foreground/40">Delta applied to current capital</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-muted-foreground">P&L Adjustment ($)</label>
              <div className="relative">
                <TrendingUp size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/50" />
                <input
                  type="number" value={pnlAdj} onChange={e => setPnlAdj(e.target.value)}
                  placeholder="e.g. +100"
                  className="w-full pl-7 pr-3 py-2.5 bg-white/[0.03] border border-white/[0.08] rounded-xl text-white text-sm focus:outline-none focus:border-primary/30 transition-all"
                />
              </div>
              <p className="text-[10px] text-muted-foreground/40">Delta applied to realized P&L</p>
            </div>
          </div>

          {/* Admin note */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-muted-foreground">Admin Note (visible to user)</label>
            <textarea
              value={adminNote} onChange={e => setAdminNote(e.target.value)} rows={2}
              placeholder="Optional note shown to the user…"
              className="w-full px-3 py-2.5 bg-white/[0.03] border border-white/[0.08] rounded-xl text-white text-sm resize-none focus:outline-none focus:border-primary/30 transition-all"
            />
          </div>

          {/* Warning for destructive status */}
          {(status === "Locked" || status === "Closed") && status !== inst.status && (
            <div className="bg-red-500/[0.06] border border-red-500/20 rounded-xl p-3 flex gap-2">
              <AlertTriangle size={13} className="text-red-400 shrink-0 mt-0.5" />
              <p className="text-xs text-red-400/90 leading-relaxed">
                Setting status to <strong>{status}</strong> {status === "Closed" ? "permanently closes this instance. This cannot be undone." : "locks this instance from user control."}
              </p>
            </div>
          )}

          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button className="flex-1" onClick={handleSave} disabled={update.isPending}>
              {update.isPending ? <Loader2 size={13} className="mr-1.5 animate-spin" /> : <Save size={13} className="mr-1.5" />}
              Save Changes
            </Button>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}

// ─── Instance Row ─────────────────────────────────────────────────────────────
function InstanceRow({ inst, onEdit }: { inst: any; onEdit: () => void }) {
  const cfg = STATUS_CONFIG[inst.status] ?? STATUS_CONFIG["default"];
  const pnl = inst.realizedPnl ?? 0;
  const isProfit = pnl >= 0;

  return (
    <tr className="border-b border-white/[0.04] hover:bg-white/[0.015] transition-colors">
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center shrink-0">
            <User size={13} className="text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">{inst.userName}</p>
            <p className="text-[11px] text-muted-foreground/50">{inst.userEmail}</p>
          </div>
        </div>
      </td>
      <td className="px-5 py-3.5">
        <div>
          <p className="text-sm font-semibold text-white">{inst.botName}</p>
          <p className="text-[11px] text-muted-foreground/50 font-mono">#{inst.instanceNumber}</p>
        </div>
      </td>
      <td className="px-5 py-3.5">
        <span className={cn("inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full border", cfg.bg, cfg.color)}>
          <span className={cn("w-1.5 h-1.5 rounded-full", cfg.dot, inst.status === "Active" && "animate-pulse")} />
          {cfg.label}
        </span>
      </td>
      <td className="px-5 py-3.5 text-sm font-semibold text-white font-mono">{formatCurrency(inst.capital)}</td>
      <td className="px-5 py-3.5">
        <span className={cn("text-sm font-bold font-mono", isProfit ? "text-green-400" : "text-red-400")}>
          {isProfit ? "+" : ""}{formatCurrency(pnl)}
        </span>
      </td>
      <td className="px-5 py-3.5 text-xs text-muted-foreground/60">{inst.totalTrades > 0 ? inst.totalTrades : "—"}</td>
      <td className="px-5 py-3.5 text-xs text-muted-foreground/50">{inst.startedAt ? new Date(inst.startedAt).toLocaleDateString() : "—"}</td>
      <td className="px-5 py-3.5">
        <Button variant="outline" size="sm" onClick={onEdit} className="text-xs">Edit</Button>
      </td>
    </tr>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function AdminBotInstances() {
  const { data: instances, isLoading, refetch } = useAdminBotInstances();
  const { data: stats } = useAdminStats();
  const [editTarget, setEditTarget] = useState<any | null>(null);
  const [filterStatus, setFilterStatus] = useState("All");
  const [search, setSearch] = useState("");

  const filtered = (instances ?? []).filter(i => {
    const matchStatus = filterStatus === "All" || i.status === filterStatus;
    const matchSearch = !search || i.userName?.toLowerCase().includes(search.toLowerCase()) || i.botName?.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const statusCounts = (instances ?? []).reduce((acc: Record<string, number>, i: any) => {
    acc[i.status] = (acc[i.status] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <>
      <motion.div variants={cv} initial="hidden" animate="show" className="space-y-7 pb-12">
        {/* Back + Header */}
        <motion.div variants={iv} className="flex items-center gap-4">
          <Link href="/admin">
            <button className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-white transition-colors">
              <ChevronLeft size={14} /> Admin
            </button>
          </Link>
        </motion.div>
        <motion.div variants={iv} className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <p className="text-[10px] font-mono tracking-[0.2em] text-primary/50 uppercase mb-2">Admin Terminal</p>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">Bot Instances</h1>
            <p className="text-xs text-muted-foreground/50 mt-1">Manage all user bot instances platform-wide</p>
          </div>
          <button onClick={() => refetch()} className="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/[0.07] bg-white/[0.02] text-xs text-muted-foreground hover:text-white hover:border-white/12 transition-all">
            <RefreshCw size={12} /> Refresh
          </button>
        </motion.div>

        {/* Summary cards */}
        <motion.div variants={iv} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Total Instances", value: stats?.totalInstances ?? 0, icon: <Layers size={16} />, color: "text-blue-400", bg: "bg-blue-500/10" },
            { label: "Active", value: stats?.activeInstances ?? 0, icon: <Activity size={16} />, color: "text-green-400", bg: "bg-green-500/10" },
            { label: "Total Capital", value: formatCurrency(stats?.totalCapital ?? 0), icon: <DollarSign size={16} />, color: "text-white", bg: "bg-white/[0.04]" },
            { label: "Total P&L", value: `${(stats?.totalPnl ?? 0) >= 0 ? "+" : ""}${formatCurrency(stats?.totalPnl ?? 0)}`, icon: stats?.totalPnl ?? 0 >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />, color: (stats?.totalPnl ?? 0) >= 0 ? "text-green-400" : "text-red-400", bg: (stats?.totalPnl ?? 0) >= 0 ? "bg-green-500/10" : "bg-red-500/10" },
          ].map(s => (
            <Card key={s.label} className="p-4 flex items-center gap-3">
              <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center shrink-0", s.bg, s.color)}>{s.icon}</div>
              <div className="min-w-0">
                <p className="text-[10px] text-muted-foreground/50 uppercase tracking-wider mb-0.5">{s.label}</p>
                <p className={cn("text-base font-bold", s.color)}>{s.value}</p>
              </div>
            </Card>
          ))}
        </motion.div>

        {/* Filters */}
        <motion.div variants={iv} className="flex items-center gap-3 flex-wrap">
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search user or bot name…"
            className="flex-1 min-w-48 max-w-sm px-4 py-2.5 bg-white/[0.03] border border-white/[0.07] rounded-xl text-sm text-white placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary/30 transition-all"
          />
          <div className="flex gap-2">
            {["All", "Active", "Paused", "Locked", "Closed"].map(s => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={cn(
                  "text-xs font-semibold px-3 py-2 rounded-lg border transition-all",
                  filterStatus === s
                    ? "bg-primary/10 border-primary/20 text-primary"
                    : "border-white/[0.07] text-muted-foreground hover:border-white/12 hover:text-white"
                )}
              >
                {s}{s !== "All" && statusCounts[s] ? ` (${statusCounts[s]})` : ""}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Table */}
        <motion.div variants={iv}>
          <Card className="overflow-hidden">
            {isLoading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 size={24} className="animate-spin text-muted-foreground/40" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-16 text-center">
                <Bot size={28} className="text-muted-foreground/20" />
                <p className="text-sm text-muted-foreground/50">No instances match your filter.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="border-b border-white/[0.06]" style={{ background: "linear-gradient(90deg, rgba(255,255,255,0.02) 0%, transparent 100%)" }}>
                    <tr>
                      {["User", "Strategy", "Status", "Capital", "Realized P&L", "Trades", "Started", ""].map(h => (
                        <th key={h} className="px-5 py-4 text-[10px] font-semibold text-muted-foreground/40 uppercase tracking-widest">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((inst: any) => (
                      <InstanceRow key={inst.id} inst={inst} onEdit={() => setEditTarget(inst)} />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {editTarget && (
          <EditInstanceModal inst={editTarget} onClose={() => setEditTarget(null)} />
        )}
      </AnimatePresence>
    </>
  );
}
