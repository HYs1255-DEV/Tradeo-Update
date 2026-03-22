import { useState } from "react";
import { AnimatePresence, motion as m } from "framer-motion";
import { useDeletionRequests, useUpdateDeletionStatus } from "@/hooks/use-dashboard-data";
import { cn } from "@/lib/utils";
import { Trash2, Check, X, ShieldCheck, AlertTriangle, Clock, CheckCircle2, XCircle, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { DeletionRequest } from "@/lib/fake-data";

const RL = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[9px] font-mono tracking-[0.28em] text-white/25 uppercase select-none">{children}</p>
);
const rise = (d = 0) => ({
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] as any, delay: d } },
});

const statusColor: Record<string, string> = {
  Pending: "text-yellow-400", Approved: "text-red-400", Rejected: "text-emerald-400",
};

function DetailPanel({ request, onClose, onAction }: {
  request: DeletionRequest;
  onClose: () => void;
  onAction: (id: string, status: "Approved" | "Rejected", note: string) => void;
}) {
  const [adminNote, setAdminNote] = useState(request.adminNote || "");
  const [confirming, setConfirming] = useState<"Approved" | "Rejected" | null>(null);
  const updateStatus = useUpdateDeletionStatus();

  const initials = request.userName.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();

  const handleAction = (status: "Approved" | "Rejected") => {
    setConfirming(null);
    onAction(request.id, status, adminNote);
  };

  const timeline = [
    { step: "Request Submitted", done: true, date: request.requestDate },
    { step: "Under Admin Review", done: request.status !== "Pending", date: request.status !== "Pending" ? request.requestDate : null },
    { step: request.status === "Approved" ? "Approved for Deletion" : request.status === "Rejected" ? "Request Rejected" : "Decision Pending", done: request.status !== "Pending", date: null },
  ];

  return (
    <m.div
      initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 60 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-y-0 right-0 z-50 w-full max-w-[400px] glass-panel flex flex-col"
    >
      {/* Header */}
      <div className="px-6 py-5 border-b border-white/[0.055] flex items-center justify-between sticky top-0 backdrop-blur-xl"
        style={{ background: "rgba(11,15,28,0.96)" }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-[10px] font-mono text-red-400/60">
            {initials}
          </div>
          <div>
            <p className="text-sm font-bold text-white">{request.userName}</p>
            <p className="text-[10px] font-mono text-white/25">{request.userEmail}</p>
          </div>
        </div>
        <button onClick={onClose} className="btn-glass w-8 h-8 flex items-center justify-center rounded-xl text-white/40 hover:text-white">
          <X size={14} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Status row */}
        <div className="px-6 py-5 border-b border-white/[0.055]">
          {[
            { label: "Status", value: <span className={cn("font-mono", statusColor[request.status])}>{request.status}</span> },
            { label: "Request Date", value: <span className="text-white/60 font-mono text-sm">{request.requestDate}</span> },
            { label: "Type", value: <span className="text-red-400/60 font-mono text-sm">Account Deletion</span> },
          ].map((r, i, arr) => (
            <div key={r.label} className={cn("flex justify-between items-center py-2.5", i < arr.length - 1 && "border-b border-white/[0.04]")}>
              <RL>{r.label}</RL>
              {r.value}
            </div>
          ))}
        </div>

        {/* Reason */}
        {request.reason && (
          <div className="px-6 py-5 border-b border-white/[0.055]">
            <RL>Reason Given</RL>
            <p className="text-[11px] text-white/35 mt-3 italic leading-relaxed">"{request.reason}"</p>
          </div>
        )}

        {/* Timeline */}
        <div className="px-6 py-5 border-b border-white/[0.055]">
          <RL>Timeline</RL>
          <div className="mt-4 space-y-4">
            {timeline.map((t, i) => (
              <div key={t.step} className="flex items-start gap-3">
                <div className="flex flex-col items-center">
                  <div className={cn(
                    "w-5 h-5 rounded-full border flex items-center justify-center shrink-0",
                    !t.done ? "border-white/10 bg-transparent" :
                    (request.status === "Approved" && i === 2) ? "border-red-400/30 bg-red-500/10" :
                    (request.status === "Rejected" && i === 2) ? "border-emerald-400/30 bg-emerald-500/10" :
                    "border-white/20 bg-white/[0.04]"
                  )}>
                    {!t.done ? <Clock size={10} className="text-white/15" /> :
                     (request.status === "Approved" && i === 2) ? <Trash2 size={10} className="text-red-400" /> :
                     (request.status === "Rejected" && i === 2) ? <XCircle size={10} className="text-emerald-400" /> :
                     <CheckCircle2 size={10} className="text-white/40" />}
                  </div>
                  {i < timeline.length - 1 && <div className={cn("w-px h-6 mt-1", t.done ? "bg-white/10" : "bg-white/[0.04]")} />}
                </div>
                <div className="pt-0.5">
                  <p className={cn("text-xs", t.done ? "text-white/60" : "text-white/20")}>{t.step}</p>
                  {t.date && <p className="text-[10px] font-mono text-white/20 mt-0.5">{t.date}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Admin note input */}
        {request.status === "Pending" && (
          <div className="px-6 py-5 border-b border-white/[0.055]">
            <RL>Admin Note (optional)</RL>
            <textarea
              value={adminNote} onChange={e => setAdminNote(e.target.value)}
              placeholder="Add a note for this decision..."
              rows={2}
              className="input-dark mt-3 resize-none"
            />
          </div>
        )}

        {request.adminNote && request.status !== "Pending" && (
          <div className="px-6 py-5 border-b border-white/[0.055]">
            <RL>Admin Note</RL>
            <p className="text-[11px] text-white/35 mt-3 italic">"{request.adminNote}"</p>
          </div>
        )}

        {/* Actions */}
        {request.status === "Pending" && (
          <div className="px-6 py-5">
            {confirming === "Approved" ? (
              <div className="rounded-xl border border-red-400/20 bg-red-500/[0.04] p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle size={12} className="text-red-400/70" />
                  <p className="text-[11px] font-mono text-red-400/70">Confirm deletion approval?</p>
                </div>
                <p className="text-[10px] text-white/20">This will notify the user their account is approved for deletion.</p>
                <div className="flex gap-2">
                  <button onClick={() => handleAction("Approved")} disabled={updateStatus.isPending} className="btn-danger-premium flex-1 py-2.5 text-[10px] font-mono rounded-xl disabled:opacity-40">
                    {updateStatus.isPending ? "Processing..." : "Yes, Approve"}
                  </button>
                  <button onClick={() => setConfirming(null)} className="btn-glass flex-1 py-2.5 text-[10px] font-mono rounded-xl">Cancel</button>
                </div>
              </div>
            ) : confirming === "Rejected" ? (
              <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/[0.04] p-4 space-y-3">
                <p className="text-[11px] font-mono text-emerald-400/70">Confirm rejection of this request?</p>
                <div className="flex gap-2">
                  <button onClick={() => handleAction("Rejected")} disabled={updateStatus.isPending} className="flex-1 py-2.5 text-[10px] font-mono text-emerald-400/70 border border-emerald-400/20 hover:text-emerald-400 hover:border-emerald-400/35 rounded-xl transition-colors disabled:opacity-40">
                    {updateStatus.isPending ? "Processing..." : "Yes, Reject"}
                  </button>
                  <button onClick={() => setConfirming(null)} className="btn-glass flex-1 py-2.5 text-[10px] font-mono rounded-xl">Cancel</button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <button onClick={() => setConfirming("Rejected")} className="w-full py-3 text-[10px] font-mono text-emerald-400/60 border border-emerald-400/15 hover:text-emerald-400 hover:border-emerald-400/30 rounded-xl transition-colors flex items-center justify-center gap-2">
                  <X size={12} /> Reject Request
                </button>
                <button onClick={() => setConfirming("Approved")} className="btn-danger-premium w-full py-3 text-[10px] font-mono rounded-xl flex items-center justify-center gap-2">
                  <Check size={12} /> Approve Deletion
                </button>
              </div>
            )}
          </div>
        )}

        {request.status === "Approved" && (
          <div className="px-6 py-5">
            <div className="flex items-center gap-2 rounded-xl border border-red-400/15 bg-red-500/[0.04] px-4 py-3">
              <Trash2 size={12} className="text-red-400/60" />
              <p className="text-[10px] font-mono text-red-400/60">Deletion approved. User has been notified.</p>
            </div>
          </div>
        )}
        {request.status === "Rejected" && (
          <div className="px-6 py-5">
            <div className="flex items-center gap-2 rounded-xl border border-emerald-400/15 bg-emerald-500/[0.04] px-4 py-3">
              <ShieldCheck size={12} className="text-emerald-400/60" />
              <p className="text-[10px] font-mono text-emerald-400/60">Request rejected. Account remains active.</p>
            </div>
          </div>
        )}
      </div>
    </m.div>
  );
}

export default function AdminDeletions() {
  const { data: requests, isLoading } = useDeletionRequests();
  const updateStatus = useUpdateDeletionStatus();
  const { toast } = useToast();
  const [filterStatus, setFilterStatus] = useState("All");
  const [selected, setSelected] = useState<DeletionRequest | null>(null);

  if (isLoading) return (
    <div className="animate-pulse space-y-4 pb-12">
      <div className="glass-card h-12" />
      <div className="grid grid-cols-3 gap-3">{[0,1,2].map(i => <div key={i} className="stat-card h-20" />)}</div>
      <div className="glass-card h-64" />
    </div>
  );

  const filtered = (requests || []).filter(r => filterStatus === "All" || r.status === filterStatus);

  const handleAction = (id: string, status: "Approved" | "Rejected", adminNote: string) => {
    updateStatus.mutate({ id, status, adminNote }, {
      onSuccess: () => {
        toast({
          title: `Deletion Request ${status}`,
          description: status === "Approved" ? "User will be notified their account is approved for deletion." : "Request rejected. Account remains active.",
          variant: status === "Approved" ? "destructive" : "default"
        });
        if (selected?.id === id) setSelected(prev => prev ? { ...prev, status, adminNote } : null);
      }
    });
  };

  return (
    <m.div initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }} className="pb-16">
      {/* Header */}
      <m.div variants={rise(0)} className="flex items-end justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Shield size={11} className="text-primary/70" />
            <RL>Admin Terminal</RL>
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight">Deletion Requests</h1>
        </div>
        <p className="text-[9px] font-mono text-white/20">{requests?.length ?? 0} total</p>
      </m.div>

      {/* Stats */}
      <m.div variants={rise(0.05)} className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: "Pending", value: requests?.filter(r => r.status === "Pending").length || 0, color: "text-yellow-400" },
          { label: "Approved", value: requests?.filter(r => r.status === "Approved").length || 0, color: "text-red-400" },
          { label: "Rejected", value: requests?.filter(r => r.status === "Rejected").length || 0, color: "text-emerald-400" },
        ].map(s => (
          <div key={s.label} className="stat-card p-5">
            <RL>{s.label}</RL>
            <p className={cn("text-2xl font-mono font-bold mt-2 tabular-nums", s.color)}>{s.value}</p>
          </div>
        ))}
      </m.div>

      {/* Filter tabs */}
      <m.div variants={rise(0.08)} className="flex gap-2 mb-4">
        {["All", "Pending", "Approved", "Rejected"].map(s => (
          <button key={s} onClick={() => setFilterStatus(s)} className={cn("chip-filter flex items-center gap-2", filterStatus === s && "chip-active")}>
            {s}
            {s === "Pending" && (requests?.filter(r => r.status === "Pending").length || 0) > 0 && (
              <span className="text-yellow-400 text-[9px] font-bold">({requests?.filter(r => r.status === "Pending").length})</span>
            )}
          </button>
        ))}
      </m.div>

      {/* Table */}
      <m.div variants={rise(0.1)}>
        {filtered.length === 0 ? (
          <div className="glass-card py-16 text-center text-[11px] font-mono text-white/15">No deletion requests match the current filter.</div>
        ) : (
          <div className="glass-card overflow-hidden overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-white/[0.055]">
                  {["User", "Date", "Status", "Reason", "Action"].map(h => (
                    <th key={h} className="px-5 py-3"><RL>{h}</RL></th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(r => (
                  <tr
                    key={r.id}
                    onClick={() => setSelected(selected?.id === r.id ? null : r)}
                    className={cn(
                      "border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors cursor-pointer",
                      selected?.id === r.id ? "bg-primary/[0.03] border-l-2 border-l-primary/30" : ""
                    )}
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-red-500/10 border border-red-500/15 flex items-center justify-center text-[9px] font-mono text-red-400/50 shrink-0">
                          {r.userName.split(" ").map((n: string) => n[0]).join("").substring(0, 2)}
                        </div>
                        <div>
                          <p className="text-sm text-white/80">{r.userName}</p>
                          <p className="text-[10px] font-mono text-white/25">{r.userEmail}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-white/25">{r.requestDate}</td>
                    <td className="px-5 py-4">
                      <span className={cn("text-xs font-mono", statusColor[r.status] || "text-white/30")}>{r.status}</span>
                    </td>
                    <td className="px-5 py-4 text-[11px] text-white/25 italic max-w-[200px]">
                      {r.reason ? `"${r.reason}"` : <span className="text-white/10 not-italic">—</span>}
                    </td>
                    <td className="px-5 py-4" onClick={e => e.stopPropagation()}>
                      {r.status === "Pending" ? (
                        <button onClick={() => setSelected(r)} className="px-2.5 py-1.5 text-[10px] font-mono text-white/30 border border-white/[0.07] hover:text-white/70 hover:border-white/20 rounded-lg transition-colors">
                          Review
                        </button>
                      ) : (
                        <span className="text-white/15 font-mono text-xs">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </m.div>

      {/* Detail Panel */}
      <AnimatePresence>
        {selected && (
          <>
            <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelected(null)} className="fixed inset-0 bg-black/50 z-40" />
            <DetailPanel key={selected.id} request={selected} onClose={() => setSelected(null)} onAction={handleAction} />
          </>
        )}
      </AnimatePresence>
    </m.div>
  );
}
