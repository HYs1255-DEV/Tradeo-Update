import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useWithdrawalRequests } from "@/hooks/use-dashboard-data";
import { Card, Badge, Button } from "@/components/ui/core";
import { formatCurrency, cn } from "@/lib/utils";
import { History, Bitcoin, Search, X, ExternalLink, ChevronRight, Copy, CheckCircle2, Clock, XCircle, Send, FileText } from "lucide-react";
import type { WithdrawalRecord, WithdrawalStatus } from "@/lib/fake-data";
import { useToast } from "@/hooks/use-toast";

const cv = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } };
const iv = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } } };
const cryptoColor: Record<string, string> = { BTC: "text-orange-400", ETH: "text-blue-400", LTC: "text-gray-300", USDT: "text-green-400" };

const STATUS_ORDER: WithdrawalStatus[] = ["Submitted", "Under Review", "Approved", "Sent"];
const REJECTED_STATUSES: WithdrawalStatus[] = ["Rejected", "Cancelled"];

function statusBadgeVariant(s: WithdrawalStatus) {
  if (s === "Sent") return "success";
  if (s === "Approved") return "approved";
  if (s === "Rejected" || s === "Cancelled") return "destructive";
  if (s === "Under Review") return "pending";
  if (s === "Submitted") return "info";
  return "pending";
}

function StatusTimeline({ status }: { status: WithdrawalStatus }) {
  const isRejected = REJECTED_STATUSES.includes(status);
  const currentIdx = STATUS_ORDER.indexOf(status);

  if (isRejected) {
    return (
      <div className="flex items-center gap-2 text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
        <XCircle size={16} className="shrink-0" />
        <span className="text-sm font-medium">This withdrawal was {status.toLowerCase()}.</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-0">
      {STATUS_ORDER.map((step, i) => {
        const done = currentIdx > i;
        const active = currentIdx === i;
        return (
          <div key={step} className="flex items-center flex-1 min-w-0">
            <div className="flex flex-col items-center gap-1">
              <div className={cn(
                "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 border transition-all",
                done ? "bg-primary border-primary text-white" :
                active ? "bg-primary/20 border-primary text-primary" :
                "bg-white/5 border-white/10 text-muted-foreground"
              )}>
                {done ? <CheckCircle2 size={14} /> : i + 1}
              </div>
              <span className={cn("text-[10px] text-center whitespace-nowrap", active ? "text-primary font-semibold" : done ? "text-white" : "text-muted-foreground")}>
                {step}
              </span>
            </div>
            {i < STATUS_ORDER.length - 1 && (
              <div className={cn("h-[2px] flex-1 mx-1 mb-4 rounded-full", done ? "bg-primary" : "bg-white/10")} />
            )}
          </div>
        );
      })}
    </div>
  );
}

function DetailPanel({ withdrawal, onClose }: { withdrawal: WithdrawalRecord; onClose: () => void }) {
  const { toast } = useToast();

  const copy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: `${label} copied`, description: text.substring(0, 30) + "..." });
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      className="fixed inset-y-0 right-0 z-50 w-full max-w-md flex flex-col"
    >
      <div className="flex-1 bg-sidebar border-l border-white/8 overflow-y-auto flex flex-col">
        <div className="p-5 border-b border-white/5 flex items-center justify-between sticky top-0 bg-sidebar z-10">
          <div>
            <h3 className="text-white font-bold font-display">{withdrawal.id}</h3>
            <p className="text-xs text-muted-foreground">{withdrawal.date}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-6 flex-1">
          {/* Status */}
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Status</p>
            <Badge variant={statusBadgeVariant(withdrawal.status)} className="text-sm px-3 py-1">{withdrawal.status}</Badge>
          </div>

          {/* Timeline */}
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-4">Progress</p>
            <StatusTimeline status={withdrawal.status} />
          </div>

          {/* Transaction details */}
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Transaction Details</p>
            <div className="space-y-2.5 text-sm">
              {[
                { label: "Amount", value: formatCurrency(withdrawal.amount) },
                { label: "Network Fee", value: `−${formatCurrency(withdrawal.networkFee)}` },
                { label: "You receive", value: formatCurrency(withdrawal.finalAmount), highlight: true },
                { label: "Cryptocurrency", value: withdrawal.method },
                { label: "Processed Date", value: withdrawal.processedDate || "Pending" },
              ].map(r => (
                <div key={r.label} className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
                  <span className="text-muted-foreground">{r.label}</span>
                  <span className={cn("font-semibold", r.highlight ? "text-primary" : "text-white")}>{r.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Wallet */}
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Wallet Address</p>
            <div className="flex items-center gap-2 bg-white/[0.03] border border-white/8 rounded-lg px-3 py-2.5">
              <code className="text-xs text-white font-mono flex-1 break-all">{withdrawal.wallet}</code>
              <button onClick={() => copy(withdrawal.wallet, "Wallet address")} className="p-1 hover:text-primary text-muted-foreground transition-colors flex-shrink-0">
                <Copy size={13} />
              </button>
            </div>
          </div>

          {/* TX Hash */}
          {withdrawal.txHash && (
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Transaction Hash</p>
              <div className="flex items-center gap-2 bg-white/[0.03] border border-white/8 rounded-lg px-3 py-2.5">
                <code className="text-xs text-green-400 font-mono flex-1 break-all">{withdrawal.txHash}</code>
                <button onClick={() => copy(withdrawal.txHash!, "TX Hash")} className="p-1 hover:text-primary text-muted-foreground transition-colors flex-shrink-0">
                  <Copy size={13} />
                </button>
              </div>
            </div>
          )}

          {/* Admin note */}
          {withdrawal.adminNote && (
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Admin Note</p>
              <div className="bg-white/[0.03] border border-white/8 rounded-lg px-3 py-3 text-sm text-muted-foreground italic">
                {withdrawal.adminNote}
              </div>
            </div>
          )}

          {/* Rejection reason */}
          {withdrawal.rejectionReason && (
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Rejection Reason</p>
              <div className="bg-red-500/5 border border-red-500/20 rounded-lg px-3 py-3 text-sm text-red-400">
                {withdrawal.rejectionReason}
              </div>
            </div>
          )}

          {/* Notes */}
          {withdrawal.notes && (
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Your Notes</p>
              <div className="bg-white/[0.03] border border-white/8 rounded-lg px-3 py-3 text-sm text-muted-foreground">
                {withdrawal.notes}
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default function WithdrawalHistory() {
  const { data: withdrawals, isLoading } = useWithdrawalRequests();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterCrypto, setFilterCrypto] = useState("All");
  const [selected, setSelected] = useState<WithdrawalRecord | null>(null);

  if (isLoading) return <div className="flex items-center justify-center h-[60vh]"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  const filtered = (withdrawals || []).filter(w => {
    const matchSearch = search === "" ||
      w.id.toLowerCase().includes(search.toLowerCase()) ||
      w.wallet.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "All" || w.status === filterStatus;
    const matchCrypto = filterCrypto === "All" || w.method === filterCrypto;
    return matchSearch && matchStatus && matchCrypto;
  });

  const stats = {
    total: withdrawals?.length || 0,
    sent: withdrawals?.filter(w => w.status === "Sent").length || 0,
    pending: withdrawals?.filter(w => ["Submitted", "Under Review", "Approved"].includes(w.status)).length || 0,
    rejected: withdrawals?.filter(w => w.status === "Rejected").length || 0,
  };

  const allStatuses = ["All", "Submitted", "Under Review", "Approved", "Sent", "Rejected", "Cancelled"];
  const allCryptos = ["All", "BTC", "ETH", "LTC", "USDT"];

  return (
    <motion.div variants={cv} initial="hidden" animate="show" className="space-y-8 pb-12 max-w-6xl mx-auto">
      <div>
        <p className="text-[10px] font-mono tracking-[0.2em] text-primary/50 uppercase mb-2">Transaction Ledger</p>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">Withdrawal History</h1>
        <p className="text-muted-foreground mt-1">All your crypto withdrawal requests and their status.</p>
      </div>

      <motion.div variants={iv} className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Requests", value: stats.total },
          { label: "Sent", value: stats.sent, color: "text-green-400" },
          { label: "In Progress", value: stats.pending, color: "text-yellow-400" },
          { label: "Rejected", value: stats.rejected, color: "text-red-400" },
        ].map(s => (
          <Card key={s.label} className="p-4">
            <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
            <p className={cn("text-2xl font-display font-bold", s.color || "text-white")}>{s.value}</p>
          </Card>
        ))}
      </motion.div>

      {/* Filters */}
      <motion.div variants={iv} className="space-y-3">
        <div className="relative max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by ID or wallet address..."
            className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {allStatuses.map(s => (
            <button key={s} onClick={() => setFilterStatus(s)} className={cn("px-3 py-1.5 rounded-lg text-xs font-medium transition-all", filterStatus === s ? "bg-primary text-white" : "bg-white/5 text-muted-foreground hover:text-white")}>{s}</button>
          ))}
          <div className="w-px bg-white/10 mx-1" />
          {allCryptos.map(c => (
            <button key={c} onClick={() => setFilterCrypto(c)} className={cn("px-3 py-1.5 rounded-lg text-xs font-medium transition-all", filterCrypto === c ? "bg-primary/20 text-primary border border-primary/30" : "bg-white/5 text-muted-foreground hover:text-white")}>{c}</button>
          ))}
        </div>
      </motion.div>

      <motion.div variants={iv}>
        <Card className="overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-14 h-14 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4"><Bitcoin size={24} className="text-muted-foreground" /></div>
              <h3 className="text-lg font-bold text-white mb-1">No withdrawals found</h3>
              <p className="text-muted-foreground text-sm">Try adjusting your filters or search.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase text-muted-foreground bg-white/[0.02] border-b border-white/5">
                  <tr>
                    <th className="px-5 py-4 font-medium">ID</th>
                    <th className="px-5 py-4 font-medium">Date</th>
                    <th className="px-5 py-4 font-medium">Crypto</th>
                    <th className="px-5 py-4 font-medium">Wallet</th>
                    <th className="px-5 py-4 font-medium">Amount</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    <th className="px-5 py-4 font-medium text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filtered.map((w) => (
                    <tr
                      key={w.id}
                      className="hover:bg-white/[0.03] transition-colors cursor-pointer"
                      onClick={() => setSelected(w)}
                    >
                      <td className="px-5 py-4 font-mono text-xs text-primary font-semibold">{w.id}</td>
                      <td className="px-5 py-4 text-muted-foreground whitespace-nowrap text-xs">{w.date}</td>
                      <td className="px-5 py-4 font-bold whitespace-nowrap">
                        <span className={cryptoColor[w.method] || "text-white"}>{w.method}</span>
                      </td>
                      <td className="px-5 py-4 text-muted-foreground font-mono text-xs">
                        {`${w.wallet.substring(0, 7)}...${w.wallet.slice(-5)}`}
                      </td>
                      <td className="px-5 py-4 text-white font-semibold whitespace-nowrap">{formatCurrency(w.amount)}</td>
                      <td className="px-5 py-4">
                        <Badge variant={statusBadgeVariant(w.status)}>{w.status}</Badge>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <ChevronRight size={16} className="text-muted-foreground ml-auto" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </motion.div>

      {/* Overlay & Detail Panel */}
      <AnimatePresence>
        {selected && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            />
            <DetailPanel withdrawal={selected} onClose={() => setSelected(null)} />
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
