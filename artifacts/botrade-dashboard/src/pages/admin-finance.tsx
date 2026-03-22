import { useState } from "react";
import { useAdminFinanceTransactions, useAdminUsers } from "@/hooks/use-dashboard-data";
import { cn, formatCurrency } from "@/lib/utils";
import { Search, TrendingUp, TrendingDown, Lock, Unlock, Filter, Shield } from "lucide-react";
import { motion } from "framer-motion";

const RL = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[9px] font-mono tracking-[0.28em] text-white/25 uppercase select-none">{children}</p>
);
const rise = (d = 0) => ({
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] as any, delay: d } },
});

const TYPE_LABELS: Record<string, string> = {
  admin_credit: "Admin Credit", admin_debit: "Admin Debit",
  withdrawal_requested: "Withdrawal Lock", withdrawal_approved: "Withdrawal Sent",
  withdrawal_rejected: "Withdrawal Refund", withdrawal_cancelled: "Withdrawal Cancelled",
  deposit_confirmed: "Deposit", instance_allocation_locked: "Strategy Allocation",
  instance_allocation_released: "Strategy Return", bot_profit_credit: "Bot Profit",
  bot_loss_debit: "Bot Loss", capital_returned: "Capital Returned", refund_credit: "Refund",
};

const DIRECTION_CONFIG: Record<string, { color: string; sign: string }> = {
  credit: { color: "text-emerald-400", sign: "+" },
  debit:  { color: "text-red-400", sign: "−" },
  lock:   { color: "text-yellow-400", sign: "−" },
  unlock: { color: "text-blue-400/70", sign: "+" },
};

function formatDateTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + " " +
    d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
}

export default function AdminFinance() {
  const { data: txs, isLoading } = useAdminFinanceTransactions();
  const { data: users } = useAdminUsers();
  const [search, setSearch] = useState("");
  const [dirFilter, setDirFilter] = useState("All");
  const [userFilter, setUserFilter] = useState("All");

  const filtered = (txs || []).filter((t: any) => {
    const matchDir = dirFilter === "All" || t.direction === dirFilter.toLowerCase();
    const matchUser = userFilter === "All" || String(t.userId) === userFilter;
    const matchSearch = !search ||
      t.description?.toLowerCase().includes(search.toLowerCase()) ||
      t.userName?.toLowerCase().includes(search.toLowerCase()) ||
      t.referenceId?.toLowerCase().includes(search.toLowerCase()) ||
      t.type?.toLowerCase().includes(search.toLowerCase());
    return matchDir && matchUser && matchSearch;
  });

  const totalCredits = filtered.filter((t: any) => t.direction === "credit").reduce((s: number, t: any) => s + t.amount, 0);
  const totalDebits = filtered.filter((t: any) => t.direction === "debit").reduce((s: number, t: any) => s + t.amount, 0);
  const totalLocked = filtered.filter((t: any) => t.direction === "lock").reduce((s: number, t: any) => s + t.amount, 0);

  return (
    <motion.div initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }} className="pb-16">
      {/* Header */}
      <motion.div variants={rise(0)} className="flex items-end justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Shield size={11} className="text-primary/70" />
            <RL>Admin Terminal</RL>
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight">Finance Ledger</h1>
        </div>
        <p className="text-[9px] font-mono text-white/20">{filtered.length} transactions shown</p>
      </motion.div>

      {/* Stats */}
      <motion.div variants={rise(0.05)} className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: "Credits (filtered)", value: formatCurrency(totalCredits), color: "text-emerald-400" },
          { label: "Debits (filtered)", value: formatCurrency(totalDebits), color: "text-red-400" },
          { label: "Locked (filtered)", value: formatCurrency(totalLocked), color: "text-yellow-400" },
        ].map(s => (
          <div key={s.label} className="stat-card p-5">
            <RL>{s.label}</RL>
            <p className={cn("text-xl font-mono font-bold mt-2 tabular-nums", s.color)}>{s.value}</p>
          </div>
        ))}
      </motion.div>

      {/* Filters */}
      <motion.div variants={rise(0.08)} className="flex flex-col sm:flex-row gap-3 mb-4 flex-wrap items-center">
        <div className="relative max-w-xs">
          <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by user, type, reference..."
            className="input-dark pl-8"
          />
        </div>
        <div className="flex gap-2 items-center">
          {["All", "Credit", "Debit", "Lock", "Unlock"].map(d => (
            <button key={d} onClick={() => setDirFilter(d)} className={cn("chip-filter", dirFilter === d && "chip-active")}>{d}</button>
          ))}
        </div>
        {users && users.length > 0 && (
          <select
            value={userFilter} onChange={e => setUserFilter(e.target.value)}
            className="input-dark cursor-pointer"
            style={{ background: "rgba(255,255,255,0.03)", width: "auto" }}
          >
            <option value="All">All Users</option>
            {(users as any[]).map((u: any) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        )}
      </motion.div>

      {/* Ledger table */}
      <motion.div variants={rise(0.1)}>
        {isLoading ? (
          <div className="glass-card flex items-center justify-center h-48">
            <div className="w-5 h-5 border-2 border-white/20 border-t-white/60 rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="glass-card flex items-center justify-center py-16 text-[11px] font-mono text-white/15">No transactions found.</div>
        ) : (
          <div className="glass-card overflow-hidden overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-white/[0.055]">
                  {["Time", "User", "Type", "Direction", "Amount", "Avail. After", "Locked After", "Description"].map(h => (
                    <th key={h} className="px-5 py-3"><RL>{h}</RL></th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((t: any) => {
                  const dir = DIRECTION_CONFIG[t.direction] ?? { color: "text-white/30", sign: "" };
                  return (
                    <tr key={t.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                      <td className="px-5 py-3.5 font-mono text-[10px] text-white/25 whitespace-nowrap">{formatDateTime(t.createdAt)}</td>
                      <td className="px-5 py-3.5">
                        <p className="text-sm text-white/70">{t.userName}</p>
                        <p className="text-[10px] font-mono text-white/20">{t.userEmail}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-[10px] font-mono text-white/30 border border-white/[0.06] px-2 py-0.5 rounded-lg">
                          {TYPE_LABELS[t.type] ?? t.type}
                        </span>
                        {t.referenceId && <p className="text-[9px] font-mono text-white/15 mt-0.5">{t.referenceId}</p>}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={cn("text-xs font-mono uppercase tracking-wider", dir.color)}>{t.direction}</span>
                      </td>
                      <td className={cn("px-5 py-3.5 font-mono text-sm font-bold", dir.color)}>
                        {dir.sign}{formatCurrency(t.amount)}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-sm text-white/40">{formatCurrency(t.balanceAfterAvailable)}</td>
                      <td className="px-5 py-3.5 font-mono text-sm text-yellow-400/40">{formatCurrency(t.balanceAfterLocked)}</td>
                      <td className="px-5 py-3.5 text-[10px] text-white/25 max-w-[200px] truncate">{t.description}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
