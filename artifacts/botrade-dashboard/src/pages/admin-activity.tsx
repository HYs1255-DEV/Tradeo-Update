import { useState } from "react";
import { useActivityLog } from "@/hooks/use-dashboard-data";
import { cn } from "@/lib/utils";
import { Search, CheckCircle, XCircle, Send, Package, Activity } from "lucide-react";

const RL = ({ children }: { children: React.ReactNode }) => (
  <span className="text-[9px] font-mono tracking-[0.28em] text-white/20 uppercase select-none">{children}</span>
);
const Hr = () => <div className="w-full h-px bg-white/[0.055]" />;

const actionIcon: Record<string, React.ReactNode> = {
  "Withdrawal Approved":    <CheckCircle size={12} className="text-green-400/60" />,
  "Withdrawal Rejected":    <XCircle size={12} className="text-red-400/60" />,
  "Bot Assigned Manually":  <Package size={12} className="text-white/40" />,
  "Bot Request Approved":   <CheckCircle size={12} className="text-green-400/60" />,
  "Bot Request Rejected":   <XCircle size={12} className="text-red-400/60" />,
  "Deletion Approved":      <XCircle size={12} className="text-red-400/60" />,
  "Deletion Rejected":      <CheckCircle size={12} className="text-green-400/60" />,
  "Notification Sent":      <Send size={12} className="text-blue-400/60" />,
  "User Suspended":         <XCircle size={12} className="text-orange-400/60" />,
};

const resultColor: Record<string, string> = {
  Success: "text-green-400/70", Rejected: "text-red-400/70", Delivered: "text-blue-400/70",
};

export default function AdminActivityLog() {
  const { data: logs, isLoading } = useActivityLog();
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("All");

  if (isLoading) return (
    <div className="flex items-center justify-center h-[60vh]">
      <div className="w-5 h-5 border-2 border-white/20 border-t-white/60 rounded-full animate-spin" />
    </div>
  );

  const actionTypes = ["All", ...Array.from(new Set(logs?.map(l => l.actionType) || []))];
  const filtered = (logs || []).filter(l => {
    const matchSearch = l.targetUser.toLowerCase().includes(search.toLowerCase()) || l.actionType.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === "All" || l.actionType === filterType;
    return matchSearch && matchType;
  });

  return (
    <div className="pb-16">
      {/* Header */}
      <div className="px-6 pt-8 pb-6">
        <RL>Admin Terminal</RL>
        <h1 className="text-2xl font-bold text-white mt-2 tracking-tight">Activity Log</h1>
        <p className="text-[11px] text-white/25 mt-1">Complete audit trail of all admin actions taken on the platform.</p>
      </div>
      <Hr />

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4">
        {[
          { label: "Total Actions", value: logs?.length || 0 },
          { label: "Approvals", value: logs?.filter(l => l.result === "Success").length || 0 },
          { label: "Rejections", value: logs?.filter(l => l.result === "Rejected").length || 0 },
          { label: "Shown", value: filtered.length },
        ].map((s, i) => (
          <div key={s.label} className={`px-6 py-5 ${i > 0 ? "border-l border-white/[0.055]" : ""}`}>
            <RL>{s.label}</RL>
            <p className="text-2xl font-mono font-bold text-white mt-2">{s.value}</p>
          </div>
        ))}
      </div>
      <Hr />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 px-6 py-4 border-b border-white/[0.055] flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={13} className="absolute left-0 top-1/2 -translate-y-1/2 text-white/20" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by user or action..."
            className="w-full pl-5 pr-4 py-2 bg-transparent border-b border-white/[0.08] text-sm text-white placeholder:text-white/15 focus:outline-none focus:border-white/25 transition-colors"
          />
        </div>
        <div className="flex gap-1 flex-wrap">
          {actionTypes.slice(0, 7).map(t => (
            <button key={t} onClick={() => setFilterType(t)}
              className={cn("px-3 py-1.5 text-[10px] font-mono tracking-widest uppercase border-b transition-colors whitespace-nowrap",
                filterType === t ? "text-white border-white/40" : "text-white/20 border-transparent hover:text-white/50"
              )}>
              {t === "All" ? t : t.split(" ").slice(-1)[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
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
              <tr key={l.id} className="border-b border-white/[0.03] hover:bg-white/[0.015] transition-colors">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    {actionIcon[l.actionType] || <Activity size={12} className="text-white/20" />}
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
      </div>
    </div>
  );
}
