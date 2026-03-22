import { useState } from "react";
import { useAllWithdrawals, useUpdateWithdrawalStatus } from "@/hooks/use-dashboard-data";
import { cn, formatCurrency } from "@/lib/utils";
import { Search, Check, X, Send, Eye, Copy, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { WithdrawalRecord, WithdrawalStatus } from "@/lib/fake-data";
import { AnimatePresence, motion as m } from "framer-motion";

const RL = ({ children }: { children: React.ReactNode }) => (
  <span className="text-[9px] font-mono tracking-[0.28em] text-white/20 uppercase select-none">{children}</span>
);
const Hr = () => <div className="w-full h-px bg-white/[0.055]" />;

const cryptoColor: Record<string, string> = { BTC: "text-orange-400", ETH: "text-blue-400", LTC: "text-white/50", USDT: "text-green-400" };

const statusColor: Record<string, string> = {
  Sent: "text-green-400", Approved: "text-green-400/70", Rejected: "text-red-400",
  Cancelled: "text-red-400/60", "Under Review": "text-yellow-400", Submitted: "text-yellow-400", Pending: "text-yellow-400",
};

function DetailPanel({ w, onClose, onAction }: {
  w: WithdrawalRecord;
  onClose: () => void;
  onAction: (id: string, status: "Approved" | "Rejected" | "Sent" | "Under Review", note?: string) => void;
}) {
  const [note, setNote] = useState(w.adminNote || "");
  const [isPending, setIsPending] = useState(false);
  const { toast } = useToast();

  const copy = (text: string, label: string) => { navigator.clipboard.writeText(text); toast({ title: `${label} copied` }); };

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
      initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }}
      className="fixed inset-y-0 right-0 z-50 w-full max-w-[420px] bg-[#07080D] border-l border-white/[0.07] flex flex-col"
    >
      {/* Panel header */}
      <div className="px-6 py-5 border-b border-white/[0.055] flex items-center justify-between">
        <div>
          <p className="font-mono text-sm text-white">{w.id}</p>
          <p className="text-[10px] font-mono text-white/25 mt-0.5">{w.userName} · {w.date}</p>
        </div>
        <button onClick={onClose} className="text-white/20 hover:text-white/60 transition-colors"><X size={16} /></button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Status */}
        <div className="px-6 py-4 border-b border-white/[0.04]">
          <div className="flex items-center gap-2">
            <div className={cn("w-1.5 h-1.5 rounded-full", w.status === "Sent" || w.status === "Approved" ? "bg-green-400" : w.status === "Rejected" || w.status === "Cancelled" ? "bg-red-400" : "bg-yellow-400")} />
            <span className={cn("text-sm font-mono", statusColor[w.status] || "text-white/40")}>{w.status}</span>
          </div>
        </div>

        {/* Transaction Details */}
        <div className="px-6 py-5 border-b border-white/[0.04]">
          <RL>Transaction Details</RL>
          <div className="mt-3 space-y-0">
            {[
              { label: "Amount requested", value: formatCurrency(w.amount) },
              { label: "Network fee", value: `−${formatCurrency(w.networkFee)}` },
              { label: "Final amount", value: formatCurrency(w.finalAmount), bold: true },
              { label: "Cryptocurrency", value: w.method },
              { label: "Processed date", value: w.processedDate || "Pending" },
            ].map(r => (
              <div key={r.label} className="flex justify-between py-2.5 border-b border-white/[0.04] last:border-0">
                <span className="text-[11px] text-white/30">{r.label}</span>
                <span className={cn("text-sm font-mono", r.bold ? "text-white font-bold" : "text-white/60")}>{r.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Wallet */}
        <div className="px-6 py-5 border-b border-white/[0.04]">
          <RL>Wallet Address</RL>
          <div className="flex items-center gap-2 mt-3 border border-white/[0.06] px-3 py-2.5">
            <code className="text-[11px] text-white/50 font-mono flex-1 break-all">{w.wallet}</code>
            <button onClick={() => copy(w.wallet, "Wallet")} className="text-white/15 hover:text-white/50 transition-colors shrink-0"><Copy size={12} /></button>
          </div>
        </div>

        {w.txHash && (
          <div className="px-6 py-5 border-b border-white/[0.04]">
            <RL>Transaction Hash</RL>
            <div className="flex items-center gap-2 mt-3 border border-white/[0.06] px-3 py-2.5">
              <code className="text-[11px] text-green-400/60 font-mono flex-1 break-all">{w.txHash}</code>
              <button onClick={() => copy(w.txHash!, "TX Hash")} className="text-white/15 hover:text-white/50 transition-colors shrink-0"><Copy size={12} /></button>
            </div>
          </div>
        )}

        {w.notes && (
          <div className="px-6 py-5 border-b border-white/[0.04]">
            <RL>User Notes</RL>
            <p className="text-[11px] text-white/35 mt-3 italic">"{w.notes}"</p>
          </div>
        )}

        {/* Admin Note */}
        <div className="px-6 py-5 border-b border-white/[0.04]">
          <RL>Admin Note</RL>
          <textarea
            value={note} onChange={e => setNote(e.target.value)}
            placeholder="Add a note visible to the user..."
            className="w-full mt-3 bg-transparent border-b border-white/[0.08] py-2 text-sm text-white placeholder:text-white/15 focus:outline-none focus:border-white/25 resize-none transition-colors"
            rows={3}
          />
        </div>

        {/* Actions */}
        <div className="px-6 py-5">
          <RL>Actions</RL>
          <div className="mt-3 space-y-2">
            {canReview && (
              <button onClick={() => handle("Under Review")} disabled={isPending} className="w-full flex items-center gap-2 px-4 py-3 border border-white/[0.06] text-white/40 hover:text-blue-400 hover:border-blue-400/20 text-[11px] font-mono transition-colors">
                <Eye size={13} /> Mark as Under Review
              </button>
            )}
            {canApprove && (
              <button onClick={() => handle("Approved")} disabled={isPending} className="w-full flex items-center gap-2 px-4 py-3 border border-white/[0.06] text-white/40 hover:text-green-400 hover:border-green-400/20 text-[11px] font-mono transition-colors">
                <Check size={13} /> Approve Withdrawal
              </button>
            )}
            {canSend && (
              <button onClick={() => handle("Sent")} disabled={isPending} className="w-full flex items-center gap-2 px-4 py-3 border border-white/[0.06] text-white/40 hover:text-white hover:border-white/20 text-[11px] font-mono transition-colors">
                <Send size={13} /> Mark as Sent
              </button>
            )}
            {canReject && (
              <button onClick={() => handle("Rejected")} disabled={isPending} className="w-full flex items-center gap-2 px-4 py-3 border border-white/[0.06] text-white/40 hover:text-red-400 hover:border-red-400/20 text-[11px] font-mono transition-colors">
                <XCircle size={13} /> Reject Withdrawal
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

  if (isLoading) return (
    <div className="flex items-center justify-center h-[60vh]">
      <div className="w-5 h-5 border-2 border-white/20 border-t-white/60 rounded-full animate-spin" />
    </div>
  );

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
        toast({ title: `Withdrawal ${status}`, description: `Request marked as ${status.toLowerCase()}.`, variant: status === "Rejected" ? "destructive" : "default" });
        setSelected(null);
      }
    });
  };

  const pending = (withdrawals || []).filter(w => ["Submitted", "Under Review"].includes(w.status)).length;
  const totalPendingValue = (withdrawals || []).filter(w => ["Submitted", "Under Review"].includes(w.status)).reduce((s, w) => s + w.amount, 0);
  const awaitingSend = (withdrawals || []).filter(w => w.status === "Approved").length;

  return (
    <div className="pb-16">
      {/* Header */}
      <div className="px-6 pt-8 pb-6">
        <RL>Admin Terminal</RL>
        <h1 className="text-2xl font-bold text-white mt-2 tracking-tight">Withdrawal Requests</h1>
        <p className="text-[11px] text-white/25 mt-1">Review and process all user crypto withdrawal requests.</p>
      </div>
      <Hr />

      {/* Stats strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4">
        {[
          { label: "Awaiting Review", value: pending, color: "text-yellow-400" },
          { label: "Awaiting Send", value: awaitingSend, color: "text-white" },
          { label: "Pending Value", value: `$${totalPendingValue.toLocaleString()}`, color: "text-white" },
          { label: "Total Shown", value: filtered.length, color: "text-white/40" },
        ].map((s, i) => (
          <div key={s.label} className={`px-6 py-5 ${i > 0 ? "border-l border-white/[0.055]" : ""}`}>
            <RL>{s.label}</RL>
            <p className={`text-2xl font-mono font-bold mt-2 ${s.color}`}>{s.value}</p>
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
            placeholder="Search by user, email or ID..."
            className="w-full pl-5 pr-4 py-2 bg-transparent border-b border-white/[0.08] text-sm text-white placeholder:text-white/15 focus:outline-none focus:border-white/25 transition-colors"
          />
        </div>
        <div className="flex gap-1 flex-wrap">
          {["All", "Submitted", "Under Review", "Approved", "Sent", "Rejected"].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={cn("px-3 py-1.5 text-[10px] font-mono tracking-widest uppercase transition-colors border-b",
                filterStatus === s ? "text-white border-white/40" : "text-white/20 hover:text-white/50 border-transparent"
              )}>
              {s}
            </button>
          ))}
        </div>
        <div className="flex gap-1">
          {["All", "BTC", "ETH", "LTC", "USDT"].map(m => (
            <button key={m} onClick={() => setFilterMethod(m)}
              className={cn("px-3 py-1.5 text-[10px] font-mono tracking-widest uppercase transition-colors border-b",
                filterMethod === m ? "text-white border-white/40" : "text-white/20 hover:text-white/50 border-transparent"
              )}>
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-white/[0.055]">
              {["ID", "User", "Date", "Crypto", "Amount", "Status", "Actions", ""].map(h => (
                <th key={h} className="px-5 py-3 text-left"><RL>{h}</RL></th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(w => (
              <tr key={w.id} className="border-b border-white/[0.03] hover:bg-white/[0.015] transition-colors">
                <td className="px-5 py-4 font-mono text-xs text-white/40">{w.id}</td>
                <td className="px-5 py-4">
                  <p className="text-sm text-white/80">{w.userName}</p>
                  <p className="text-[10px] font-mono text-white/25">{w.userEmail}</p>
                </td>
                <td className="px-5 py-4 font-mono text-xs text-white/30 whitespace-nowrap">{w.date}</td>
                <td className="px-5 py-4">
                  <span className={cn("font-mono text-sm font-bold", cryptoColor[w.method] || "text-white/50")}>{w.method}</span>
                </td>
                <td className="px-5 py-4 font-mono text-sm text-white/80 whitespace-nowrap">{formatCurrency(w.amount)}</td>
                <td className="px-5 py-4">
                  <span className={cn("text-xs font-mono", statusColor[w.status] || "text-white/30")}>{w.status}</span>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-1">
                    {["Submitted", "Under Review"].includes(w.status) && (
                      <button onClick={() => handleAction(w.id, "Approved")} className="p-1 text-white/20 hover:text-green-400 transition-colors" title="Approve"><Check size={13} /></button>
                    )}
                    {w.status === "Approved" && (
                      <button onClick={() => handleAction(w.id, "Sent")} className="p-1 text-white/20 hover:text-white/60 transition-colors" title="Mark Sent"><Send size={13} /></button>
                    )}
                    {["Submitted", "Under Review", "Approved"].includes(w.status) && (
                      <button onClick={() => handleAction(w.id, "Rejected")} className="p-1 text-white/20 hover:text-red-400 transition-colors" title="Reject"><X size={13} /></button>
                    )}
                  </div>
                </td>
                <td className="px-5 py-4">
                  <button
                    onClick={() => setSelected(selected?.id === w.id ? null : w)}
                    className={cn("text-[10px] font-mono px-2 py-1 border transition-colors",
                      selected?.id === w.id ? "border-white/20 text-white/60" : "border-white/[0.06] text-white/20 hover:text-white/50 hover:border-white/15"
                    )}
                  >
                    Details
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={8} className="px-5 py-12 text-center text-[11px] font-mono text-white/15">No withdrawals found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Detail Panel */}
      <AnimatePresence>
        {selected && (
          <>
            <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelected(null)} className="fixed inset-0 bg-black/40 z-40" />
            <DetailPanel w={selected} onClose={() => setSelected(null)} onAction={handleAction} />
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
