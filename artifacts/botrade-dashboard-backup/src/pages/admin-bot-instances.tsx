import { useState } from "react";
import { AnimatePresence, motion as m } from "framer-motion";
import { formatCurrency, cn } from "@/lib/utils";
import {
  Bot, User, X, DollarSign, TrendingUp, TrendingDown,
  AlertTriangle, Save, Loader2, Activity, Layers, RefreshCw,
} from "lucide-react";
import { useAdminBotInstances, useUpdateAdminBotInstance, useAdminStats } from "@/hooks/use-dashboard-data";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

const RL = ({ children }: { children: React.ReactNode }) => (
  <span className="text-[9px] font-mono tracking-[0.28em] text-white/20 uppercase select-none">{children}</span>
);
const Hr = () => <div className="w-full h-px bg-white/[0.055]" />;

const STATUS_CONFIG: Record<string, { color: string; dot: string }> = {
  Active:  { color: "text-green-400/70",       dot: "bg-green-400" },
  Paused:  { color: "text-yellow-400/70",      dot: "bg-yellow-400" },
  Locked:  { color: "text-red-400/70",         dot: "bg-red-400" },
  Closed:  { color: "text-white/25",           dot: "bg-white/20" },
  default: { color: "text-white/25",           dot: "bg-white/20" },
};

function EditModal({ inst, onClose }: { inst: any; onClose: () => void }) {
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
      <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/75" />
      <m.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
        className="relative w-full max-w-lg z-10 bg-[#07080D] border border-white/[0.08]"
      >
        {/* Modal header */}
        <div className="px-6 py-5 border-b border-white/[0.06] flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-white">Edit Instance</p>
            <p className="text-[10px] font-mono text-white/25 mt-0.5">{inst.botName} #{inst.instanceNumber} · {inst.userName}</p>
          </div>
          <button onClick={onClose} className="text-white/20 hover:text-white/60 transition-colors"><X size={16} /></button>
        </div>

        <div className="px-6 py-5 space-y-5">
          {/* Current values strip */}
          <div className="grid grid-cols-3 border border-white/[0.06]">
            {[
              { label: "Capital", value: formatCurrency(inst.capital), color: "text-white/70" },
              { label: "Realized P&L", value: formatCurrency(inst.realizedPnl), color: inst.realizedPnl >= 0 ? "text-green-400/70" : "text-red-400/70" },
              { label: "Total Trades", value: inst.totalTrades > 0 ? String(inst.totalTrades) : "—", color: "text-white/40" },
            ].map((f, i) => (
              <div key={f.label} className={`px-3 py-3 ${i > 0 ? "border-l border-white/[0.05]" : ""}`}>
                <RL>{f.label}</RL>
                <p className={`text-sm font-mono font-bold mt-1 ${f.color}`}>{f.value}</p>
              </div>
            ))}
          </div>

          {/* Status */}
          <div>
            <RL>Status</RL>
            <div className="flex gap-2 mt-2">
              {["Active", "Paused", "Locked", "Closed"].map(s => {
                const cfg = STATUS_CONFIG[s] || STATUS_CONFIG.default;
                return (
                  <button
                    key={s}
                    onClick={() => setStatus(s)}
                    className={cn(
                      "flex-1 py-2 border text-xs font-mono transition-all",
                      status === s
                        ? `border-white/20 ${cfg.color} bg-white/[0.03]`
                        : "border-white/[0.06] text-white/20 hover:border-white/15 hover:text-white/40"
                    )}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Adjustments */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <RL>Capital Adjustment ($)</RL>
              <div className="flex items-center mt-2">
                <DollarSign size={11} className="text-white/20 mr-1 shrink-0" />
                <input
                  type="number" value={capitalAdj} onChange={e => setCapitalAdj(e.target.value)}
                  placeholder="+500 or -200"
                  className="flex-1 bg-transparent border-b border-white/[0.08] py-1.5 text-sm text-white font-mono placeholder:text-white/15 focus:outline-none focus:border-white/25 transition-colors"
                />
              </div>
              <p className="text-[9px] font-mono text-white/15 mt-1">Delta applied to current capital</p>
            </div>
            <div>
              <RL>P&L Adjustment ($)</RL>
              <div className="flex items-center mt-2">
                <TrendingUp size={11} className="text-white/20 mr-1 shrink-0" />
                <input
                  type="number" value={pnlAdj} onChange={e => setPnlAdj(e.target.value)}
                  placeholder="+100"
                  className="flex-1 bg-transparent border-b border-white/[0.08] py-1.5 text-sm text-white font-mono placeholder:text-white/15 focus:outline-none focus:border-white/25 transition-colors"
                />
              </div>
              <p className="text-[9px] font-mono text-white/15 mt-1">Delta applied to realized P&L</p>
            </div>
          </div>

          {/* Admin note */}
          <div>
            <RL>Admin Note (visible to user)</RL>
            <textarea
              value={adminNote} onChange={e => setAdminNote(e.target.value)} rows={2}
              placeholder="Optional note shown to the user…"
              className="w-full mt-2 bg-transparent border-b border-white/[0.08] py-2 text-sm text-white placeholder:text-white/15 resize-none focus:outline-none focus:border-white/25 transition-colors"
            />
          </div>

          {/* Warning */}
          {(status === "Locked" || status === "Closed") && status !== inst.status && (
            <div className="flex items-start gap-2 border border-red-400/15 px-4 py-3">
              <AlertTriangle size={12} className="text-red-400/60 mt-0.5 shrink-0" />
              <p className="text-[10px] font-mono text-red-400/60 leading-relaxed">
                Setting status to <strong>{status}</strong> {status === "Closed" ? "permanently closes this instance. This cannot be undone." : "locks this instance from user control."}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button onClick={onClose} className="flex-1 py-2.5 border border-white/[0.06] text-xs font-mono text-white/20 hover:text-white/50 hover:border-white/15 transition-colors">Cancel</button>
            <button onClick={handleSave} disabled={update.isPending} className="flex-1 py-2.5 border border-white/[0.08] text-xs font-mono text-white/40 hover:text-white/70 hover:border-white/20 transition-colors disabled:opacity-40 flex items-center justify-center gap-2">
              {update.isPending ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
              Save Changes
            </button>
          </div>
        </div>
      </m.div>
    </div>
  );
}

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
      <div className="pb-16">
        {/* Header */}
        <div className="px-6 pt-8 pb-6 flex items-end justify-between">
          <div>
            <RL>Admin Terminal</RL>
            <h1 className="text-2xl font-bold text-white mt-2 tracking-tight">Bot Instances</h1>
            <p className="text-[11px] text-white/25 mt-1">Manage all user bot instances platform-wide.</p>
          </div>
          <button
            onClick={() => refetch()}
            className="flex items-center gap-1.5 px-3 py-2 border border-white/[0.06] text-[10px] font-mono text-white/20 hover:text-white/50 hover:border-white/15 transition-colors"
          >
            <RefreshCw size={11} /> Refresh
          </button>
        </div>
        <Hr />

        {/* Stats strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4">
          {[
            { label: "Total Instances", value: stats?.totalInstances ?? 0 },
            { label: "Active", value: stats?.activeInstances ?? 0 },
            { label: "Total Capital", value: formatCurrency(stats?.totalCapital ?? 0) },
            {
              label: "Total P&L",
              value: `${(stats?.totalPnl ?? 0) >= 0 ? "+" : ""}${formatCurrency(stats?.totalPnl ?? 0)}`,
              color: (stats?.totalPnl ?? 0) >= 0 ? "text-green-400" : "text-red-400"
            },
          ].map((s, i) => (
            <div key={s.label} className={`px-6 py-5 ${i > 0 ? "border-l border-white/[0.055]" : ""}`}>
              <RL>{s.label}</RL>
              <p className={`text-xl font-mono font-bold mt-2 ${s.color || "text-white"}`}>{s.value}</p>
            </div>
          ))}
        </div>
        <Hr />

        {/* Filters */}
        <div className="flex items-center gap-3 px-6 py-4 border-b border-white/[0.055] flex-wrap">
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search user or bot name…"
            className="flex-1 min-w-48 max-w-sm bg-transparent border-b border-white/[0.08] py-2 text-sm text-white placeholder:text-white/15 focus:outline-none focus:border-white/25 transition-colors"
          />
          <div className="flex gap-1">
            {["All", "Active", "Paused", "Locked", "Closed"].map(s => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={cn("px-3 py-1.5 text-[10px] font-mono tracking-widest uppercase border-b transition-colors",
                  filterStatus === s ? "text-white border-white/40" : "text-white/20 border-transparent hover:text-white/50"
                )}
              >
                {s}{s !== "All" && statusCounts[s] ? ` (${statusCounts[s]})` : ""}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 size={20} className="animate-spin text-white/20" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-16 text-center text-[11px] font-mono text-white/15">No instances match your filter.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-white/[0.055]">
                  {["User", "Strategy", "Status", "Capital", "Realized P&L", "Trades", "Started", ""].map(h => (
                    <th key={h} className="px-5 py-3"><RL>{h}</RL></th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((inst: any) => {
                  const cfg = STATUS_CONFIG[inst.status] ?? STATUS_CONFIG.default;
                  const pnl = inst.realizedPnl ?? 0;
                  return (
                    <tr key={inst.id} className="border-b border-white/[0.03] hover:bg-white/[0.015] transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 bg-white/[0.03] border border-white/[0.06] flex items-center justify-center shrink-0">
                            <User size={11} className="text-white/25" />
                          </div>
                          <div>
                            <p className="text-sm text-white/80">{inst.userName}</p>
                            <p className="text-[10px] font-mono text-white/25">{inst.userEmail}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm text-white/70">{inst.botName}</p>
                        <p className="text-[10px] font-mono text-white/25">#{inst.instanceNumber}</p>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div className={cn("w-1.5 h-1.5 rounded-full", cfg.dot, inst.status === "Active" ? "animate-pulse" : "")} />
                          <span className={cn("text-xs font-mono", cfg.color)}>{inst.status}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 font-mono text-sm text-white/70">{formatCurrency(inst.capital)}</td>
                      <td className="px-5 py-4">
                        <span className={cn("font-mono text-sm font-bold", pnl >= 0 ? "text-green-400/70" : "text-red-400/70")}>
                          {pnl >= 0 ? "+" : ""}{formatCurrency(pnl)}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-mono text-xs text-white/30">{inst.totalTrades > 0 ? inst.totalTrades : "—"}</td>
                      <td className="px-5 py-4 font-mono text-xs text-white/25">
                        {inst.startedAt ? new Date(inst.startedAt).toLocaleDateString() : "—"}
                      </td>
                      <td className="px-5 py-4">
                        <button
                          onClick={() => setEditTarget(inst)}
                          className="px-2 py-1 text-[10px] font-mono text-white/25 border border-white/[0.06] hover:text-white/60 hover:border-white/15 transition-colors"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AnimatePresence>
        {editTarget && <EditModal inst={editTarget} onClose={() => setEditTarget(null)} />}
      </AnimatePresence>
    </>
  );
}
