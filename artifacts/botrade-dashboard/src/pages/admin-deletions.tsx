import { useState } from "react";
import { AnimatePresence, motion as m } from "framer-motion";
import { useDeletionRequests, useUpdateDeletionStatus } from "@/hooks/use-dashboard-data";
import { cn } from "@/lib/utils";
import { Trash2, Check, X, ShieldCheck, AlertTriangle, Clock, CheckCircle2, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { DeletionRequest } from "@/lib/fake-data";

const RL = ({ children }: { children: React.ReactNode }) => (
  <span className="text-[9px] font-mono tracking-[0.28em] text-white/20 uppercase select-none">{children}</span>
);
const Hr = () => <div className="w-full h-px bg-white/[0.055]" />;

const statusColor: Record<string, string> = {
  Pending: "text-yellow-400", Approved: "text-red-400", Rejected: "text-green-400",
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
      initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }}
      className="fixed inset-y-0 right-0 z-50 w-full max-w-[400px] bg-[#07080D] border-l border-white/[0.07] flex flex-col"
    >
      {/* Header */}
      <div className="px-6 py-5 border-b border-white/[0.055] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-red-500/10 border border-red-500/15 flex items-center justify-center text-[10px] font-mono text-red-400/60">
            {initials}
          </div>
          <div>
            <p className="text-sm font-bold text-white">{request.userName}</p>
            <p className="text-[10px] font-mono text-white/25">{request.userEmail}</p>
          </div>
        </div>
        <button onClick={onClose} className="text-white/20 hover:text-white/60 transition-colors"><X size={16} /></button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Status */}
        <div className="px-6 py-5 border-b border-white/[0.04]">
          <div className="space-y-0">
            {[
              { label: "Status", value: <span className={cn("font-mono", statusColor[request.status])}>{request.status}</span> },
              { label: "Request Date", value: <span className="text-white/60 font-mono text-sm">{request.requestDate}</span> },
              { label: "Type", value: <span className="text-red-400/60 font-mono text-sm">Account Deletion</span> },
            ].map(r => (
              <div key={r.label} className="flex justify-between items-center py-2.5 border-b border-white/[0.04] last:border-0">
                <RL>{r.label}</RL>
                {r.value}
              </div>
            ))}
          </div>
        </div>

        {/* Reason */}
        {request.reason && (
          <div className="px-6 py-5 border-b border-white/[0.04]">
            <RL>Reason Given</RL>
            <p className="text-[11px] text-white/35 mt-3 italic leading-relaxed">"{request.reason}"</p>
          </div>
        )}

        {/* Timeline */}
        <div className="px-6 py-5 border-b border-white/[0.04]">
          <RL>Timeline</RL>
          <div className="mt-4 space-y-4">
            {timeline.map((t, i) => (
              <div key={t.step} className="flex items-start gap-3">
                <div className="flex flex-col items-center">
                  <div className={cn(
                    "w-5 h-5 border flex items-center justify-center shrink-0",
                    !t.done ? "border-white/10 bg-transparent" :
                    (request.status === "Approved" && i === 2) ? "border-red-400/30 bg-red-500/10" :
                    (request.status === "Rejected" && i === 2) ? "border-green-400/30 bg-green-500/10" :
                    "border-white/20 bg-white/[0.04]"
                  )}>
                    {!t.done ? <Clock size={10} className="text-white/15" /> :
                     (request.status === "Approved" && i === 2) ? <Trash2 size={10} className="text-red-400" /> :
                     (request.status === "Rejected" && i === 2) ? <XCircle size={10} className="text-green-400" /> :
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

        {/* Admin note */}
        {request.status === "Pending" && (
          <div className="px-6 py-5 border-b border-white/[0.04]">
            <RL>Admin Note (optional)</RL>
            <textarea
              value={adminNote} onChange={e => setAdminNote(e.target.value)}
              placeholder="Add a note for this decision..."
              rows={2}
              className="w-full mt-3 bg-transparent border-b border-white/[0.08] py-2 text-sm text-white placeholder:text-white/15 focus:outline-none focus:border-white/25 resize-none transition-colors"
            />
          </div>
        )}

        {request.adminNote && request.status !== "Pending" && (
          <div className="px-6 py-5 border-b border-white/[0.04]">
            <RL>Admin Note</RL>
            <p className="text-[11px] text-white/35 mt-3 italic">"{request.adminNote}"</p>
          </div>
        )}

        {/* Actions */}
        {request.status === "Pending" && (
          <div className="px-6 py-5">
            {confirming === "Approved" ? (
              <div className="border border-red-400/15 px-4 py-4 space-y-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle size={12} className="text-red-400/70" />
                  <p className="text-[11px] font-mono text-red-400/70">Confirm deletion approval?</p>
                </div>
                <p className="text-[10px] text-white/20">This will notify the user their account is approved for deletion.</p>
                <div className="flex gap-2">
                  <button onClick={() => handleAction("Approved")} disabled={updateStatus.isPending} className="flex-1 py-2 text-[10px] font-mono text-red-400/70 border border-red-400/15 hover:text-red-400 hover:border-red-400/30 transition-colors disabled:opacity-40">
                    {updateStatus.isPending ? "Processing..." : "Yes, Approve"}
                  </button>
                  <button onClick={() => setConfirming(null)} className="flex-1 py-2 text-[10px] font-mono text-white/20 border border-white/[0.06] hover:text-white/50 transition-colors">Cancel</button>
                </div>
              </div>
            ) : confirming === "Rejected" ? (
              <div className="border border-green-400/15 px-4 py-4 space-y-3">
                <p className="text-[11px] font-mono text-green-400/70">Confirm rejection of this request?</p>
                <div className="flex gap-2">
                  <button onClick={() => handleAction("Rejected")} disabled={updateStatus.isPending} className="flex-1 py-2 text-[10px] font-mono text-green-400/70 border border-green-400/15 hover:text-green-400 hover:border-green-400/30 transition-colors disabled:opacity-40">
                    {updateStatus.isPending ? "Processing..." : "Yes, Reject"}
                  </button>
                  <button onClick={() => setConfirming(null)} className="flex-1 py-2 text-[10px] font-mono text-white/20 border border-white/[0.06] hover:text-white/50 transition-colors">Cancel</button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <button onClick={() => setConfirming("Rejected")} className="w-full py-3 text-[10px] font-mono text-green-400/60 border border-green-400/15 hover:text-green-400 hover:border-green-400/30 transition-colors flex items-center justify-center gap-2">
                  <X size={12} /> Reject Request
                </button>
                <button onClick={() => setConfirming("Approved")} className="w-full py-3 text-[10px] font-mono text-red-400/60 border border-red-400/15 hover:text-red-400 hover:border-red-400/30 transition-colors flex items-center justify-center gap-2">
                  <Check size={12} /> Approve Deletion
                </button>
              </div>
            )}
          </div>
        )}

        {request.status === "Approved" && (
          <div className="px-6 py-5">
            <div className="flex items-center gap-2 border border-red-400/15 px-4 py-3">
              <Trash2 size={12} className="text-red-400/60" />
              <p className="text-[10px] font-mono text-red-400/60">Deletion approved. User has been notified.</p>
            </div>
          </div>
        )}
        {request.status === "Rejected" && (
          <div className="px-6 py-5">
            <div className="flex items-center gap-2 border border-green-400/15 px-4 py-3">
              <ShieldCheck size={12} className="text-green-400/60" />
              <p className="text-[10px] font-mono text-green-400/60">Request rejected. Account remains active.</p>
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
    <div className="flex items-center justify-center h-[60vh]">
      <div className="w-5 h-5 border-2 border-white/20 border-t-white/60 rounded-full animate-spin" />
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
    <div className="pb-16">
      {/* Header */}
      <div className="px-6 pt-8 pb-6">
        <RL>Admin Terminal</RL>
        <h1 className="text-2xl font-bold text-white mt-2 tracking-tight">Deletion Requests</h1>
        <p className="text-[11px] text-white/25 mt-1">Review and manage user account deletion requests.</p>
      </div>
      <Hr />

      {/* Stats */}
      <div className="grid grid-cols-3">
        {[
          { label: "Pending", value: requests?.filter(r => r.status === "Pending").length || 0, color: "text-yellow-400" },
          { label: "Approved", value: requests?.filter(r => r.status === "Approved").length || 0, color: "text-red-400" },
          { label: "Rejected", value: requests?.filter(r => r.status === "Rejected").length || 0, color: "text-green-400" },
        ].map((s, i) => (
          <div key={s.label} className={`px-6 py-5 ${i > 0 ? "border-l border-white/[0.055]" : ""}`}>
            <RL>{s.label}</RL>
            <p className={`text-2xl font-mono font-bold mt-2 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>
      <Hr />

      {/* Filter tabs */}
      <div className="flex border-b border-white/[0.055]">
        {["All", "Pending", "Approved", "Rejected"].map(s => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={cn("px-6 py-4 text-[10px] font-mono tracking-widest uppercase border-b-2 transition-colors flex items-center gap-2",
              filterStatus === s ? "text-white border-white/40" : "text-white/20 border-transparent hover:text-white/50"
            )}
          >
            {s}
            {s === "Pending" && (requests?.filter(r => r.status === "Pending").length || 0) > 0 && (
              <span className="text-yellow-400 text-[9px]">({requests?.filter(r => r.status === "Pending").length})</span>
            )}
          </button>
        ))}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <p className="text-[11px] font-mono text-white/15">No deletion requests match the current filter.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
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
                    "border-b border-white/[0.03] hover:bg-white/[0.015] transition-colors cursor-pointer",
                    selected?.id === r.id ? "bg-white/[0.02] border-l-2 border-l-white/20" : ""
                  )}
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 bg-red-500/10 border border-red-500/15 flex items-center justify-center text-[9px] font-mono text-red-400/50 shrink-0">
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
                      <button onClick={() => setSelected(r)} className="px-2 py-1 text-[10px] font-mono text-white/25 border border-white/[0.06] hover:text-white/60 hover:border-white/15 transition-colors">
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

      {/* Detail Panel */}
      <AnimatePresence>
        {selected && (
          <>
            <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelected(null)} className="fixed inset-0 bg-black/40 z-40" />
            <DetailPanel key={selected.id} request={selected} onClose={() => setSelected(null)} onAction={handleAction} />
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
