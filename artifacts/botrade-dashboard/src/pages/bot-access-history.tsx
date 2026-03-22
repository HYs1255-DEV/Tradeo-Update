import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useBotAccessRequests } from "@/hooks/use-dashboard-data";
import { cn } from "@/lib/utils";
import { Bot, Search, X, CheckCircle2, Clock, XCircle, ChevronRight } from "lucide-react";
import type { BotAccessRequest } from "@/lib/fake-data";

const RL = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[9px] font-mono tracking-[0.28em] text-white/20 uppercase select-none">{children}</p>
);
const Hr = ({ className }: { className?: string }) => (
  <div className={cn("w-full h-px bg-white/[0.055]", className)} />
);
const rise = (d = 0) => ({
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as any, delay: d } },
});

type ExtendedStatus = "Approved" | "Rejected" | "Pending" | "AwaitingPayment";
const STATUS_COLOR: Record<string, string> = {
  Approved: "text-emerald-400",
  AwaitingPayment: "text-yellow-400",
  Pending: "text-white/40",
  Rejected: "text-red-400",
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
      className="fixed inset-y-0 right-0 z-50 w-full max-w-sm border-l border-white/[0.07] bg-[#07080D] flex flex-col"
    >
      <div className="p-5 border-b border-white/[0.055] flex items-start justify-between sticky top-0 bg-[#07080D]">
        <div>
          <RL>Access Request</RL>
          <p className={cn("font-bold mt-1", BOT_COLORS[request.botName] ?? "text-white")}>{request.botName}</p>
        </div>
        <button onClick={onClose} className="text-white/30 hover:text-white transition-colors mt-0.5"><X size={15} /></button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Status */}
        <div className="px-5 py-4 border-b border-white/[0.055]">
          <RL>Status</RL>
          <p className={cn("text-lg font-mono font-bold mt-1.5", STATUS_COLOR[status] ?? "text-white/60")}>
            {status === "AwaitingPayment" ? "Awaiting Payment" :
             status === "Approved" ? "Payment Confirmed" : status}
          </p>
        </div>

        {/* Dates */}
        {[
          { label: "Request Date", value: request.requestDate },
          { label: "Assigned Date", value: request.assignedDate || "—" },
        ].map((r, i, arr) => (
          <div key={r.label}>
            <div className="flex items-center justify-between px-5 py-3.5">
              <RL>{r.label}</RL>
              <span className="text-xs font-mono text-white/50">{r.value}</span>
            </div>
            {i < arr.length - 1 && <Hr />}
          </div>
        ))}
        <Hr />

        {/* Timeline */}
        <div className="px-5 py-4 border-b border-white/[0.055]">
          <div className="mb-4"><RL>Timeline</RL></div>
          <div className="space-y-0 mt-3">
            {timeline.map((t, i) => (
              <div key={t.step} className="flex items-start gap-3">
                <div className="flex flex-col items-center">
                  <div className={cn("w-5 h-5 border flex items-center justify-center shrink-0 transition-all",
                    t.done
                      ? (isRejected && i === 2) ? "bg-red-500/10 border-red-500/30" : "bg-primary/10 border-primary/40"
                      : "bg-white/[0.03] border-white/10"
                  )}>
                    {t.done
                      ? (isRejected && i === 2) ? <XCircle size={10} className="text-red-400" /> : <CheckCircle2 size={10} className="text-primary" />
                      : <Clock size={10} className="text-white/15" />
                    }
                  </div>
                  {i < timeline.length - 1 && (
                    <div className={cn("w-px h-8 mt-0.5", t.done ? "bg-primary/20" : "bg-white/[0.055]")} />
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
          <div className="px-5 py-4 bg-red-500/[0.02]">
            <RL>Access Denied</RL>
            <p className="text-[11px] text-red-400/60 mt-2 leading-relaxed">Your request was not approved. Contact support for more information.</p>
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
    <div className="animate-pulse space-y-6 pb-12">
      <div className="h-3 w-40 bg-white/[0.04]" />
      <div className="h-px bg-white/[0.055]" />
      {[0, 1, 2, 3].map(i => <div key={i} className="h-14 bg-white/[0.02]" />)}
    </div>
  );

  const all = requests ?? [];
  const stats = {
    total: all.length,
    approved: all.filter(r => r.status === "Approved").length,
    awaiting: all.filter(r => r.status === "AwaitingPayment").length,
    pending: all.filter(r => r.status === "Pending").length,
    rejected: all.filter(r => r.status === "Rejected").length,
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

      {/* Stats strip */}
      <motion.div variants={rise(0.04)}>
        <Hr />
        <div className="grid grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total Requests", value: String(stats.total), color: "text-white/80" },
            { label: "Active / Granted", value: String(stats.approved), color: "text-emerald-400" },
            { label: "Awaiting Payment", value: String(stats.awaiting), color: "text-primary" },
            { label: "Pending Review", value: String(stats.pending), color: "text-yellow-400" },
          ].map((m, i) => (
            <div key={m.label} className={cn("py-5 px-5", i > 0 && "border-l border-white/[0.055]")}>
              <RL>{m.label}</RL>
              <p className={cn("text-3xl font-mono font-bold tabular-nums mt-1.5", m.color)}>{m.value}</p>
            </div>
          ))}
        </div>
        <Hr />
      </motion.div>

      {/* Filters */}
      <motion.div variants={rise(0.07)} className="mt-6 flex flex-col sm:flex-row gap-3">
        <div className="relative max-w-xs">
          <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by bot name..."
            className="w-full bg-white/[0.03] border border-white/[0.07] pl-8 pr-4 py-2.5 text-white font-mono text-xs focus:outline-none focus:border-primary/50 transition-colors"
          />
        </div>
        <div className="flex gap-1">
          {["All", "Approved", "AwaitingPayment", "Pending", "Rejected"].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={cn("px-3 py-2 text-[10px] font-mono border transition-all whitespace-nowrap",
                statusFilter === s ? "bg-primary text-black border-primary font-bold" : "text-white/25 border-white/[0.06] hover:border-white/15 hover:text-white/60"
              )}>
              {s === "AwaitingPayment" ? "Awaiting Payment" : s}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Table */}
      <motion.div variants={rise(0.1)} className="mt-6">
        <Hr />
        {/* Header row */}
        <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_32px] gap-4 px-5 py-3 bg-white/[0.015]">
          {["Bot", "Request Date", "Status", "Assigned Date", "Admin Note", ""].map(h => (
            <div key={h}><RL>{h}</RL></div>
          ))}
        </div>
        <Hr />

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center py-24 gap-3">
            <Bot size={28} className="text-white/10" />
            <p className="text-[10px] font-mono text-white/20">No requests found</p>
          </div>
        ) : filtered.map((r, i) => (
          <div key={r.id}>
            <div
              className={cn(
                "grid grid-cols-[2fr_1fr_1fr_1fr_1fr_32px] gap-4 px-5 py-4 cursor-pointer transition-colors items-center",
                selected?.id === r.id ? "bg-primary/[0.03] border-l-2 border-l-primary" : "hover:bg-white/[0.02] border-l-2 border-l-transparent"
              )}
              onClick={() => setSelected(selected?.id === r.id ? null : r)}
            >
              <div className="flex items-center gap-2.5">
                <Bot size={13} className={cn("shrink-0", BOT_COLORS[r.botName] ?? "text-white/30")} />
                <span className={cn("text-sm font-bold truncate", BOT_COLORS[r.botName] ?? "text-white/70")}>{r.botName}</span>
              </div>
              <p className="text-[10px] font-mono text-white/30 whitespace-nowrap">{r.requestDate}</p>
              <p className={cn("text-[10px] font-mono font-bold", STATUS_COLOR[r.status as string] ?? "text-white/30")}>
                {(r.status as string) === "AwaitingPayment" ? "Awaiting" :
                 r.status === "Approved" ? "Confirmed" : r.status}
              </p>
              <p className="text-[10px] font-mono text-white/25 whitespace-nowrap">{r.assignedDate || "—"}</p>
              <p className="text-[10px] text-white/20 italic truncate">{r.adminNote || "—"}</p>
              <ChevronRight size={12} className="text-white/15" />
            </div>
            <Hr />
          </div>
        ))}
      </motion.div>

      {/* Side panel */}
      <AnimatePresence>
        {selected && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
              className="fixed inset-0 bg-black/50 z-40"
            />
            <DetailPanel request={selected} onClose={() => setSelected(null)} />
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
