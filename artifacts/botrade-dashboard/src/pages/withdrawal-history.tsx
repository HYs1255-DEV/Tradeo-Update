import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useWithdrawalRequests } from "@/hooks/use-dashboard-data";
import { formatCurrency, cn } from "@/lib/utils";
import { Search, X, Copy, CheckCircle2, XCircle, ChevronRight } from "lucide-react";
import type { WithdrawalRecord, WithdrawalStatus } from "@/lib/fake-data";
import { useToast } from "@/hooks/use-toast";

const RL = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[9px] font-mono tracking-[0.28em] text-white/25 uppercase select-none">{children}</p>
);
const rise = (d = 0) => ({
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as any, delay: d } },
});

const STATUS_COLOR: Record<string, string> = {
  Sent: "text-emerald-400", Approved: "text-emerald-400/70",
  "Under Review": "text-yellow-400", Submitted: "text-primary",
  Rejected: "text-red-400", Cancelled: "text-white/30",
};
const CRYPTO_COLOR: Record<string, string> = {
  BTC: "text-orange-400", ETH: "text-violet-400", LTC: "text-blue-300", USDT: "text-emerald-400",
  SOL: "text-purple-400", BNB: "text-yellow-400", USDC: "text-blue-400",
};
const CRYPTO_LOGOS: Record<string, string> = {
  BTC: "/crypto-btc.png", ETH: "/crypto-eth.png", LTC: "/crypto-ltc.png",
  USDT: "/crypto-usdt.png", SOL: "/crypto-sol.png", BNB: "/crypto-bnb.png", USDC: "/crypto-usdc.png",
};
const STATUS_ORDER: WithdrawalStatus[] = ["Submitted", "Under Review", "Approved", "Sent"];
const REJECTED: WithdrawalStatus[] = ["Rejected", "Cancelled"];

function statusBadgeStyle(s: WithdrawalStatus): string {
  if (s === "Sent") return "text-emerald-400 bg-emerald-400/10 border-emerald-400/20";
  if (s === "Approved") return "text-emerald-400/70 bg-emerald-400/[0.07] border-emerald-400/15";
  if (REJECTED.includes(s)) return "text-red-400 bg-red-400/10 border-red-400/20";
  if (s === "Under Review") return "text-yellow-400 bg-yellow-400/10 border-yellow-400/20";
  return "text-primary bg-primary/10 border-primary/20";
}

/* ── Status Timeline ── */
function StatusTimeline({ status }: { status: WithdrawalStatus }) {
  const isRejected = REJECTED.includes(status);
  const currentIdx = STATUS_ORDER.indexOf(status);
  if (isRejected) {
    return (
      <div className="flex items-center gap-2 p-3 rounded-xl border border-red-500/20 bg-red-500/[0.04]">
        <XCircle size={13} className="text-red-400 shrink-0" />
        <p className="text-[11px] font-mono text-red-400/70">This withdrawal was {status.toLowerCase()}.</p>
      </div>
    );
  }
  return (
    <div className="flex items-center">
      {STATUS_ORDER.map((step, i) => {
        const done = currentIdx > i;
        const active = currentIdx === i;
        return (
          <div key={step} className="flex items-center flex-1 min-w-0">
            <div className="flex flex-col items-center gap-1.5">
              <div className={cn(
                "w-7 h-7 flex items-center justify-center text-[9px] font-mono font-bold rounded-full border transition-all",
                done ? "bg-primary border-primary text-black shadow-[0_0_10px_rgba(255,122,0,0.3)]" :
                active ? "bg-primary/10 border-primary text-primary" :
                "bg-white/[0.03] border-white/10 text-white/20"
              )}>
                {done ? <CheckCircle2 size={13} /> : i + 1}
              </div>
              <span className={cn("text-[8px] font-mono text-center whitespace-nowrap",
                active ? "text-primary" : done ? "text-white/60" : "text-white/15"
              )}>{step}</span>
            </div>
            {i < STATUS_ORDER.length - 1 && (
              <div className={cn("h-[1px] flex-1 mx-1 mb-4 rounded-full", done ? "bg-primary/40" : "bg-white/[0.05]")} />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ── Detail Panel ── */
function DetailPanel({ withdrawal, onClose }: { withdrawal: WithdrawalRecord; onClose: () => void }) {
  const { toast } = useToast();
  const copy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: `${label} copied` });
  };
  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-y-0 right-0 z-50 w-full max-w-md glass-panel flex flex-col"
    >
      <div className="p-5 border-b border-white/[0.055] flex items-center justify-between sticky top-0"
        style={{ background: "rgba(11,15,28,0.98)" }}>
        <div>
          <RL>Withdrawal</RL>
          <p className="text-white font-bold font-mono mt-1">{withdrawal.id}</p>
          <p className="text-[10px] font-mono text-white/30">{withdrawal.date}</p>
        </div>
        <button onClick={onClose} className="btn-glass w-8 h-8 flex items-center justify-center rounded-xl text-white/40 hover:text-white">
          <X size={14} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Status badge */}
        <div className="px-5 py-4 border-b border-white/[0.055]">
          <RL>Status</RL>
          <span className={cn(
            "inline-flex items-center mt-2 px-3 py-1 rounded-full text-xs font-mono font-bold border",
            statusBadgeStyle(withdrawal.status)
          )}>
            {withdrawal.status}
          </span>
        </div>

        {/* Timeline */}
        <div className="px-5 py-4 border-b border-white/[0.055]">
          <div className="mb-4"><RL>Progress</RL></div>
          <StatusTimeline status={withdrawal.status} />
        </div>

        {/* Transaction details */}
        <div className="border-b border-white/[0.055]">
          {[
            { label: "Amount", value: formatCurrency(withdrawal.amount) },
            { label: "Network Fee", value: `−${formatCurrency(withdrawal.networkFee)}` },
            { label: "You Receive", value: formatCurrency(withdrawal.finalAmount), highlight: true },
            { label: "Cryptocurrency", value: withdrawal.method, color: CRYPTO_COLOR[withdrawal.method], logo: CRYPTO_LOGOS[withdrawal.method] },
            { label: "Processed Date", value: withdrawal.processedDate || "Pending" },
          ].map((r: any, i, arr) => (
            <div key={r.label}>
              <div className="flex items-center justify-between px-5 py-3.5">
                <RL>{r.label}</RL>
                <span className={cn("text-sm font-mono font-bold flex items-center gap-2",
                  r.highlight ? "text-primary" : r.color ?? "text-white/70"
                )}>
                  {r.logo && <img src={r.logo} alt="" className="w-4 h-4 rounded-full" />}
                  {r.value}
                </span>
              </div>
              {i < arr.length - 1 && <div className="h-px bg-white/[0.04] mx-5" />}
            </div>
          ))}
        </div>

        {/* Wallet */}
        <div className="px-5 py-4 border-b border-white/[0.055]">
          <RL>Wallet Address</RL>
          <div className="flex items-center gap-2 mt-2">
            <code className="text-[10px] text-white/40 font-mono flex-1 break-all leading-relaxed">{withdrawal.wallet}</code>
            <button onClick={() => copy(withdrawal.wallet, "Wallet")}
              className="btn-glass w-7 h-7 flex items-center justify-center rounded-lg shrink-0">
              <Copy size={11} className="text-white/40" />
            </button>
          </div>
        </div>

        {/* TX Hash */}
        {withdrawal.txHash && (
          <div className="px-5 py-4 border-b border-white/[0.055]">
            <RL>Transaction Hash</RL>
            <div className="flex items-center gap-2 mt-2">
              <code className="text-[10px] text-emerald-400/70 font-mono flex-1 break-all leading-relaxed">{withdrawal.txHash}</code>
              <button onClick={() => copy(withdrawal.txHash!, "TX Hash")}
                className="btn-glass w-7 h-7 flex items-center justify-center rounded-lg shrink-0">
                <Copy size={11} className="text-white/40" />
              </button>
            </div>
          </div>
        )}

        {withdrawal.adminNote && (
          <div className="px-5 py-4 border-b border-white/[0.055]">
            <RL>Admin Note</RL>
            <p className="text-[11px] text-white/30 mt-2 italic">{withdrawal.adminNote}</p>
          </div>
        )}

        {withdrawal.rejectionReason && (
          <div className="px-5 py-4 border-b border-white/[0.055]">
            <div className="p-3 rounded-xl bg-red-500/[0.05] border border-red-500/15">
              <RL>Rejection Reason</RL>
              <p className="text-[11px] text-red-400/70 mt-2">{withdrawal.rejectionReason}</p>
            </div>
          </div>
        )}

        {withdrawal.notes && (
          <div className="px-5 py-4">
            <RL>Your Notes</RL>
            <p className="text-[11px] text-white/25 mt-2">{withdrawal.notes}</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}

/* ── Page ── */
export default function WithdrawalHistory() {
  const { data: withdrawals, isLoading } = useWithdrawalRequests();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterCrypto, setFilterCrypto] = useState("All");
  const [selected, setSelected] = useState<WithdrawalRecord | null>(null);

  if (isLoading) return (
    <div className="animate-pulse space-y-4 pb-12">
      <div className="glass-card h-12" />
      <div className="grid grid-cols-4 gap-3">
        {[0,1,2,3].map(i => <div key={i} className="stat-card h-20" />)}
      </div>
      <div className="glass-card h-64" />
    </div>
  );

  const all = withdrawals ?? [];
  const stats = {
    total: all.length,
    sent: all.filter(w => w.status === "Sent").length,
    pending: all.filter(w => ["Submitted", "Under Review", "Approved"].includes(w.status)).length,
    rejected: all.filter(w => w.status === "Rejected").length,
  };

  const filtered = all.filter(w => {
    const matchSearch = !search || w.id.toLowerCase().includes(search.toLowerCase()) || w.wallet.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "All" || w.status === filterStatus;
    const matchCrypto = filterCrypto === "All" || w.method === filterCrypto;
    return matchSearch && matchStatus && matchCrypto;
  });

  return (
    <motion.div initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }} className="pb-16">
      {/* Header */}
      <motion.div variants={rise(0)} className="mb-8">
        <RL>Transaction Ledger</RL>
        <h1 className="text-4xl font-bold text-white tracking-tight mt-1.5">Withdrawal History</h1>
      </motion.div>

      {/* Stats */}
      <motion.div variants={rise(0.04)} className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Total Requests", value: String(stats.total), color: "text-white/80" },
          { label: "Sent", value: String(stats.sent), color: "text-emerald-400" },
          { label: "In Progress", value: String(stats.pending), color: "text-yellow-400" },
          { label: "Rejected", value: String(stats.rejected), color: "text-red-400" },
        ].map((m) => (
          <div key={m.label} className="stat-card p-5">
            <RL>{m.label}</RL>
            <p className={cn("text-3xl font-mono font-bold tabular-nums mt-2", m.color)}>{m.value}</p>
          </div>
        ))}
      </motion.div>

      {/* Filters */}
      <motion.div variants={rise(0.07)} className="space-y-3 mb-5">
        <div className="relative max-w-xs">
          <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by ID or wallet..."
            className="input-dark pl-8"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {["All", "Submitted", "Under Review", "Approved", "Sent", "Rejected", "Cancelled"].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={cn("chip-filter", filterStatus === s && "chip-active")}>
              {s}
            </button>
          ))}
          <div className="w-px bg-white/[0.05] mx-1" />
          {["All", "BTC", "ETH", "LTC", "USDT"].map(c => (
            <button key={c} onClick={() => setFilterCrypto(c)}
              className={cn("chip-filter", filterCrypto === c && "chip-active")}>
              {c}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Table */}
      <motion.div variants={rise(0.1)} className="glass-card overflow-hidden">
        {/* Table header */}
        <div className="grid grid-cols-[1fr_1fr_80px_1fr_120px_110px_32px] gap-4 px-5 py-3 border-b border-white/[0.06] bg-white/[0.02]">
          {["ID", "Date", "Crypto", "Wallet", "Amount", "Status", ""].map(h => (
            <div key={h}><RL>{h}</RL></div>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center py-24 gap-3">
            <p className="text-[10px] font-mono text-white/20">No withdrawals found</p>
          </div>
        ) : filtered.map((w, i) => (
          <div key={w.id}
            className={cn(
              "grid grid-cols-[1fr_1fr_80px_1fr_120px_110px_32px] gap-4 px-5 py-4 cursor-pointer transition-all items-center",
              "hover:bg-white/[0.025]",
              i < filtered.length - 1 && "border-b border-white/[0.04]"
            )}
            onClick={() => setSelected(w)}
          >
            <p className="text-[10px] font-mono text-primary font-bold truncate">{w.id}</p>
            <p className="text-[10px] font-mono text-white/30 whitespace-nowrap">{w.date}</p>
            <div className="flex items-center gap-1.5">
              {CRYPTO_LOGOS[w.method] && <img src={CRYPTO_LOGOS[w.method]} alt={w.method} className="w-3.5 h-3.5 rounded-full" />}
              <p className={cn("text-[10px] font-mono font-bold", CRYPTO_COLOR[w.method] ?? "text-white/60")}>{w.method}</p>
            </div>
            <p className="text-[10px] font-mono text-white/20 truncate">{`${w.wallet.substring(0, 7)}...${w.wallet.slice(-5)}`}</p>
            <p className="text-sm font-mono font-bold text-white/80">{formatCurrency(w.amount)}</p>
            <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border", statusBadgeStyle(w.status))}>
              {w.status}
            </span>
            <ChevronRight size={12} className="text-white/15" />
          </div>
        ))}
      </motion.div>

      {/* Overlay + Detail panel */}
      <AnimatePresence>
        {selected && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
              className="fixed inset-0 bg-black/50 z-40" />
            <DetailPanel withdrawal={selected} onClose={() => setSelected(null)} />
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
