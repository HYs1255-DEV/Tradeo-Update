import { useState } from "react";
import { motion } from "framer-motion";
import {
  useAllBotRequests, useUpdateBotRequestStatus,
  useAllPaymentRequests, useGeneratePaymentRequest, useUpdatePaymentStatus,
  useAvailableBots,
} from "@/hooks/use-dashboard-data";
import { Card, Badge } from "@/components/ui/core";
import { cn } from "@/lib/utils";
import {
  Bot, Search, Check, X, Info, CreditCard, DollarSign,
  CheckCircle2, Clock, Layers, ChevronDown, ChevronUp,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const cv = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const iv = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } } };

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
    <div className="flex items-center justify-center h-[60vh]">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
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
    const label = status === "AwaitingPayment" ? "Approved — Awaiting Payment" : "Rejected";
    updateStatus.mutate({ id, status, adminNote: adminNote[id] }, {
      onSuccess: () => {
        toast({ title: label, description: status === "AwaitingPayment" ? "User will be notified to await payment instructions." : "Request has been rejected." });
        setNoteOpen(null);
      }
    });
  };

  const handleConfirmPayment = (id: string) => {
    updateStatus.mutate({ id, status: "Approved", adminNote: adminNote[id] }, {
      onSuccess: () => {
        toast({ title: "Payment Confirmed — Bot Activated", description: "Bot access has been granted to the user." });
        setNoteOpen(null);
      }
    });
  };

  const handleGeneratePayment = (req: NonNullable<typeof requests>[number]) => {
    const availBot = availableBots?.find(b => b.name === req.botName);
    const price = availBot?.monthlyPrice || 0;
    generatePayment.mutate({
      botRequestId: req.id,
      userId: req.userId,
      userName: req.userName,
      userEmail: req.userEmail,
      botName: req.botName,
      monthlyPrice: price,
      adminNote: adminNote[req.id],
    }, {
      onSuccess: () => {
        toast({ title: "Payment Request Generated", description: `Payment instructions sent for ${req.botName}.` });
        setPayNoteOpen(null);
      }
    });
  };

  const handleMarkPaymentReceived = (payId: string, botName: string) => {
    updatePayment.mutate({ id: payId, status: "PaymentReceived" }, {
      onSuccess: () => {
        toast({ title: "Payment Confirmed", description: `${botName} has been activated for the user.` });
      }
    });
  };

  const pendingCount = (requests || []).filter(r => r.status === "Pending").length;
  const awaitingPaymentCount = (requests || []).filter(r => r.status === "AwaitingPayment").length;
  const approvedCount = (requests || []).filter(r => r.status === "Approved").length;

  return (
    <motion.div variants={cv} initial="hidden" animate="show" className="space-y-8 pb-12 max-w-7xl mx-auto">
      <div>
        <p className="text-[10px] font-mono tracking-[0.2em] text-primary/50 uppercase mb-2">Admin Terminal</p>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">Bot Requests</h1>
        <p className="text-sm text-muted-foreground/60 mt-1">Review bot access requests and manage payment flows.</p>
      </div>

      {/* Stats */}
      <motion.div variants={iv} className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Pending Requests", value: pendingCount, color: "text-yellow-400" },
          { label: "Approved", value: approvedCount, color: "text-green-400" },
          { label: "Awaiting Payment", value: awaitingPaymentCount, color: "text-primary" },
          { label: "Total", value: (requests || []).length, color: "text-muted-foreground" },
        ].map(s => (
          <Card key={s.label} className="p-4">
            <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
            <p className={cn("text-2xl font-display font-bold", s.color)}>{s.value}</p>
          </Card>
        ))}
      </motion.div>

      {/* Tabs */}
      <motion.div variants={iv} className="flex gap-1 bg-white/[0.03] border border-white/[0.06] rounded-xl p-1 w-fit">
        {[{ id: "requests" as Tab, label: "Access & Instance Requests", icon: <Bot size={13} /> }, { id: "payments" as Tab, label: "Payment Requests", icon: <CreditCard size={13} /> }].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
            tab === t.id ? "bg-primary/15 text-primary border border-primary/25" : "text-muted-foreground hover:text-white"
          )}>
            {t.icon} {t.label}
          </button>
        ))}
      </motion.div>

      {/* Filters */}
      <motion.div variants={iv} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by user or bot..." className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
        </div>
        {tab === "requests" && (
          <>
            <div className="flex gap-2 flex-wrap">
              {["All", "Pending", "AwaitingPayment", "Approved", "Rejected"].map(s => (
                <button key={s} onClick={() => setFilterStatus(s)} className={cn("px-3 py-2 rounded-lg text-xs font-medium transition-all", filterStatus === s ? "bg-primary text-white" : "bg-white/5 text-muted-foreground hover:text-white")}>
                  {s === "AwaitingPayment" ? "Awaiting Payment" : s}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              {[{ v: "All", label: "All Types" }, { v: "Access", label: "Access" }, { v: "Instance", label: "Instance" }].map(s => (
                <button key={s.v} onClick={() => setFilterType(s.v)} className={cn("px-3 py-2 rounded-lg text-xs font-medium transition-all border", filterType === s.v ? "bg-white/10 text-white border-white/20" : "bg-transparent text-muted-foreground border-white/8 hover:text-white")}>{s.label}</button>
              ))}
            </div>
          </>
        )}
      </motion.div>

      {/* Requests table */}
      {tab === "requests" && (
        <motion.div variants={iv}>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase text-muted-foreground bg-white/[0.02] border-b border-white/5">
                  <tr>
                    <th className="px-5 py-4 font-medium">User</th>
                    <th className="px-5 py-4 font-medium">Bot</th>
                    <th className="px-5 py-4 font-medium">Type</th>
                    <th className="px-5 py-4 font-medium">Date</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    <th className="px-5 py-4 font-medium">Capital</th>
                    <th className="px-5 py-4 font-medium">Note</th>
                    <th className="px-5 py-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredRequests.length === 0 ? (
                    <tr><td colSpan={8} className="px-5 py-10 text-center text-muted-foreground text-sm">No requests found</td></tr>
                  ) : filteredRequests.map(r => {
                    const isInstance = r.requestType === "instance";
                    const hasPayment = paymentRequestIds.has(r.id);
                    const canGeneratePayment = r.status === "AwaitingPayment" && !isInstance && !hasPayment;
                    const canConfirmPayment = r.status === "AwaitingPayment" && !isInstance;

                    return (
                      <>
                        <tr key={r.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="px-5 py-4">
                            <p className="font-medium text-white">{r.userName}</p>
                            <p className="text-xs text-muted-foreground">{r.userEmail}</p>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <Bot size={14} className="text-primary" />
                              <span className="text-white font-medium">{r.botName}</span>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            {isInstance ? (
                              <span className="flex items-center gap-1 text-xs bg-blue-500/10 border border-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full w-fit">
                                <Layers size={9} /> Instance
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-xs bg-primary/10 border border-primary/20 text-primary px-2 py-0.5 rounded-full w-fit">
                                <Bot size={9} /> Access
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-4 text-muted-foreground text-xs">{r.requestDate}</td>
                          <td className="px-5 py-4">
                            <Badge variant={
                              r.status === "Approved" ? "success" :
                              r.status === "Rejected" ? "destructive" :
                              r.status === "AwaitingPayment" ? "pending" : "pending"
                            }>
                              {r.status === "AwaitingPayment" ? "Awaiting Payment" :
                               r.status === "Approved" ? "Payment Confirmed" : r.status}
                            </Badge>
                            {hasPayment && r.status === "AwaitingPayment" && (
                              <span className="ml-1.5 text-[10px] text-primary bg-primary/10 border border-primary/20 px-1.5 py-0.5 rounded-full">Payment req. sent</span>
                            )}
                          </td>
                          <td className="px-5 py-4 text-muted-foreground text-xs">
                            {isInstance && r.capitalAmount ? (
                              <span className="flex items-center gap-1 text-green-400 font-medium">
                                <DollarSign size={10} />{r.capitalAmount.toLocaleString()}
                              </span>
                            ) : "—"}
                          </td>
                          <td className="px-5 py-4 text-muted-foreground text-xs max-w-[160px] italic">{r.adminNote || "—"}</td>
                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-1 flex-wrap">
                              {r.status === "Pending" && (
                                <>
                                  <button onClick={() => handleApprove(r.id, "AwaitingPayment")} className="p-1.5 rounded-lg bg-green-500/10 hover:bg-green-500/20 text-green-400 transition-colors" title="Approve — Awaiting Payment"><Check size={14} /></button>
                                  <button onClick={() => handleApprove(r.id, "Rejected")} className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors" title="Reject"><X size={14} /></button>
                                  <button onClick={() => setNoteOpen(noteOpen === r.id ? null : r.id)} className="p-1.5 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 transition-colors" title="Add note"><Info size={14} /></button>
                                </>
                              )}
                              {canGeneratePayment && (
                                <button
                                  onClick={() => setPayNoteOpen(payNoteOpen === r.id ? null : r.id)}
                                  className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary text-xs font-medium transition-colors border border-primary/20"
                                  title="Generate Payment Request"
                                  disabled={generatePayment.isPending}
                                >
                                  <CreditCard size={11} />
                                  Send Payment
                                </button>
                              )}
                              {canConfirmPayment && (
                                <button
                                  onClick={() => handleConfirmPayment(r.id)}
                                  disabled={updateStatus.isPending}
                                  className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-green-500/10 hover:bg-green-500/20 text-green-400 text-xs font-medium transition-colors border border-green-500/20 disabled:opacity-50"
                                  title="Confirm Payment — Grant Bot Access"
                                >
                                  <CheckCircle2 size={11} />
                                  Confirm Payment
                                </button>
                              )}
                              {r.status === "AwaitingPayment" && (
                                <button onClick={() => handleApprove(r.id, "Rejected")} className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors" title="Reject"><X size={14} /></button>
                              )}
                            </div>
                          </td>
                        </tr>
                        {/* Note row for pending */}
                        {noteOpen === r.id && (
                          <tr key={`note-${r.id}`}>
                            <td colSpan={8} className="px-5 pb-3">
                              <div className="flex gap-2">
                                <input value={adminNote[r.id] || ""} onChange={e => setAdminNote(prev => ({ ...prev, [r.id]: e.target.value }))} placeholder="Add admin note (optional)..." className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
                                <button onClick={() => handleApprove(r.id, "AwaitingPayment")} className="px-3 py-2 bg-green-500/20 text-green-400 rounded-lg text-xs font-medium hover:bg-green-500/30">Approve</button>
                                <button onClick={() => handleApprove(r.id, "Rejected")} className="px-3 py-2 bg-red-500/20 text-red-400 rounded-lg text-xs font-medium hover:bg-red-500/30">Reject</button>
                              </div>
                            </td>
                          </tr>
                        )}
                        {/* Payment generation row */}
                        {payNoteOpen === r.id && canGeneratePayment && (
                          <tr key={`pay-${r.id}`}>
                            <td colSpan={8} className="px-5 pb-3">
                              <div className="flex gap-2 items-center bg-primary/[0.04] border border-primary/15 rounded-xl p-3">
                                <CreditCard size={14} className="text-primary shrink-0" />
                                <div className="flex-1">
                                  <p className="text-xs text-muted-foreground mb-1.5">Optional note for user</p>
                                  <input
                                    value={adminNote[r.id] || ""}
                                    onChange={e => setAdminNote(prev => ({ ...prev, [r.id]: e.target.value }))}
                                    placeholder={`Payment instructions for ${r.botName}…`}
                                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50"
                                  />
                                </div>
                                <button
                                  onClick={() => handleGeneratePayment(r)}
                                  disabled={generatePayment.isPending}
                                  className="shrink-0 px-3 py-2 bg-primary/20 text-primary rounded-lg text-xs font-medium hover:bg-primary/30 transition-colors disabled:opacity-50"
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
            </div>
          </Card>
        </motion.div>
      )}

      {/* Payments table */}
      {tab === "payments" && (
        <motion.div variants={iv}>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase text-muted-foreground bg-white/[0.02] border-b border-white/5">
                  <tr>
                    <th className="px-5 py-4 font-medium">Payment ID</th>
                    <th className="px-5 py-4 font-medium">User</th>
                    <th className="px-5 py-4 font-medium">Bot</th>
                    <th className="px-5 py-4 font-medium">Amount</th>
                    <th className="px-5 py-4 font-medium">Generated</th>
                    <th className="px-5 py-4 font-medium">Expires</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    <th className="px-5 py-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredPayments.length === 0 ? (
                    <tr><td colSpan={8} className="px-5 py-10 text-center text-muted-foreground text-sm">No payment requests found</td></tr>
                  ) : filteredPayments.map(p => (
                    <tr key={p.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-5 py-4">
                        <span className="font-mono text-xs text-primary bg-primary/10 border border-primary/20 px-2 py-1 rounded-lg">{p.id}</span>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-white">{p.userName}</p>
                        <p className="text-xs text-muted-foreground">{p.userEmail}</p>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <Bot size={14} className="text-primary" />
                          <span className="text-white font-medium">{p.botName}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-white font-bold">${p.monthlyPrice}</span>
                        <span className="text-xs text-muted-foreground">/mo</span>
                      </td>
                      <td className="px-5 py-4 text-muted-foreground text-xs">{p.generatedDate}</td>
                      <td className="px-5 py-4 text-muted-foreground text-xs">{p.expiryDate}</td>
                      <td className="px-5 py-4">
                        {p.status === "AwaitingPayment" && (
                          <Badge variant="pending">Awaiting Payment</Badge>
                        )}
                        {p.status === "PaymentReceived" && (
                          <Badge variant="success">Payment Received</Badge>
                        )}
                        {p.status === "Cancelled" && (
                          <Badge variant="destructive">Cancelled</Badge>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          {p.status === "AwaitingPayment" && (
                            <>
                              <button
                                onClick={() => handleMarkPaymentReceived(p.id, p.botName)}
                                disabled={updatePayment.isPending}
                                className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-green-500/10 hover:bg-green-500/20 text-green-400 text-xs font-medium transition-colors border border-green-500/20 disabled:opacity-50"
                                title="Mark Payment Received"
                              >
                                <CheckCircle2 size={11} /> Mark Received
                              </button>
                              <button
                                onClick={() => updatePayment.mutate({ id: p.id, status: "Cancelled" }, { onSuccess: () => toast({ title: "Payment Cancelled", description: `Payment request for ${p.botName} cancelled.` }) })}
                                disabled={updatePayment.isPending}
                                className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                                title="Cancel"
                              >
                                <X size={14} />
                              </button>
                            </>
                          )}
                          {p.status === "PaymentReceived" && (
                            <span className="text-xs text-green-400 flex items-center gap-1">
                              <CheckCircle2 size={11} /> Bot activated
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}
