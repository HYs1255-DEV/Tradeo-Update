import { motion } from "framer-motion";
import { useBotAccessRequests } from "@/hooks/use-dashboard-data";
import { Card, Badge } from "@/components/ui/core";
import { cn } from "@/lib/utils";
import { ClipboardList, Bot } from "lucide-react";

const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } };
const itemVariants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } } };

const BOT_COLORS: Record<string, string> = {
  "Alpha Scalper": "text-orange-400",
  "Momentum Pro": "text-blue-400",
  "Grid Master": "text-green-400",
  "Night Owl": "text-purple-400",
  "Quantum Pulse": "text-cyan-400",
  "Apex Trend": "text-yellow-400",
};

export default function BotAccessHistory() {
  const { data: requests, isLoading } = useBotAccessRequests();

  if (isLoading) return <div className="flex items-center justify-center h-[60vh]"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  const stats = {
    total: requests?.length || 0,
    approved: requests?.filter(r => r.status === "Approved").length || 0,
    pending: requests?.filter(r => r.status === "Pending").length || 0,
    rejected: requests?.filter(r => r.status === "Rejected").length || 0,
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8 pb-12 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight flex items-center gap-3">
          <ClipboardList className="text-primary w-7 h-7" /> Bot Access History
        </h1>
        <p className="text-muted-foreground mt-1">All your bot access requests and their current status.</p>
      </div>

      <motion.div variants={itemVariants} className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Requests", value: stats.total },
          { label: "Approved", value: stats.approved, color: "text-green-400" },
          { label: "Pending", value: stats.pending, color: "text-yellow-400" },
          { label: "Rejected", value: stats.rejected, color: "text-red-400" },
        ].map(s => (
          <Card key={s.label} className="p-4">
            <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
            <p className={cn("text-2xl font-display font-bold", s.color || "text-white")}>{s.value}</p>
          </Card>
        ))}
      </motion.div>

      <motion.div variants={itemVariants}>
        <Card className="overflow-hidden">
          {(!requests || requests.length === 0) ? (
            <div className="p-12 text-center">
              <div className="w-14 h-14 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4"><Bot size={24} className="text-muted-foreground" /></div>
              <h3 className="text-lg font-bold text-white mb-1">No bot access requests yet</h3>
              <p className="text-muted-foreground text-sm">Your bot access request history will appear here.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase text-muted-foreground bg-white/[0.02] border-b border-white/5">
                  <tr>
                    <th className="px-5 py-4 font-medium">Bot</th>
                    <th className="px-5 py-4 font-medium">Request Date</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    <th className="px-5 py-4 font-medium">Assigned Date</th>
                    <th className="px-5 py-4 font-medium">Admin Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {requests.map((r) => (
                    <tr key={r.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center"><Bot size={14} className={BOT_COLORS[r.botName] || "text-primary"} /></div>
                          <span className={cn("font-semibold", BOT_COLORS[r.botName] || "text-white")}>{r.botName}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-muted-foreground whitespace-nowrap">{r.requestDate}</td>
                      <td className="px-5 py-4">
                        <Badge variant={r.status === "Approved" ? "success" : r.status === "Rejected" ? "destructive" : "pending"}>{r.status}</Badge>
                      </td>
                      <td className="px-5 py-4 text-muted-foreground whitespace-nowrap text-xs">{r.assignedDate || "—"}</td>
                      <td className="px-5 py-4 text-muted-foreground text-xs max-w-[220px]">
                        {r.adminNote ? <span className="italic">{r.adminNote}</span> : <span className="opacity-40">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </motion.div>
    </motion.div>
  );
}
