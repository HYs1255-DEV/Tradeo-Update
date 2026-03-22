import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useBotAccessRequests } from "@/hooks/use-dashboard-data";
import { Card, Badge } from "@/components/ui/core";
import { cn } from "@/lib/utils";
import { ClipboardList, Bot, Search, X, CheckCircle2, Clock, XCircle } from "lucide-react";
import type { BotAccessRequest } from "@/lib/fake-data";

const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } };
const itemVariants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } } };

const BOT_COLORS: Record<string, string> = {
  "Alpha Scalper": "text-orange-400",
  "Momentum Pro": "text-blue-400",
  "Grid Master": "text-green-400",
  "Night Owl": "text-purple-400",
  "Quantum Pulse": "text-cyan-400",
  "Apex Trend": "text-yellow-400",
  "VoltaEdge": "text-violet-400",
  "TitanFlow": "text-amber-400",
  "NovaGrid X": "text-teal-400",
};

function DetailPanel({ request, onClose }: { request: BotAccessRequest; onClose: () => void }) {
  const isAwaitingPayment = request.status === "AwaitingPayment";
  const isApproved = request.status === "Approved";
  const isRejected = request.status === "Rejected";

  const timeline = [
    { step: "Submitted", done: true, date: request.requestDate },
    { step: "Under Review", done: request.status !== "Pending", date: request.status !== "Pending" ? request.requestDate : null },
    { step: "Awaiting Payment", done: isAwaitingPayment || isApproved, date: isAwaitingPayment || isApproved ? request.assignedDate || request.requestDate : null },
    { step: "Payment Confirmed", done: isApproved || isRejected, date: request.assignedDate || null },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="w-full lg:w-[380px] shrink-0"
    >
      <Card className="p-5 h-full flex flex-col gap-5 sticky top-4">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
              <Bot size={18} className={BOT_COLORS[request.botName] || "text-primary"} />
            </div>
            <div>
              <h3 className={cn("font-bold", BOT_COLORS[request.botName] || "text-white")}>{request.botName}</h3>
              <p className="text-xs text-muted-foreground">Access Request</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-white transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="space-y-2.5 text-sm">
          {[
            { label: "Status", value: <Badge variant={isApproved ? "success" : isRejected ? "destructive" : "pending"}>{isApproved ? "Payment Confirmed" : isAwaitingPayment ? "Awaiting Payment" : request.status}</Badge> },
            { label: "Request Date", value: <span className="text-white">{request.requestDate}</span> },
            { label: "Assigned Date", value: <span className="text-white">{request.assignedDate || "—"}</span> },
          ].map(r => (
            <div key={r.label} className="flex justify-between items-center py-2 border-b border-white/5">
              <span className="text-muted-foreground">{r.label}</span>
              {r.value}
            </div>
          ))}
        </div>

        {/* Timeline */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Timeline</p>
          <div className="space-y-3">
            {timeline.map((t, i) => (
              <div key={t.step} className="flex items-start gap-3">
                <div className="flex flex-col items-center">
                  <div className={cn(
                    "w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0",
                    t.done
                      ? (request.status === "Rejected" && i === 2) ? "bg-red-500/20 border-red-500/50" : "bg-primary/20 border-primary/50"
                      : "bg-white/5 border-white/15"
                  )}>
                    {t.done
                      ? (request.status === "Rejected" && i === 2)
                        ? <XCircle size={12} className="text-red-400" />
                        : <CheckCircle2 size={12} className="text-primary" />
                      : <Clock size={12} className="text-muted-foreground" />
                    }
                  </div>
                  {i < timeline.length - 1 && (
                    <div className={cn("w-px h-6 mt-1", t.done ? "bg-primary/30" : "bg-white/10")} />
                  )}
                </div>
                <div className="flex-1 min-w-0 pt-0.5">
                  <p className={cn("text-sm font-medium", t.done ? "text-white" : "text-muted-foreground")}>{t.step}</p>
                  {t.date && <p className="text-xs text-muted-foreground mt-0.5">{t.date}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Admin note */}
        {request.adminNote && (
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Admin Note</p>
            <div className="bg-white/[0.03] border border-white/8 rounded-lg p-3">
              <p className="text-sm text-muted-foreground italic">"{request.adminNote}"</p>
            </div>
          </div>
        )}

        {request.status === "Rejected" && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
            <p className="text-xs text-red-400 font-semibold mb-1">Access Denied</p>
            <p className="text-xs text-muted-foreground">Your request was not approved. Contact support for more information.</p>
          </div>
        )}
      </Card>
    </motion.div>
  );
}

export default function BotAccessHistory() {
  const { data: requests, isLoading } = useBotAccessRequests();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selected, setSelected] = useState<BotAccessRequest | null>(null);

  if (isLoading) return (
    <div className="flex items-center justify-center h-[60vh]">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const stats = {
    total: requests?.length || 0,
    approved: requests?.filter(r => r.status === "Approved").length || 0,
    awaitingPayment: requests?.filter(r => r.status === "AwaitingPayment").length || 0,
    pending: requests?.filter(r => r.status === "Pending").length || 0,
    rejected: requests?.filter(r => r.status === "Rejected").length || 0,
  };

  const filtered = requests?.filter(r => {
    const matchSearch = r.botName.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "All" || r.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8 pb-12 max-w-7xl mx-auto">
      <div>
        <p className="text-[10px] font-mono tracking-[0.2em] text-primary/50 uppercase mb-2">Access Requests</p>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">Bot Access History</h1>
        <p className="text-sm text-muted-foreground/60 mt-1">All your strategy access requests and their current status.</p>
      </div>

      {/* Stats */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Requests", value: stats.total },
          { label: "Active / Granted", value: stats.approved, color: "text-green-400" },
          { label: "Awaiting Payment", value: stats.awaitingPayment, color: "text-primary" },
          { label: "Pending Review", value: stats.pending, color: "text-yellow-400" },
        ].map(s => (
          <Card key={s.label} className="p-4">
            <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
            <p className={cn("text-2xl font-display font-bold", s.color || "text-white")}>{s.value}</p>
          </Card>
        ))}
      </motion.div>

      <div className={cn("flex gap-6 transition-all", selected ? "items-start" : "")}>
        {/* Main table */}
        <motion.div variants={itemVariants} className="flex-1 min-w-0">
          <Card className="overflow-hidden">
            {/* Search + Filters */}
            <div className="p-4 border-b border-white/5 flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search by bot name..."
                  className="w-full bg-white/[0.04] border border-white/8 rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/40 transition-colors"
                />
              </div>
              <div className="flex gap-2">
                {["All", "Approved", "AwaitingPayment", "Pending", "Rejected"].map(s => (
                  <button
                    key={s}
                    onClick={() => setStatusFilter(s)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-xs font-medium transition-all border whitespace-nowrap",
                      statusFilter === s
                        ? "bg-primary/15 text-primary border-primary/30"
                        : "text-muted-foreground border-white/8 hover:text-white"
                    )}
                  >
                    {s === "AwaitingPayment" ? "Awaiting Payment" : s}
                  </button>
                ))}
              </div>
            </div>

            {(!filtered || filtered.length === 0) ? (
              <div className="p-12 text-center">
                <div className="w-14 h-14 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Bot size={24} className="text-muted-foreground" />
                </div>
                <h3 className="text-lg font-bold text-white mb-1">No requests found</h3>
                <p className="text-muted-foreground text-sm">Try adjusting your search or filter.</p>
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
                    {filtered.map((r) => (
                      <tr
                        key={r.id}
                        onClick={() => setSelected(selected?.id === r.id ? null : r)}
                        className={cn(
                          "hover:bg-white/[0.03] transition-colors cursor-pointer",
                          selected?.id === r.id ? "bg-primary/[0.05] border-l-2 border-l-primary" : ""
                        )}
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0">
                              <Bot size={14} className={BOT_COLORS[r.botName] || "text-primary"} />
                            </div>
                            <span className={cn("font-semibold", BOT_COLORS[r.botName] || "text-white")}>{r.botName}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-muted-foreground whitespace-nowrap">{r.requestDate}</td>
                        <td className="px-5 py-4">
                          <Badge variant={r.status === "Approved" ? "success" : r.status === "Rejected" ? "destructive" : "pending"}>
                            {r.status === "AwaitingPayment" ? "Awaiting Payment" :
                             r.status === "Approved" ? "Payment Confirmed" : r.status}
                          </Badge>
                        </td>
                        <td className="px-5 py-4 text-muted-foreground whitespace-nowrap text-xs">{r.assignedDate || "—"}</td>
                        <td className="px-5 py-4 text-muted-foreground text-xs max-w-[200px]">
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

        {/* Detail panel */}
        <AnimatePresence>
          {selected && (
            <DetailPanel request={selected} onClose={() => setSelected(null)} />
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
