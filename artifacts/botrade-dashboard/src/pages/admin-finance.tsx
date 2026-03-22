import { useState } from "react";
import { motion } from "framer-motion";
import { useAdminFinanceTransactions, useAdminUsers } from "@/hooks/use-dashboard-data";
import { Card, Badge } from "@/components/ui/core";
import { cn, formatCurrency } from "@/lib/utils";
import { Wallet, Search, TrendingUp, TrendingDown, Lock, Unlock, ArrowUpRight, ArrowDownRight, Filter } from "lucide-react";

const cv = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const iv = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } } };

const TYPE_LABELS: Record<string, string> = {
  admin_credit: "Admin Credit",
  admin_debit: "Admin Debit",
  withdrawal_requested: "Withdrawal Lock",
  withdrawal_approved: "Withdrawal Sent",
  withdrawal_rejected: "Withdrawal Refund",
  withdrawal_cancelled: "Withdrawal Cancelled",
  deposit_confirmed: "Deposit",
  instance_allocation_locked: "Strategy Allocation",
  instance_allocation_released: "Strategy Return",
  bot_profit_credit: "Bot Profit",
  bot_loss_debit: "Bot Loss",
  capital_returned: "Capital Returned",
  refund_credit: "Refund",
};

const DIRECTION_CONFIG: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  credit: { label: "Credit", color: "text-green-400", icon: <TrendingUp size={13} /> },
  debit: { label: "Debit", color: "text-red-400", icon: <TrendingDown size={13} /> },
  lock: { label: "Lock", color: "text-yellow-400", icon: <Lock size={13} /> },
  unlock: { label: "Unlock", color: "text-blue-400", icon: <Unlock size={13} /> },
};

function formatDateTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + " " + d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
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
    <motion.div variants={cv} initial="hidden" animate="show" className="space-y-8 pb-12 max-w-7xl mx-auto">
      <div>
        <p className="text-[10px] font-mono tracking-[0.2em] text-primary/50 uppercase mb-2">Admin Terminal</p>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">Finance Ledger</h1>
        <p className="text-sm text-muted-foreground/60 mt-1">Complete audit trail of all wallet transactions across the platform.</p>
      </div>

      {/* Summary Cards */}
      <motion.div variants={iv} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <ArrowUpRight size={14} className="text-green-400" />
            <p className="text-[10px] text-muted-foreground/60 uppercase tracking-widest font-semibold">Credits (filtered)</p>
          </div>
          <p className="text-xl font-display font-bold text-green-400">{formatCurrency(totalCredits)}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <ArrowDownRight size={14} className="text-red-400" />
            <p className="text-[10px] text-muted-foreground/60 uppercase tracking-widest font-semibold">Debits (filtered)</p>
          </div>
          <p className="text-xl font-display font-bold text-red-400">{formatCurrency(totalDebits)}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Lock size={14} className="text-yellow-400" />
            <p className="text-[10px] text-muted-foreground/60 uppercase tracking-widest font-semibold">Locked (filtered)</p>
          </div>
          <p className="text-xl font-display font-bold text-yellow-400">{formatCurrency(totalLocked)}</p>
        </Card>
      </motion.div>

      {/* Filters */}
      <motion.div variants={iv} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by user, type, reference..." className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
        </div>
        <div className="flex gap-2 flex-wrap items-center">
          <Filter size={13} className="text-muted-foreground/50" />
          {["All", "Credit", "Debit", "Lock", "Unlock"].map(d => (
            <button key={d} onClick={() => setDirFilter(d)} className={cn("px-3 py-2 rounded-lg text-xs font-medium transition-all", dirFilter === d ? "bg-primary text-white" : "bg-white/5 text-muted-foreground hover:text-white hover:bg-white/10")}>
              {d}
            </button>
          ))}
        </div>
        {users && users.length > 0 && (
          <select value={userFilter} onChange={e => setUserFilter(e.target.value)}
            className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-primary/50">
            <option value="All">All Users</option>
            {(users as any[]).map((u: any) => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
        )}
      </motion.div>

      {/* Ledger Table */}
      <motion.div variants={iv}>
        <Card className="overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center h-48"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground/40">
              <Wallet size={32} className="mb-3" />
              <p className="text-sm">No transactions found</p>
              <p className="text-xs mt-1">Transactions appear here as users make deposits and withdrawals</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-[10px] uppercase tracking-widest text-muted-foreground/50 bg-white/[0.02] border-b border-white/5">
                  <tr>
                    <th className="px-5 py-3.5 font-medium">Time</th>
                    <th className="px-5 py-3.5 font-medium">User</th>
                    <th className="px-5 py-3.5 font-medium">Type</th>
                    <th className="px-5 py-3.5 font-medium">Direction</th>
                    <th className="px-5 py-3.5 font-medium text-right">Amount</th>
                    <th className="px-5 py-3.5 font-medium text-right">Avail. After</th>
                    <th className="px-5 py-3.5 font-medium text-right">Locked After</th>
                    <th className="px-5 py-3.5 font-medium">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.035]">
                  {filtered.map((t: any) => {
                    const dir = DIRECTION_CONFIG[t.direction] ?? { label: t.direction, color: "text-muted-foreground", icon: null };
                    return (
                      <tr key={t.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="px-5 py-3 text-muted-foreground/50 font-mono text-[11px] whitespace-nowrap">{formatDateTime(t.createdAt)}</td>
                        <td className="px-5 py-3">
                          <p className="text-white/80 text-sm font-medium">{t.userName}</p>
                          <p className="text-muted-foreground/40 text-[10px]">{t.userEmail}</p>
                        </td>
                        <td className="px-5 py-3">
                          <span className="text-xs text-muted-foreground/70 bg-white/[0.04] px-2 py-0.5 rounded-full font-mono">
                            {TYPE_LABELS[t.type] ?? t.type}
                          </span>
                          {t.referenceId && (
                            <p className="text-[10px] text-muted-foreground/35 font-mono mt-0.5">{t.referenceId}</p>
                          )}
                        </td>
                        <td className="px-5 py-3">
                          <span className={cn("flex items-center gap-1 text-xs font-semibold", dir.color)}>
                            {dir.icon}{dir.label}
                          </span>
                        </td>
                        <td className={cn("px-5 py-3 text-right font-bold font-mono text-sm", dir.color)}>
                          {t.direction === "debit" || t.direction === "lock" ? "−" : "+"}{formatCurrency(t.amount)}
                        </td>
                        <td className="px-5 py-3 text-right font-mono text-sm text-white/60">{formatCurrency(t.balanceAfterAvailable)}</td>
                        <td className="px-5 py-3 text-right font-mono text-sm text-yellow-400/60">{formatCurrency(t.balanceAfterLocked)}</td>
                        <td className="px-5 py-3 text-muted-foreground/55 text-xs max-w-[220px] truncate">{t.description}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </motion.div>

      {filtered.length > 0 && (
        <p className="text-center text-xs text-muted-foreground/30">
          Showing {filtered.length} transaction{filtered.length !== 1 ? "s" : ""}
        </p>
      )}
    </motion.div>
  );
}
