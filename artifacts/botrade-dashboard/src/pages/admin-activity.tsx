import { useState } from "react";
import { motion } from "framer-motion";
import { useActivityLog } from "@/hooks/use-dashboard-data";
import { Card } from "@/components/ui/core";
import { cn } from "@/lib/utils";
import { Activity, Search, CheckCircle, XCircle, Send, Package } from "lucide-react";

const cv = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const iv = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } } };

const actionIcon: Record<string, JSX.Element> = {
  "Withdrawal Approved": <CheckCircle size={14} className="text-green-400" />,
  "Withdrawal Rejected": <XCircle size={14} className="text-red-400" />,
  "Bot Assigned Manually": <Package size={14} className="text-primary" />,
  "Bot Request Approved": <CheckCircle size={14} className="text-green-400" />,
  "Bot Request Rejected": <XCircle size={14} className="text-red-400" />,
  "Deletion Approved": <XCircle size={14} className="text-red-400" />,
  "Deletion Rejected": <CheckCircle size={14} className="text-green-400" />,
  "Notification Sent": <Send size={14} className="text-blue-400" />,
  "User Suspended": <XCircle size={14} className="text-orange-400" />,
};
const resultColor: Record<string, string> = { Success: "text-green-400", Rejected: "text-red-400", Delivered: "text-blue-400" };

export default function AdminActivityLog() {
  const { data: logs, isLoading } = useActivityLog();
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("All");

  if (isLoading) return <div className="flex items-center justify-center h-[60vh]"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  const actionTypes = ["All", ...Array.from(new Set(logs?.map(l => l.actionType) || []))];

  const filtered = (logs || []).filter(l => {
    const matchSearch = l.targetUser.toLowerCase().includes(search.toLowerCase()) || l.actionType.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === "All" || l.actionType === filterType;
    return matchSearch && matchType;
  });

  return (
    <motion.div variants={cv} initial="hidden" animate="show" className="space-y-8 pb-12 max-w-7xl mx-auto">
      <div>
        <p className="text-[10px] font-mono tracking-[0.2em] text-primary/50 uppercase mb-2">Admin Terminal</p>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">Activity Log</h1>
        <p className="text-sm text-muted-foreground/60 mt-1">Complete audit trail of all admin actions taken on the platform.</p>
      </div>

      <motion.div variants={iv} className="flex flex-col sm:flex-row gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by user or action..." className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {actionTypes.slice(0, 6).map(t => (
            <button key={t} onClick={() => setFilterType(t)} className={cn("px-3 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap", filterType === t ? "bg-primary text-white" : "bg-white/5 text-muted-foreground hover:text-white")}>{t}</button>
          ))}
        </div>
      </motion.div>

      <motion.div variants={iv}>
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-muted-foreground bg-white/[0.02] border-b border-white/5">
                <tr>
                  <th className="px-5 py-4 font-medium">Action</th>
                  <th className="px-5 py-4 font-medium">Target User</th>
                  <th className="px-5 py-4 font-medium">Date & Time</th>
                  <th className="px-5 py-4 font-medium">Result</th>
                  <th className="px-5 py-4 font-medium">Admin</th>
                  <th className="px-5 py-4 font-medium">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map(l => (
                  <tr key={l.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        {actionIcon[l.actionType] || <Activity size={14} className="text-muted-foreground" />}
                        <span className="font-medium text-white whitespace-nowrap">{l.actionType}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-white">{l.targetUser}</p>
                      {l.targetUserId !== "all" && <p className="text-xs text-muted-foreground">{l.targetUserId}</p>}
                    </td>
                    <td className="px-5 py-4 text-muted-foreground text-xs whitespace-nowrap">{l.date}</td>
                    <td className="px-5 py-4"><span className={cn("text-xs font-semibold", resultColor[l.result] || "text-muted-foreground")}>{l.result}</span></td>
                    <td className="px-5 py-4 text-muted-foreground text-xs">{l.adminEmail}</td>
                    <td className="px-5 py-4 text-muted-foreground text-xs max-w-[200px] italic">{l.details || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
