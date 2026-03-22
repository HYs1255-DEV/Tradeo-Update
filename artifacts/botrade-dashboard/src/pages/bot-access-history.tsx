import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useBotAccessRequests } from "@/hooks/use-dashboard-data";
import { cn } from "@/lib/utils";
import { Bot, Search, X, CheckCircle2, Clock, XCircle, ChevronRight } from "lucide-react";
import type { BotAccessRequest } from "@/lib/fake-data";

const RL = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[9px] font-mono tracking-[0.28em] text-white/25 uppercase select-none">{children}</p>
);
const rise = (d = 0) => ({
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as any, delay: d } },
});

type ExtendedStatus = "Approved" | "Rejected" | "Pending" | "AwaitingPayment";
const STATUS_BADGE: Record<string, string> = {
  Approved:       "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
  AwaitingPayment:"text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
  Pending:        "text-white/50 bg-white/[0.05] border-white/10",
  Rejected:       "text-red-400 bg-red-400/10 border-red-400/20",
};
const BOT_COLORS: Record<string, string> = {
  "Alpha Scalper": "text-orange-400", "Momentum Pro": "text-blue-400",
  "Grid Master": "text-emerald-400", "Night Owl": "text-purple-400",
  "Quantum Pulse": "text-cyan-400", "Apex Trend": "text-yellow-400",
  "VoltaEdge": "text-violet-400", "TitanFlow": "text-amber-400", "NovaGrid X": "text-teal-400",
};

/* ── Detail Panel ── */
function DetailPanel({ request, onClose }: { request: BotAccessRequest; onClose: () => void }) {
  const status = request.status as ExtendedStatus;
  const isApproved = status === "Approved";
  const isRejected = status === "Rejected";
  const isAwaiting = status === "AwaitingPayment";

  const timeline = [
    { step: "Submitted", done: true, date: request.requestDate },
    { step: "Under Review", done: status !== "Pending", date: status !== "Pending" ? request.requestDate : null },
    { step: "Awaiting Payment", done: isAwaiting || isApproved, date: isAwaiting || isApproved ? (request.assignedDate || request.requestDate) : null },
    { step: "Payment Confirmed", done: isApproved, date: isApproved ? request.assignedDate : null },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-y-0 right-0 z-50 w-full max-w-sm glass-panel flex flex-col"
    >
      <div className="p-5 border-b border-white/[0.055] flex items-start justify-between sticky top-0"
        style={{ background: "rgba(11,15,28,0.98)" }}>
        <div>
          <RL>Access Request</RL>
          <p className={cn("font-bold mt-1 text-lg", BOT_COLORS[request.botName] ?? "text-white")}>{request.botName}</p>
        </div>
        <button onClick={onClose} className="btn-glass w-8 h-8 flex items-center justify-center rounded-xl text-white/40 hover:text-white mt-0.5">
          <X size={14} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Status */}
        <div className="px-5 py-4 border-b border-white/[0.055]">
          <RL>Status</RL>
          <span className={cn("inline-flex items-center mt-2 px-3 py-1 rounded-full text-xs font-mono font-bold border", STATUS_BADGE[status] ?? "text-white/50 bg-white/[0.05] border-white/10")}>
            {status === "AwaitingPayment" ? "Awaiting Payment" :
             status === "Approved" ? "Payment Confirmed" : status}
          </span>
        </div>

        {/* Dates */}
        <div className="border-b border-white/[0.055]">
          {[
            { label: "Request Date", value: request.requestDate },
            { label: "Assigned Date", value: request.assignedDate || "—" },
          ].map((r, i, arr) => (
            <div key={r.label}>
              <div className="flex items-center justify-between px-5 py-3.5">
                <RL>{r.label}</RL>
                <span className="text-xs font-mono text-white/50">{r.value}</span>
              </div>
              {i < arr.length - 1 && <div className="h-px bg-white/[0.04] mx-5" />}
            </div>
          ))}
        </div>

        {/* Timeline */}
        <div className="px-5 py-4 border-b border-white/[0.055]">
          <div className="mb-4"><RL>Timeline</RL></div>
          <div className="space-y-0 mt-2">
            {timeline.map((t, i) => (
              <div key={t.step} className="flex items-start gap-3">
                <div className="flex flex-col items-center">
                  <div className={cn(
                    "w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-all",
                    t.done
                      ? (isRejected && i === 2)
                        ? "bg-red-500/10 border-red-500/30"
                        : "bg-primary/10 border-primary/40 shadow-[0_0_8px_rgba(255,122,0,0.2)]"
                      : "bg-white/[0.03] border-white/10"
                  )}>
                    {t.done
                      ? (isRejected && i === 2)
                        ? <XCircle size={11} className="text-red-400" />
                        : <CheckCircle2 size={11} className="text-primary" />
                      : <Clock size={11} className="text-white/15" />
                    }
                  </div>
                  {i < timeline.length - 1 && (
                    <div className={cn("w-px h-8 mt-0.5 rounded-full", t.done ? "bg-primary/25" : "bg-white/[0.05]")} />
                  )}
                </div>
                <div className="pb-4 min-w-0">
                  <p className={cn("text-xs font-mono font-bold", t.done ? "text-white/70" : "text-white/20")}>{t.step}</p>
                  {t.date && <p className="text-[9px] font-mono text-white/20 mt-0.5">{t.date}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Admin note */}
        {request.adminNote && (
          <div className="px-5 py-4 border-b border-white/[0.055]">
            <RL>Admin Note</RL>
            <p className="text-[11px] text-white/35 mt-2 italic">"{request.adminNote}"</p>
          </div>
        )}

        {isRejected && (
          <div className="px-5 py-4">
            <div className="p-3 rounded-xl bg-red-500/[0.05] border border-red-500/15">
              <RL>Access Denied</RL>
              <p className="text-[11px] text-red-400/60 mt-2 leading-relaxed">Your request was not approved. Contact support for more information.</p>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

/* ── Page ── */
export default function BotAccessHistory() {
  const { data: requests, isLoading } = useBotAccessRequests();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selected, setSelected] = useState<BotAccessRequest | null>(null);

  if (isLoading) return (
    <div className="animate-pulse space-y-4 pb-12">
      <div className="glass-card h-12" />
      <div className="grid grid-cols-4 gap-3">
        {[0,1,2,3].map(i => <div key={i} className="stat-card h-20" />)}
      </div>
      <div className="glass-card h-64" />
    </div>
  );

  const all = requests ?? [];
  const stats = {
    total: all.length,
    approved: all.filter(r => r.status === "Approved").length,
    awaiting: all.filter(r => r.status === "AwaitingPayment").length,
    pending: all.filter(r => r.status === "Pending").length,
  };

  const filtered = all.filter(r => {
    const matchSearch = !search || r.botName.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "All" || (r.status as string) === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <motion.div
      initial="hidden" animate="show"
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}
      className="pb-16"
    >
      {/* Header */}
      <motion.div variants={rise(0)} className="mb-8">
        <RL>Access Requests</RL>
        <h1 className="text-4xl font-bold text-white tracking-tight mt-1.5">Bot Access History</h1>
      </motion.div>

      {/* Stats */}
      <motion.div variants={rise(0.04)} className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Total Requests", value: String(stats.total), color: "text-white/80" },
          { label: "Active / Granted", value: String(stats.approved), color: "text-emerald-400" },
          { label: "Awaiting Payment", value: String(stats.awaiting), color: "text-primary" },
          { label: "Pending Review", value: String(stats.pending), color: "text-yellow-400" },
        ].map((m) => (
          <div key={m.label} className="stat-card p-5">
            <RL>{m.label}</RL>
            <p className={cn("text-3xl font-mono font-bold tabular-nums mt-2", m.color)}>{m.value}</p>
          </div>
        ))}
      </motion.div>

      {/* Filters */}
      <motion.div variants={rise(0.07)} className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative max-w-xs">
          <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by bot name..."
            className="input-dark pl-8"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {["All", "Approved", "AwaitingPayment", "Pending", "Rejected"].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={cn("chip-filter", statusFilter === s && "chip-active")}>
              {s === "AwaitingPayment" ? "Awaiting Payment" : s}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Table */}
      <motion.div variants={rise(0.1)} className="glass-card overflow-hidden">
        {/* Header row */}
        <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_32px] gap-4 px-5 py-3 border-b border-white/[0.06] bg-white/[0.02]">
          {["Bot", "Request Date", "Status", "Assigned Date", "Admin Note", ""].map(h => (
            <div key={h}><RL>{h}</RL></div>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center py-24 gap-3">
            <Bot size={28} className="text-white/10" />
            <p className="text-[10px] font-mono text-white/20">No requests found</p>
          </div>
        ) : filtered.map((r, i) => (
          <div
            key={r.id}
            className={cn(
              "grid grid-cols-[2fr_1fr_1fr_1fr_1fr_32px] gap-4 px-5 py-4 cursor-pointer transition-all items-center",
              selected?.id === r.id ? "bg-primary/[0.04] border-l-2 border-l-primary" : "hover:bg-white/[0.025] border-l-2 border-l-transparent",
              i < filtered.length - 1 && "border-b border-white/[0.04]"
            )}
            onClick={() => setSelected(selected?.id === r.id ? null : r)}
          >
            <div className="flex items-center gap-2.5">
              <Bot size={13} className={cn("shrink-0", BOT_COLORS[r.botName] ?? "text-white/30")} />
              <span className={cn("text-sm font-bold truncate", BOT_COLORS[r.botName] ?? "text-white/70")}>{r.botName}</span>
            </div>
            <p className="text-[10px] font-mono text-white/30 whitespace-nowrap">{r.requestDate}</p>
            <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-mono font-bold border", STATUS_BADGE[(r.status as string)] ?? "text-white/30 bg-white/[0.04] border-white/10")}>
              {(r.status as string) === "AwaitingPayment" ? "Awaiting" :
               r.status === "Approved" ? "Confirmed" : r.status}
            </span>
            <p className="text-[10px] font-mono text-white/25 whitespace-nowrap">{r.assignedDate || "—"}</p>
            <p className="text-[10px] text-white/20 italic truncate">{r.adminNote || "—"}</p>
            <ChevronRight size={12} className="text-white/15" />
          </div>
        ))}
      </motion.div>

      {/* Side panel */}
      <AnimatePresence>
        {selected && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
              className="fixed inset-0 bg-black/50 z-40" />
            <DetailPanel request={selected} onClose={() => setSelected(null)} />
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
