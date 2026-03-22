import { useState } from "react";
import {
  useAllBotRequests, useUpdateBotRequestStatus,
  useAllPaymentRequests, useGeneratePaymentRequest, useUpdatePaymentStatus,
  useAvailableBots,
} from "@/hooks/use-dashboard-data";
import { cn } from "@/lib/utils";
import { Search, Check, X, CreditCard, CheckCircle2, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const RL = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[9px] font-mono tracking-[0.28em] text-white/25 uppercase select-none">{children}</p>
);
const rise = (d = 0) => ({
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] as any, delay: d } },
});

const statusColor: Record<string, string> = {
  Pending: "text-yellow-400", Approved: "text-emerald-400", Rejected: "text-red-400", AwaitingPayment: "text-white/50",
};

type Tab = "requests" | "payments";

export default function AdminBotRequests() {
  const { data: requests, isLoading: reqLoading } = useAllBotRequests();
  const { data: payments, isLoading: payLoading } = useAllPaymentRequests();
  const { data: availableBots } = useAvailableBots();
  const updateStatus = useUpdateBotRequestStatus();
  const generatePayment = useGeneratePaymentRequest();
  const updatePayment = useUpdatePaymentStatus();
  const { toast } = useToast();

  const [tab, setTab] = useState<Tab>("requests");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterType, setFilterType] = useState("All");
  const [adminNote, setAdminNote] = useState<Record<string, string>>({});
  const [noteOpen, setNoteOpen] = useState<string | null>(null);
  const [payNoteOpen, setPayNoteOpen] = useState<string | null>(null);

  const isLoading = reqLoading || payLoading;

  if (isLoading) return (
    <div className="animate-pulse space-y-4 pb-12">
      <div className="glass-card h-12" />
      <div className="grid grid-cols-4 gap-3">{[0,1,2,3].map(i => <div key={i} className="stat-card h-20" />)}</div>
      <div className="glass-card h-64" />
    </div>
  );

  const filteredRequests = (requests || []).filter(r => {
    const matchSearch = r.userName.toLowerCase().includes(search.toLowerCase()) || r.botName.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "All" || r.status === filterStatus;
    const matchType = filterType === "All" || (filterType === "Access" ? (r.requestType === "access" || !r.requestType) : r.requestType === "instance");
    return matchSearch && matchStatus && matchType;
  });

  const filteredPayments = (payments || []).filter(p =>
    p.userName.toLowerCase().includes(search.toLowerCase()) || p.botName.toLowerCase().includes(search.toLowerCase())
  );

  const paymentRequestIds = new Set((payments || []).map(p => p.botRequestId));

  const handleApprove = (id: string, status: "AwaitingPayment" | "Rejected") => {
    updateStatus.mutate({ id, status, adminNote: adminNote[id] }, {
      onSuccess: () => {
        toast({ title: status === "AwaitingPayment" ? "Approved — Awaiting Payment" : "Rejected" });
        setNoteOpen(null);
      }
    });
  };

  const handleConfirmPayment = (id: string) => {
    updateStatus.mutate({ id, status: "Approved", adminNote: adminNote[id] }, {
      onSuccess: () => { toast({ title: "Payment Confirmed — Bot Activated" }); setNoteOpen(null); }
    });
  };

  const handleGeneratePayment = (req: NonNullable<typeof requests>[number]) => {
    const availBot = availableBots?.find(b => b.name === req.botName);
    const price = availBot?.monthlyPrice || 0;
    generatePayment.mutate({
      botRequestId: req.id, userId: req.userId,
      botName: req.botName, monthlyPrice: price, adminNote: adminNote[req.id],
    }, {
      onSuccess: () => { toast({ title: "Payment Request Generated" }); setPayNoteOpen(null); }
    });
  };

  const handleMarkPaymentReceived = (payId: string, botName: string) => {
    updatePayment.mutate({ id: payId, status: "PaymentReceived" }, {
      onSuccess: () => toast({ title: "Payment Confirmed", description: `${botName} activated.` })
    });
  };

  const pendingCount = (requests || []).filter(r => r.status === "Pending").length;
  const awaitingPaymentCount = (requests || []).filter(r => r.status === "AwaitingPayment").length;
  const approvedCount = (requests || []).filter(r => r.status === "Approved").length;

  return (
    <motion.div initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }} className="pb-16">
      {/* Header */}
      <motion.div variants={rise(0)} className="flex items-end justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Shield size={11} className="text-primary/70" />
            <RL>Admin Terminal</RL>
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight">Bot Requests</h1>
        </div>
        <p className="text-[9px] font-mono text-white/20">{(requests || []).length} total requests</p>
      </motion.div>

      {/* Stats */}
      <motion.div variants={rise(0.05)} className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Pending", value: pendingCount, color: pendingCount > 0 ? "text-yellow-400" : "text-white/40" },
          { label: "Approved", value: approvedCount, color: "text-emerald-400" },
          { label: "Awaiting Payment", value: awaitingPaymentCount, color: awaitingPaymentCount > 0 ? "text-white/80" : "text-white/40" },
          { label: "Total", value: (requests || []).length, color: "text-white/40" },
        ].map(s => (
          <div key={s.label} className="stat-card p-5">
            <RL>{s.label}</RL>
            <p className={cn("text-2xl font-mono font-bold mt-2 tabular-nums", s.color)}>{s.value}</p>
          </div>
        ))}
      </motion.div>

      {/* Tabs */}
      <motion.div variants={rise(0.08)}>
        <div className="flex border-b border-white/[0.055] mb-4">
          {[{ id: "requests" as Tab, label: "Access & Instance Requests" }, { id: "payments" as Tab, label: "Payment Requests" }].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={cn("px-5 py-3.5 text-[10px] font-mono tracking-[0.2em] uppercase border-b-[1.5px] -mb-px transition-colors",
                tab === t.id ? "text-primary border-primary" : "text-white/20 border-transparent hover:text-white/50"
              )}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4 flex-wrap">
          <div className="relative max-w-xs">
            <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by user or bot..." className="input-dark pl-8" />
          </div>
          {tab === "requests" && (
            <>
              <div className="flex gap-2 flex-wrap">
                {["All", "Pending", "AwaitingPayment", "Approved", "Rejected"].map(s => (
                  <button key={s} onClick={() => setFilterStatus(s)} className={cn("chip-filter", filterStatus === s && "chip-active")}>
                    {s === "AwaitingPayment" ? "Awaiting" : s}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                {[{ v: "All", l: "All" }, { v: "Access", l: "Access" }, { v: "Instance", l: "Instance" }].map(s => (
                  <button key={s.v} onClick={() => setFilterType(s.v)} className={cn("chip-filter", filterType === s.v && "chip-active")}>{s.l}</button>
                ))}
              </div>
            </>
          )}
        </div>
      </motion.div>

      {/* Requests Table */}
      {tab === "requests" && (
        <motion.div variants={rise(0.1)} className="glass-card overflow-hidden overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-white/[0.055]">
                {["User", "Bot", "Type", "Date", "Status", "Capital", "Note", "Actions"].map(h => (
                  <th key={h} className="px-5 py-3"><RL>{h}</RL></th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredRequests.length === 0 ? (
                <tr><td colSpan={8} className="px-5 py-12 text-center text-[11px] font-mono text-white/15">No requests found</td></tr>
              ) : filteredRequests.map(r => {
                const isInstance = r.requestType === "instance";
                const hasPayment = paymentRequestIds.has(r.id);
                const canGeneratePayment = r.status === "AwaitingPayment" && !isInstance && !hasPayment;
                const canConfirmPayment = r.status === "AwaitingPayment" && !isInstance;
                return (
                  <>
                    <tr key={r.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                      <td className="px-5 py-4">
                        <p className="text-sm text-white/80">{r.userName}</p>
                        <p className="text-[10px] font-mono text-white/25">{r.userEmail}</p>
                      </td>
                      <td className="px-5 py-4 text-sm text-white/70 font-mono">{r.botName}</td>
                      <td className="px-5 py-4">
                        {isInstance
                          ? <span className="text-[9px] font-mono text-blue-400/70 border border-blue-400/15 px-2 py-0.5 rounded-full">Instance</span>
                          : <span className="text-[9px] font-mono text-white/30 border border-white/[0.07] px-2 py-0.5 rounded-full">Access</span>
                        }
                      </td>
                      <td className="px-5 py-4 font-mono text-xs text-white/25">{r.requestDate}</td>
                      <td className="px-5 py-4">
                        <span className={cn("text-xs font-mono", statusColor[r.status] || "text-white/30")}>
                          {r.status === "AwaitingPayment" ? "Awaiting Payment" : r.status === "Approved" ? "Confirmed" : r.status}
                        </span>
                        {hasPayment && r.status === "AwaitingPayment" && (
                          <p className="text-[9px] font-mono text-white/20 mt-0.5">Payment req. sent</p>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        {isInstance && r.capitalAmount
                          ? <span className="font-mono text-xs text-emerald-400/60">${r.capitalAmount.toLocaleString()}</span>
                          : <span className="text-white/15 font-mono">—</span>
                        }
                      </td>
                      <td className="px-5 py-4 text-[10px] text-white/25 italic max-w-[140px]">{r.adminNote || "—"}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1 flex-wrap">
                          {r.status === "Pending" && (
                            <>
                              <button onClick={() => handleApprove(r.id, "AwaitingPayment")} className="p-1.5 text-white/20 hover:text-emerald-400 transition-colors rounded-lg hover:bg-emerald-400/[0.06]" title="Approve"><Check size={13} /></button>
                              <button onClick={() => handleApprove(r.id, "Rejected")} className="p-1.5 text-white/20 hover:text-red-400 transition-colors rounded-lg hover:bg-red-400/[0.06]" title="Reject"><X size={13} /></button>
                            </>
                          )}
                          {canGeneratePayment && (
                            <button
                              onClick={() => setPayNoteOpen(payNoteOpen === r.id ? null : r.id)}
                              className="flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-mono text-white/35 border border-white/[0.07] hover:text-white/70 hover:border-white/15 rounded-lg transition-colors"
                              disabled={generatePayment.isPending}
                            >
                              <CreditCard size={10} /> Send
                            </button>
                          )}
                          {canConfirmPayment && (
                            <button
                              onClick={() => handleConfirmPayment(r.id)}
                              disabled={updateStatus.isPending}
                              className="flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-mono text-emerald-400/70 border border-emerald-400/20 hover:text-emerald-400 hover:border-emerald-400/35 rounded-lg transition-colors disabled:opacity-40"
                            >
                              <CheckCircle2 size={10} /> Confirm
                            </button>
                          )}
                          {r.status === "AwaitingPayment" && (
                            <button onClick={() => handleApprove(r.id, "Rejected")} className="p-1.5 text-white/20 hover:text-red-400 transition-colors rounded-lg hover:bg-red-400/[0.06]"><X size={13} /></button>
                          )}
                        </div>
                      </td>
                    </tr>
                    {/* Payment gen row */}
                    {payNoteOpen === r.id && canGeneratePayment && (
                      <tr key={`pay-${r.id}`} className="border-b border-white/[0.03]">
                        <td colSpan={8} className="px-5 pb-3">
                          <div className="flex gap-2 items-center border border-white/[0.06] rounded-xl px-4 py-3 bg-white/[0.02]">
                            <CreditCard size={13} className="text-white/20 shrink-0" />
                            <div className="flex-1">
                              <input
                                value={adminNote[r.id] || ""}
                                onChange={e => setAdminNote(p => ({ ...p, [r.id]: e.target.value }))}
                                placeholder={`Optional note for ${r.botName}…`}
                                className="w-full bg-transparent text-sm text-white placeholder:text-white/15 focus:outline-none"
                              />
                            </div>
                            <button
                              onClick={() => handleGeneratePayment(r)}
                              disabled={generatePayment.isPending}
                              className="btn-pill shrink-0 px-3 py-1.5 text-[10px] font-mono disabled:opacity-40"
                            >
                              Send Instructions
                            </button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
            </tbody>
          </table>
        </motion.div>
      )}

      {/* Payments Table */}
      {tab === "payments" && (
        <motion.div variants={rise(0.1)} className="glass-card overflow-hidden overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-white/[0.055]">
                {["Payment ID", "User", "Bot", "Amount", "Generated", "Expires", "Status", "Actions"].map(h => (
                  <th key={h} className="px-5 py-3"><RL>{h}</RL></th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredPayments.length === 0 ? (
                <tr><td colSpan={8} className="px-5 py-12 text-center text-[11px] font-mono text-white/15">No payment requests found</td></tr>
              ) : filteredPayments.map(p => (
                <tr key={p.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                  <td className="px-5 py-4 font-mono text-xs text-white/30">{p.id}</td>
                  <td className="px-5 py-4">
                    <p className="text-sm text-white/80">{p.userName}</p>
                    <p className="text-[10px] font-mono text-white/25">{p.userEmail}</p>
                  </td>
                  <td className="px-5 py-4 text-sm text-white/60 font-mono">{p.botName}</td>
                  <td className="px-5 py-4 font-mono text-sm text-white/70">${p.monthlyPrice}<span className="text-white/20 text-xs">/mo</span></td>
                  <td className="px-5 py-4 font-mono text-xs text-white/25">{p.generatedDate}</td>
                  <td className="px-5 py-4 font-mono text-xs text-white/25">{p.expiryDate}</td>
                  <td className="px-5 py-4">
                    <span className={cn("text-xs font-mono",
                      p.status === "PaymentReceived" ? "text-emerald-400" :
                      p.status === "Cancelled" ? "text-red-400/60" : "text-yellow-400"
                    )}>
                      {p.status === "AwaitingPayment" ? "Awaiting" : p.status === "PaymentReceived" ? "Received" : "Cancelled"}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1">
                      {p.status === "AwaitingPayment" && (
                        <>
                          <button onClick={() => handleMarkPaymentReceived(p.id, p.botName)} disabled={updatePayment.isPending} className="flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-mono text-emerald-400/70 border border-emerald-400/20 hover:text-emerald-400 hover:border-emerald-400/35 rounded-lg transition-colors disabled:opacity-40">
                            <CheckCircle2 size={10} /> Received
                          </button>
                          <button onClick={() => updatePayment.mutate({ id: p.id, status: "Cancelled" }, { onSuccess: () => toast({ title: "Payment Cancelled" }) })} disabled={updatePayment.isPending} className="p-1.5 text-white/20 hover:text-red-400 transition-colors rounded-lg hover:bg-red-400/[0.06]">
                            <X size={13} />
                          </button>
                        </>
                      )}
                      {p.status === "PaymentReceived" && (
                        <span className="text-[10px] font-mono text-emerald-400/50">Bot activated</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )}
    </motion.div>
  );
}
