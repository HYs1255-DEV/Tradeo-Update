import { useState } from "react";
import { motion } from "framer-motion";
import { useAllWithdrawals, useUpdateWithdrawalStatus } from "@/hooks/use-dashboard-data";
import { Card, Badge, Button } from "@/components/ui/core";
import { cn, formatCurrency } from "@/lib/utils";
import { ArrowDownCircle, Search, Check, X, Info, Send, Eye, ChevronRight, Copy, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { WithdrawalRecord, WithdrawalStatus } from "@/lib/fake-data";
import { AnimatePresence, motion as m } from "framer-motion";

const cv = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const iv = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } } };
const cryptoColor: Record<string, string> = { BTC: "text-orange-400", ETH: "text-blue-400", LTC: "text-gray-300", USDT: "text-green-400" };

function statusVariant(s: WithdrawalStatus) {
  if (s === "Sent") return "success";
  if (s === "Approved") return "approved";
  if (s === "Rejected" || s === "Cancelled") return "destructive";
  if (s === "Under Review") return "pending";
  if (s === "Submitted") return "info";
  return "pending";
}

function DetailDrawer({ w, onClose, onAction }: {
  w: WithdrawalRecord;
  onClose: () => void;
  onAction: (id: string, status: "Approved" | "Rejected" | "Sent" | "Under Review", note?: string) => void;
}) {
  const [note, setNote] = useState(w.adminNote || "");
  const [isPending, setIsPending] = useState(false);
  const { toast } = useToast();

  const copy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: `${label} copied` });
  };

  const handle = async (status: "Approved" | "Rejected" | "Sent" | "Under Review") => {
    setIsPending(true);
    onAction(w.id, status, note);
    setTimeout(() => { setIsPending(false); onClose(); }, 600);
  };

  const canApprove = ["Submitted", "Under Review"].includes(w.status);
  const canSend = w.status === "Approved";
  const canReject = ["Submitted", "Under Review", "Approved"].includes(w.status);
  const canReview = w.status === "Submitted";

  return (
    <m.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      className="fixed inset-y-0 right-0 z-50 w-full max-w-md flex flex-col"
    >
      <div className="flex-1 bg-sidebar border-l border-white/8 overflow-y-auto flex flex-col">
        <div className="p-5 border-b border-white/5 flex items-center justify-between sticky top-0 bg-sidebar z-10">
          <div>
            <h3 className="text-white font-bold font-display">{w.id}</h3>
            <p className="text-xs text-muted-foreground">{w.userName} · {w.date}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-white transition-colors"><X size={18} /></button>
        </div>

        <div className="p-5 space-y-5 flex-1">
          <div className="flex items-center gap-3">
            <Badge variant={statusVariant(w.status)} className="text-sm px-3 py-1">{w.status}</Badge>
          </div>

          <div className="space-y-2 text-sm">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Transaction Details</p>
            {[
              { label: "Amount requested", value: formatCurrency(w.amount) },
              { label: "Network fee", value: `−${formatCurrency(w.networkFee)}` },
              { label: "Final amount", value: formatCurrency(w.finalAmount), highlight: true },
              { label: "Cryptocurrency", value: w.method },
              { label: "Processed date", value: w.processedDate || "Pending" },
            ].map(r => (
              <div key={r.label} className="flex justify-between py-2 border-b border-white/5 last:border-0">
                <span className="text-muted-foreground">{r.label}</span>
                <span className={cn("font-semibold", r.highlight ? "text-primary" : "text-white")}>{r.value}</span>
              </div>
            ))}
          </div>

          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Wallet Address</p>
            <div className="flex items-center gap-2 bg-white/[0.03] border border-white/8 rounded-lg px-3 py-2.5">
              <code className="text-xs text-white font-mono flex-1 break-all">{w.wallet}</code>
              <button onClick={() => copy(w.wallet, "Wallet")} className="p-1 hover:text-primary text-muted-foreground transition-colors shrink-0"><Copy size={13} /></button>
            </div>
          </div>

          {w.txHash && (
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Transaction Hash</p>
              <div className="flex items-center gap-2 bg-white/[0.03] border border-white/8 rounded-lg px-3 py-2.5">
                <code className="text-xs text-green-400 font-mono flex-1 break-all">{w.txHash}</code>
                <button onClick={() => copy(w.txHash!, "TX Hash")} className="p-1 hover:text-primary text-muted-foreground transition-colors shrink-0"><Copy size={13} /></button>
              </div>
            </div>
          )}

          {w.notes && (
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">User Notes</p>
              <div className="bg-white/[0.03] border border-white/8 rounded-lg px-3 py-3 text-sm text-muted-foreground italic">{w.notes}</div>
            </div>
          )}

          {/* Admin Note */}
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Admin Note</p>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Add a note visible to the user..."
              className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 resize-none"
              rows={3}
            />
          </div>

          {/* Actions */}
          <div className="space-y-2 pt-2">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Actions</p>
            {canReview && (
              <button onClick={() => handle("Under Review")} disabled={isPending} className="w-full flex items-center gap-2 px-4 py-3 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 transition-colors text-sm font-medium">
                <Eye size={15} /> Mark as Under Review
              </button>
            )}
            {canApprove && (
              <button onClick={() => handle("Approved")} disabled={isPending} className="w-full flex items-center gap-2 px-4 py-3 rounded-lg bg-green-500/10 hover:bg-green-500/20 text-green-400 transition-colors text-sm font-medium">
                <Check size={15} /> Approve Withdrawal
              </button>
            )}
            {canSend && (
              <button onClick={() => handle("Sent")} disabled={isPending} className="w-full flex items-center gap-2 px-4 py-3 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary transition-colors text-sm font-medium">
                <Send size={15} /> Mark as Sent (Generate TX Hash)
              </button>
            )}
            {canReject && (
              <button onClick={() => handle("Rejected")} disabled={isPending} className="w-full flex items-center gap-2 px-4 py-3 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors text-sm font-medium">
                <XCircle size={15} /> Reject Withdrawal
              </button>
            )}
          </div>
        </div>
      </div>
    </m.div>
  );
}

export default function AdminWithdrawals() {
  const { data: withdrawals, isLoading } = useAllWithdrawals();
  const updateStatus = useUpdateWithdrawalStatus();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterMethod, setFilterMethod] = useState("All");
  const [selected, setSelected] = useState<WithdrawalRecord | null>(null);

  if (isLoading) return <div className="flex items-center justify-center h-[60vh]"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  const filtered = (withdrawals || []).filter(w => {
    const matchSearch = w.userName.toLowerCase().includes(search.toLowerCase()) ||
      w.userEmail.toLowerCase().includes(search.toLowerCase()) ||
      w.id.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "All" || w.status === filterStatus;
    const matchMethod = filterMethod === "All" || w.method === filterMethod;
    return matchSearch && matchStatus && matchMethod;
  });

  const handleAction = (id: string, status: "Approved" | "Rejected" | "Sent" | "Under Review", adminNote?: string) => {
    updateStatus.mutate({ id, status, adminNote }, {
      onSuccess: () => {
        toast({
          title: `Withdrawal ${status}`,
          description: `Request has been marked as ${status.toLowerCase()}.`,
          variant: status === "Rejected" ? "destructive" : "default",
        });
        setSelected(null);
      }
    });
  };

  const pending = (withdrawals || []).filter(w => ["Submitted", "Under Review"].includes(w.status)).length;
  const totalPendingValue = (withdrawals || []).filter(w => ["Submitted", "Under Review"].includes(w.status)).reduce((s, w) => s + w.amount, 0);
  const awaitingSend = (withdrawals || []).filter(w => w.status === "Approved").length;

  const allStatuses = ["All", "Submitted", "Under Review", "Approved", "Sent", "Rejected"];

  return (
    <motion.div variants={cv} initial="hidden" animate="show" className="space-y-8 pb-12 max-w-7xl mx-auto">
      <div>
        <p className="text-[10px] font-mono tracking-[0.2em] text-primary/50 uppercase mb-2">Admin Terminal</p>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">Withdrawal Requests</h1>
        <p className="text-sm text-muted-foreground/60 mt-1">Review and process all user crypto withdrawal requests.</p>
      </div>

      <motion.div variants={iv} className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Awaiting Review", value: pending, color: "text-yellow-400" },
          { label: "Awaiting Send", value: awaitingSend, color: "text-primary" },
          { label: "Pending Value", value: `$${totalPendingValue.toLocaleString()}`, color: "text-white" },
          { label: "Total Requests", value: filtered.length, color: "text-muted-foreground" },
        ].map(s => (
          <Card key={s.label} className="p-4">
            <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
            <p className={cn("text-2xl font-display font-bold", s.color)}>{s.value}</p>
          </Card>
        ))}
      </motion.div>

      <motion.div variants={iv} className="flex flex-col sm:flex-row gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by user, email or ID..." className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {allStatuses.map(s => (
            <button key={s} onClick={() => setFilterStatus(s)} className={cn("px-3 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap", filterStatus === s ? "bg-primary text-white" : "bg-white/5 text-muted-foreground hover:text-white")}>{s}</button>
          ))}
        </div>
        <div className="flex gap-2">
          {["All", "BTC", "ETH", "LTC", "USDT"].map(m => (
            <button key={m} onClick={() => setFilterMethod(m)} className={cn("px-3 py-2 rounded-lg text-xs font-medium transition-all", filterMethod === m ? "bg-primary/20 text-primary border border-primary/30" : "bg-white/5 text-muted-foreground hover:text-white")}>{m}</button>
          ))}
        </div>
      </motion.div>

      <motion.div variants={iv}>
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-muted-foreground bg-white/[0.02] border-b border-white/5">
                <tr>
                  <th className="px-5 py-4 font-medium">ID</th>
                  <th className="px-5 py-4 font-medium">User</th>
                  <th className="px-5 py-4 font-medium">Date</th>
                  <th className="px-5 py-4 font-medium">Crypto</th>
                  <th className="px-5 py-4 font-medium">Amount</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Quick Actions</th>
                  <th className="px-5 py-4 font-medium text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map(w => (
                  <tr key={w.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-5 py-4 font-mono text-xs text-primary font-semibold">{w.id}</td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-white">{w.userName}</p>
                      <p className="text-xs text-muted-foreground">{w.userEmail}</p>
                    </td>
                    <td className="px-5 py-4 text-muted-foreground whitespace-nowrap text-xs">{w.date}</td>
                    <td className="px-5 py-4 font-bold"><span className={cryptoColor[w.method] || "text-white"}>{w.method}</span></td>
                    <td className="px-5 py-4 text-white font-semibold whitespace-nowrap">{formatCurrency(w.amount)}</td>
                    <td className="px-5 py-4"><Badge variant={statusVariant(w.status)}>{w.status}</Badge></td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1">
                        {["Submitted", "Under Review"].includes(w.status) && (
                          <button onClick={() => handleAction(w.id, "Approved")} className="p-1.5 rounded-lg bg-green-500/10 hover:bg-green-500/20 text-green-400 transition-colors" title="Approve"><Check size={13} /></button>
                        )}
                        {w.status === "Approved" && (
                          <button onClick={() => handleAction(w.id, "Sent")} className="p-1.5 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary transition-colors" title="Mark Sent"><Send size={13} /></button>
                        )}
                        {["Submitted", "Under Review", "Approved"].includes(w.status) && (
                          <button onClick={() => handleAction(w.id, "Rejected")} className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors" title="Reject"><X size={13} /></button>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button onClick={() => setSelected(w)} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-white transition-colors">
                        <ChevronRight size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </motion.div>

      <AnimatePresence>
        {selected && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelected(null)} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40" />
            <DetailDrawer w={selected} onClose={() => setSelected(null)} onAction={handleAction} />
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
