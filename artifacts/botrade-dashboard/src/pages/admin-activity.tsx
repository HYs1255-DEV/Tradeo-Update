import { useState } from "react";
import { useActivityLog } from "@/hooks/use-dashboard-data";
import { cn } from "@/lib/utils";
import { Search, CheckCircle, XCircle, Send, Package, Activity, Shield } from "lucide-react";
import { motion } from "framer-motion";

const RL = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[9px] font-mono tracking-[0.28em] text-white/25 uppercase select-none">{children}</p>
);
const rise = (d = 0) => ({
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] as any, delay: d } },
});

const actionIcon: Record<string, React.ReactNode> = {
  "Withdrawal Approved":    <CheckCircle size={12} className="text-emerald-400/60" />,
  "Withdrawal Rejected":    <XCircle size={12} className="text-red-400/60" />,
  "Bot Assigned Manually":  <Package size={12} className="text-white/40" />,
  "Bot Request Approved":   <CheckCircle size={12} className="text-emerald-400/60" />,
  "Bot Request Rejected":   <XCircle size={12} className="text-red-400/60" />,
  "Deletion Approved":      <XCircle size={12} className="text-red-400/60" />,
  "Deletion Rejected":      <CheckCircle size={12} className="text-emerald-400/60" />,
  "Notification Sent":      <Send size={12} className="text-blue-400/60" />,
  "User Suspended":         <XCircle size={12} className="text-orange-400/60" />,
};

const resultColor: Record<string, string> = {
  Success: "text-emerald-400/70", Rejected: "text-red-400/70", Delivered: "text-blue-400/70",
};

export default function AdminActivityLog() {
  const { data: logs, isLoading } = useActivityLog();
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("All");

  if (isLoading) return (
    <div className="animate-pulse space-y-4 pb-12">
      <div className="glass-card h-12" />
      <div className="grid grid-cols-4 gap-3">{[0,1,2,3].map(i => <div key={i} className="stat-card h-20" />)}</div>
      <div className="glass-card h-64" />
    </div>
  );

  const actionTypes = ["All", ...Array.from(new Set(logs?.map(l => l.actionType) || []))];
  const filtered = (logs || []).filter(l => {
    const matchSearch = l.targetUser.toLowerCase().includes(search.toLowerCase()) || l.actionType.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === "All" || l.actionType === filterType;
    return matchSearch && matchType;
  });

  return (
    <motion.div initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }} className="pb-16">
      {/* Header */}
      <motion.div variants={rise(0)} className="flex items-end justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Shield size={11} className="text-primary/70" />
            <RL>Admin Terminal</RL>
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight">Activity Log</h1>
        </div>
        <p className="text-[9px] font-mono text-white/20">{filtered.length} entries shown</p>
      </motion.div>

      {/* Stats */}
      <motion.div variants={rise(0.05)} className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Total Actions", value: logs?.length || 0, color: "text-white/80" },
          { label: "Approvals", value: logs?.filter(l => l.result === "Success").length || 0, color: "text-emerald-400" },
          { label: "Rejections", value: logs?.filter(l => l.result === "Rejected").length || 0, color: "text-red-400" },
          { label: "Shown", value: filtered.length, color: "text-white/40" },
        ].map(s => (
          <div key={s.label} className="stat-card p-5">
            <RL>{s.label}</RL>
            <p className={cn("text-2xl font-mono font-bold mt-2 tabular-nums", s.color)}>{s.value}</p>
          </div>
        ))}
      </motion.div>

      {/* Filters */}
      <motion.div variants={rise(0.08)} className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative max-w-xs">
          <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by user or action..."
            className="input-dark pl-8"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {actionTypes.slice(0, 7).map(t => (
            <button key={t} onClick={() => setFilterType(t)}
              className={cn("chip-filter whitespace-nowrap", filterType === t && "chip-active")}>
              {t === "All" ? t : t.split(" ").slice(-1)[0]}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Table */}
      <motion.div variants={rise(0.1)} className="glass-card overflow-hidden overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-white/[0.055]">
              {["Action", "Target User", "Date & Time", "Result", "Admin", "Details"].map(h => (
                <th key={h} className="px-5 py-3"><RL>{h}</RL></th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(l => (
              <tr key={l.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-white/[0.04] border border-white/[0.06] flex items-center justify-center shrink-0">
                      {actionIcon[l.actionType] || <Activity size={10} className="text-white/20" />}
                    </div>
                    <span className="text-sm text-white/70 whitespace-nowrap">{l.actionType}</span>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <p className="text-sm text-white/70">{l.targetUser}</p>
                  {l.targetUserId !== "all" && <p className="text-[10px] font-mono text-white/20">{l.targetUserId}</p>}
                </td>
                <td className="px-5 py-4 font-mono text-xs text-white/25 whitespace-nowrap">{l.date}</td>
                <td className="px-5 py-4">
                  <span className={cn("text-xs font-mono", resultColor[l.result] || "text-white/25")}>{l.result}</span>
                </td>
                <td className="px-5 py-4 font-mono text-xs text-white/25">{l.adminEmail}</td>
                <td className="px-5 py-4 text-[11px] text-white/25 italic max-w-[200px]">{l.details || "—"}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="px-5 py-12 text-center text-[11px] font-mono text-white/15">No activity found.</td></tr>
            )}
          </tbody>
        </table>
      </motion.div>
    </motion.div>
  );
}
