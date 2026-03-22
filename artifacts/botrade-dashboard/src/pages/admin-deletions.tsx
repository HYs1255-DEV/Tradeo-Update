import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDeletionRequests, useUpdateDeletionStatus } from "@/hooks/use-dashboard-data";
import { Card, Badge, Button } from "@/components/ui/core";
import { cn } from "@/lib/utils";
import { Trash2, Check, X, ShieldCheck, ChevronDown, AlertTriangle, Clock, CheckCircle2, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { DeletionRequest } from "@/lib/fake-data";

const cv = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const iv = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } } };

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
    { step: request.status === "Approved" ? "Approved for Deletion" : request.status === "Rejected" ? "Request Rejected" : "Decision Pending", done: request.status !== "Pending", date: request.requestDate },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="w-full lg:w-[400px] shrink-0"
    >
      <Card className={cn("p-5 flex flex-col gap-5 sticky top-4", request.status === "Approved" ? "border-red-500/25" : request.status === "Rejected" ? "border-green-500/20" : "border-yellow-500/15")}>
        {/* User info header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400 text-sm font-bold shrink-0">
              {initials}
            </div>
            <div>
              <p className="font-bold text-white">{request.userName}</p>
              <p className="text-xs text-muted-foreground">{request.userEmail}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-white transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Status + key info */}
        <div className="space-y-2 text-sm">
          {[
            { label: "Status", value: <Badge variant={request.status === "Approved" ? "destructive" : request.status === "Rejected" ? "success" : "pending"}>{request.status}</Badge> },
            { label: "Request Date", value: <span className="text-white">{request.requestDate}</span> },
            { label: "Request Type", value: <span className="text-red-400 font-medium">Account Deletion</span> },
          ].map(r => (
            <div key={r.label} className="flex justify-between items-center py-2 border-b border-white/5">
              <span className="text-muted-foreground">{r.label}</span>
              {r.value}
            </div>
          ))}
        </div>

        {/* Reason */}
        {request.reason && (
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Reason Given</p>
            <div className="bg-white/[0.03] border border-white/8 rounded-lg p-3">
              <p className="text-sm text-muted-foreground italic">"{request.reason}"</p>
            </div>
          </div>
        )}

        {/* Timeline */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Timeline</p>
          <div className="space-y-3">
            {timeline.map((t, i) => (
              <div key={t.step} className="flex items-start gap-3">
                <div className="flex flex-col items-center">
                  <div className={cn(
                    "w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0",
                    !t.done ? "bg-white/5 border-white/15" :
                    (request.status === "Approved" && i === 2) ? "bg-red-500/20 border-red-500/50" :
                    (request.status === "Rejected" && i === 2) ? "bg-green-500/20 border-green-500/50" :
                    "bg-primary/20 border-primary/50"
                  )}>
                    {!t.done ? <Clock size={11} className="text-muted-foreground" /> :
                     (request.status === "Approved" && i === 2) ? <Trash2 size={11} className="text-red-400" /> :
                     (request.status === "Rejected" && i === 2) ? <XCircle size={11} className="text-green-400" /> :
                     <CheckCircle2 size={11} className="text-primary" />}
                  </div>
                  {i < timeline.length - 1 && <div className={cn("w-px h-6 mt-1", t.done ? "bg-primary/30" : "bg-white/10")} />}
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
        {request.status === "Pending" && (
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Admin Note (optional)</p>
            <textarea
              value={adminNote}
              onChange={e => setAdminNote(e.target.value)}
              placeholder="Add a note for this decision..."
              rows={2}
              className="w-full px-3 py-2 bg-white/[0.04] border border-white/10 rounded-lg text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/40 resize-none transition-colors"
            />
          </div>
        )}

        {request.adminNote && request.status !== "Pending" && (
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Admin Note</p>
            <div className="bg-blue-500/5 border border-blue-500/15 rounded-lg p-3">
              <p className="text-sm text-blue-300 italic">"{request.adminNote}"</p>
            </div>
          </div>
        )}

        {/* Actions */}
        {request.status === "Pending" && (
          <div className="space-y-2 pt-1">
            {confirming === "Approved" ? (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle size={14} className="text-red-400" />
                  <p className="text-sm font-semibold text-red-400">Confirm account deletion approval?</p>
                </div>
                <p className="text-xs text-muted-foreground">This will notify the user that their account is approved for deletion. This action cannot be undone.</p>
                <div className="flex gap-2">
                  <button onClick={() => handleAction("Approved")} disabled={updateStatus.isPending} className="flex-1 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-xs font-medium transition-colors disabled:opacity-50">
                    {updateStatus.isPending ? "Processing..." : "Yes, Approve"}
                  </button>
                  <button onClick={() => setConfirming(null)} className="flex-1 py-2 bg-white/5 hover:bg-white/10 text-muted-foreground rounded-lg text-xs font-medium transition-colors">Cancel</button>
                </div>
              </div>
            ) : confirming === "Rejected" ? (
              <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4 space-y-3">
                <p className="text-sm font-semibold text-green-400">Confirm rejection of this request?</p>
                <div className="flex gap-2">
                  <button onClick={() => handleAction("Rejected")} disabled={updateStatus.isPending} className="flex-1 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg text-xs font-medium transition-colors disabled:opacity-50">
                    {updateStatus.isPending ? "Processing..." : "Yes, Reject"}
                  </button>
                  <button onClick={() => setConfirming(null)} className="flex-1 py-2 bg-white/5 hover:bg-white/10 text-muted-foreground rounded-lg text-xs font-medium transition-colors">Cancel</button>
                </div>
              </div>
            ) : (
              <>
                <button
                  onClick={() => setConfirming("Rejected")}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-green-500/10 hover:bg-green-500/15 border border-green-500/20 text-green-400 rounded-lg text-sm font-medium transition-colors"
                >
                  <X size={15} /> Reject Request
                </button>
                <button
                  onClick={() => setConfirming("Approved")}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-red-500/10 hover:bg-red-500/15 border border-red-500/20 text-red-400 rounded-lg text-sm font-medium transition-colors"
                >
                  <Check size={15} /> Approve Deletion
                </button>
              </>
            )}
          </div>
        )}

        {/* Post-decision state */}
        {request.status === "Approved" && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 flex gap-2 items-center">
            <Trash2 size={14} className="text-red-400 shrink-0" />
            <p className="text-xs text-red-400">Deletion approved. User has been notified.</p>
          </div>
        )}
        {request.status === "Rejected" && (
          <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3 flex gap-2 items-center">
            <ShieldCheck size={14} className="text-green-400 shrink-0" />
            <p className="text-xs text-green-400">Request rejected. Account remains active. User has been notified.</p>
          </div>
        )}
      </Card>
    </motion.div>
  );
}

export default function AdminDeletions() {
  const { data: requests, isLoading } = useDeletionRequests();
  const updateStatus = useUpdateDeletionStatus();
  const { toast } = useToast();
  const [filterStatus, setFilterStatus] = useState("All");
  const [selected, setSelected] = useState<DeletionRequest | null>(null);

  if (isLoading) return <div className="flex items-center justify-center h-[60vh]"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  const filtered = (requests || []).filter(r => filterStatus === "All" || r.status === filterStatus);

  const handleAction = (id: string, status: "Approved" | "Rejected", adminNote: string) => {
    updateStatus.mutate({ id, status, adminNote }, {
      onSuccess: (updated) => {
        toast({
          title: `Deletion Request ${status}`,
          description: status === "Approved"
            ? "The user will be notified that their account is approved for deletion."
            : "The request has been rejected. The account remains active.",
          variant: status === "Approved" ? "destructive" : "default"
        });
        if (selected?.id === id) setSelected(prev => prev ? { ...prev, status, adminNote } : null);
      }
    });
  };

  return (
    <motion.div variants={cv} initial="hidden" animate="show" className="space-y-8 pb-12 max-w-7xl mx-auto">
      <div>
        <p className="text-[10px] font-mono tracking-[0.2em] text-primary/50 uppercase mb-2">Admin Terminal</p>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">Deletion Requests</h1>
        <p className="text-sm text-muted-foreground/60 mt-1">Review and manage user account deletion requests.</p>
      </div>

      {/* Stats */}
      <motion.div variants={iv} className="grid grid-cols-3 gap-4">
        {[
          { label: "Pending", value: requests?.filter(r => r.status === "Pending").length || 0, color: "text-yellow-400" },
          { label: "Approved", value: requests?.filter(r => r.status === "Approved").length || 0, color: "text-red-400" },
          { label: "Rejected", value: requests?.filter(r => r.status === "Rejected").length || 0, color: "text-green-400" },
        ].map(s => (
          <Card key={s.label} className="p-4">
            <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
            <p className={cn("text-2xl font-display font-bold", s.color)}>{s.value}</p>
          </Card>
        ))}
      </motion.div>

      {/* Filter tabs */}
      <motion.div variants={iv} className="flex gap-2 flex-wrap">
        {["All", "Pending", "Approved", "Rejected"].map(s => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-medium transition-all border",
              filterStatus === s ? "bg-primary/15 text-primary border-primary/30" : "text-muted-foreground border-white/8 hover:text-white hover:border-white/15"
            )}
          >
            {s}
            {s === "Pending" && (requests?.filter(r => r.status === "Pending").length || 0) > 0 && (
              <span className="ml-1.5 bg-yellow-500/20 text-yellow-400 text-[10px] px-1.5 rounded-full">
                {requests?.filter(r => r.status === "Pending").length}
              </span>
            )}
          </button>
        ))}
      </motion.div>

      <div className="flex gap-6 items-start">
        {/* Table */}
        <motion.div variants={iv} className="flex-1 min-w-0">
          <Card className="overflow-hidden">
            {filtered.length === 0 ? (
              <div className="p-12 text-center">
                <Trash2 size={28} className="mx-auto mb-3 text-muted-foreground opacity-30" />
                <p className="text-white font-medium mb-1">No deletion requests</p>
                <p className="text-muted-foreground text-sm">No requests match the current filter.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs uppercase text-muted-foreground bg-white/[0.02] border-b border-white/5">
                    <tr>
                      <th className="px-5 py-4 font-medium">User</th>
                      <th className="px-5 py-4 font-medium">Date</th>
                      <th className="px-5 py-4 font-medium">Status</th>
                      <th className="px-5 py-4 font-medium">Reason</th>
                      <th className="px-5 py-4 font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filtered.map(r => (
                      <tr
                        key={r.id}
                        onClick={() => setSelected(selected?.id === r.id ? null : r)}
                        className={cn(
                          "hover:bg-white/[0.025] transition-colors cursor-pointer",
                          selected?.id === r.id ? "bg-primary/[0.04] border-l-2 border-l-primary" : ""
                        )}
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400 text-xs font-bold shrink-0">
                              {r.userName.split(" ").map(n => n[0]).join("").substring(0, 2)}
                            </div>
                            <div>
                              <p className="font-semibold text-white text-xs">{r.userName}</p>
                              <p className="text-muted-foreground text-[11px]">{r.userEmail}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-muted-foreground whitespace-nowrap">{r.requestDate}</td>
                        <td className="px-5 py-4">
                          <Badge variant={r.status === "Approved" ? "destructive" : r.status === "Rejected" ? "success" : "pending"}>{r.status}</Badge>
                        </td>
                        <td className="px-5 py-4 text-muted-foreground text-xs max-w-[180px]">
                          {r.reason ? <span className="italic truncate block">"{r.reason}"</span> : <span className="opacity-40">—</span>}
                        </td>
                        <td className="px-5 py-4">
                          {r.status === "Pending" ? (
                            <div className="flex gap-1.5" onClick={e => e.stopPropagation()}>
                              <button
                                onClick={() => { setSelected(r); }}
                                className="px-2.5 py-1.5 bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-white rounded-lg text-xs transition-colors"
                              >
                                Review
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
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
            <DetailPanel
              key={selected.id}
              request={selected}
              onClose={() => setSelected(null)}
              onAction={handleAction}
            />
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
