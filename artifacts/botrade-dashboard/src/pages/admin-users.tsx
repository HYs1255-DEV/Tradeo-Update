import { useState } from "react";
import { useAdminUsers, useUpdateAdminUser } from "@/hooks/use-dashboard-data";
import { cn, formatCurrency } from "@/lib/utils";
import { Search, TrendingUp, TrendingDown, UserX, UserCheck, X, Lock, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const RL = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[9px] font-mono tracking-[0.28em] text-white/25 uppercase select-none">{children}</p>
);
const rise = (d = 0) => ({
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] as any, delay: d } },
});

function getInitials(name: string) {
  return name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();
}

const statusDot: Record<string, string> = {
  Active: "bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.6)]",
  VIP: "bg-yellow-400 shadow-[0_0_6px_rgba(250,204,21,0.6)]",
  Inactive: "bg-white/20",
  Suspended: "bg-red-400",
};
const accessColor: Record<string, string> = {
  Standard: "text-white/30", VIP: "text-yellow-400", Admin: "text-primary",
};

type AdminUser = {
  id: string; name: string; email: string; status: string; accessLevel: string;
  activeBots: number; joinDate: string; balance: string;
  availableBalance: number; lockedBalance: number; totalBalance: number;
};
type ModalMode = "profile" | "credit" | "debit";

export default function AdminUsers() {
  const { data: users, isLoading } = useAdminUsers();
  const updateUser = useUpdateAdminUser();
  const { toast } = useToast();

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>("profile");
  const [creditAmount, setCreditAmount] = useState("");
  const [creditNote, setCreditNote] = useState("");
  const [debitAmount, setDebitAmount] = useState("");
  const [debitNote, setDebitNote] = useState("");

  if (isLoading) return (
    <div className="animate-pulse space-y-4 pb-12">
      <div className="glass-card h-12" />
      <div className="grid grid-cols-4 gap-3">{[0,1,2,3].map(i => <div key={i} className="stat-card h-20" />)}</div>
      {[0,1,2,3,4].map(i => <div key={i} className="glass-card h-12" />)}
    </div>
  );

  const filtered = (users || []).filter((u: AdminUser) => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "All" || u.status === filterStatus;
    return matchSearch && matchStatus;
  });

  function closeModal() {
    setSelectedUser(null); setModalMode("profile");
    setCreditAmount(""); setCreditNote(""); setDebitAmount(""); setDebitNote("");
  }

  function handleCredit() {
    if (!selectedUser || !creditAmount) return;
    const amt = parseFloat(creditAmount);
    if (isNaN(amt) || amt <= 0) return;
    updateUser.mutate({ id: selectedUser.id, creditAmount: amt, creditNote: creditNote || undefined }, {
      onSuccess: () => { toast({ title: "Balance Credited", description: `+${formatCurrency(amt)} credited to ${selectedUser.name}.` }); closeModal(); },
      onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
    });
  }

  function handleDebit() {
    if (!selectedUser || !debitAmount) return;
    const amt = parseFloat(debitAmount);
    if (isNaN(amt) || amt <= 0) return;
    updateUser.mutate({ id: selectedUser.id, debitAmount: amt, debitNote: debitNote || undefined }, {
      onSuccess: () => { toast({ title: "Balance Debited", description: `−${formatCurrency(amt)} debited from ${selectedUser.name}.` }); closeModal(); },
      onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
    });
  }

  function handleStatusChange(userId: string, status: string, name: string) {
    updateUser.mutate({ id: userId, status }, {
      onSuccess: () => toast({ title: "Status Updated", description: `${name} status set to ${status}.` }),
      onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
    });
  }

  return (
    <motion.div initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }} className="pb-16">
      {/* Header */}
      <motion.div variants={rise(0)} className="flex items-end justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Shield size={11} className="text-primary/70" />
            <RL>Admin Terminal</RL>
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight">Manage Users</h1>
        </div>
        <p className="text-[9px] font-mono text-white/20">{users?.length ?? 0} registered</p>
      </motion.div>

      {/* Stats */}
      <motion.div variants={rise(0.05)} className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Total Users", value: users?.length || 0, color: "text-white/80" },
          { label: "Active", value: users?.filter((u: AdminUser) => u.status === "Active").length || 0, color: "text-emerald-400" },
          { label: "VIP", value: users?.filter((u: AdminUser) => u.status === "VIP" || u.accessLevel === "VIP").length || 0, color: "text-yellow-400" },
          { label: "Suspended", value: users?.filter((u: AdminUser) => u.status === "Suspended").length || 0, color: "text-red-400" },
        ].map(s => (
          <div key={s.label} className="stat-card p-5">
            <RL>{s.label}</RL>
            <p className={cn("text-2xl font-mono font-bold mt-2 tabular-nums", s.color)}>{s.value}</p>
          </div>
        ))}
      </motion.div>

      {/* Filters */}
      <motion.div variants={rise(0.08)} className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative max-w-xs">
          <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="input-dark pl-8"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {["All", "Active", "VIP", "Inactive", "Suspended"].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)} className={cn("chip-filter", filterStatus === s && "chip-active")}>{s}</button>
          ))}
        </div>
      </motion.div>

      {/* Table */}
      <motion.div variants={rise(0.1)} className="glass-card overflow-hidden overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-white/[0.055]">
              {["User", "Status", "Access", "Active Bots", "Available", "Locked", "Joined", ""].map(h => (
                <th key={h} className="px-5 py-3 text-left"><RL>{h}</RL></th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((u: AdminUser) => (
              <tr key={u.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/15 flex items-center justify-center text-[10px] font-mono text-primary/60 shrink-0">
                      {getInitials(u.name)}
                    </div>
                    <div>
                      <p className="text-sm text-white/80">{u.name}</p>
                      <p className="text-[10px] font-mono text-white/25">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <div className={cn("w-1.5 h-1.5 rounded-full", statusDot[u.status] || "bg-white/20")} />
                    <span className="text-xs text-white/50">{u.status}</span>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <span className={cn("text-xs font-mono", accessColor[u.accessLevel] || "text-white/30")}>{u.accessLevel}</span>
                </td>
                <td className="px-5 py-4 font-mono text-sm text-white/60">{u.activeBots}</td>
                <td className="px-5 py-4 font-mono text-sm text-white/80">{formatCurrency(u.availableBalance ?? 0)}</td>
                <td className="px-5 py-4">
                  {(u.lockedBalance ?? 0) > 0
                    ? <span className="font-mono text-sm text-yellow-400/60 flex items-center gap-1"><Lock size={10} />{formatCurrency(u.lockedBalance)}</span>
                    : <span className="text-white/15 font-mono">—</span>
                  }
                </td>
                <td className="px-5 py-4 font-mono text-xs text-white/25">{u.joinDate}</td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-1">
                    <button onClick={() => { setSelectedUser(u); setModalMode("profile"); }} className="px-2.5 py-1.5 text-[10px] font-mono text-white/30 hover:text-white/70 border border-white/[0.07] hover:border-white/20 rounded-lg transition-colors">
                      View
                    </button>
                    <button onClick={() => { setSelectedUser(u); setModalMode("credit"); }} className="p-1.5 text-white/20 hover:text-emerald-400 transition-colors rounded-lg hover:bg-emerald-400/[0.06]" title="Credit">
                      <TrendingUp size={13} />
                    </button>
                    <button onClick={() => { setSelectedUser(u); setModalMode("debit"); }} className="p-1.5 text-white/20 hover:text-red-400 transition-colors rounded-lg hover:bg-red-400/[0.06]" title="Debit">
                      <TrendingDown size={13} />
                    </button>
                    <button
                      onClick={() => handleStatusChange(u.id, u.status === "Active" ? "Suspended" : "Active", u.name)}
                      className="p-1.5 text-white/20 hover:text-yellow-400 transition-colors rounded-lg hover:bg-yellow-400/[0.06]"
                      title={u.status === "Active" ? "Suspend" : "Activate"}
                    >
                      {u.status === "Active" ? <UserX size={13} /> : <UserCheck size={13} />}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={8} className="px-5 py-12 text-center text-[11px] font-mono text-white/15">No users match this filter.</td></tr>
            )}
          </tbody>
        </table>
      </motion.div>

      {/* User Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-[2px]" onClick={closeModal}>
          <div className="glass-modal w-full max-w-lg" onClick={e => e.stopPropagation()}>
            {/* Header */}
            <div className="px-6 py-5 border-b border-white/[0.055] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-xs font-mono text-primary/60">
                  {getInitials(selectedUser.name)}
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{selectedUser.name}</p>
                  <p className="text-[10px] font-mono text-white/25">{selectedUser.email}</p>
                </div>
              </div>
              <button onClick={closeModal} className="btn-glass w-8 h-8 flex items-center justify-center rounded-xl text-white/40 hover:text-white">
                <X size={14} />
              </button>
            </div>

            {/* Balance */}
            <div className="grid grid-cols-3">
              {[
                { label: "Available", value: formatCurrency(selectedUser.availableBalance ?? 0), color: "text-white" },
                { label: "Locked", value: formatCurrency(selectedUser.lockedBalance ?? 0), color: "text-yellow-400" },
                { label: "Total", value: formatCurrency(selectedUser.totalBalance ?? 0), color: "text-white/40" },
              ].map((b, i) => (
                <div key={b.label} className={cn("px-5 py-4", i > 0 && "border-l border-white/[0.055]")}>
                  <RL>{b.label}</RL>
                  <p className={cn("text-base font-mono font-bold mt-1", b.color)}>{b.value}</p>
                </div>
              ))}
            </div>

            {/* Mode tabs */}
            <div className="flex border-b border-white/[0.055]">
              {(["profile", "credit", "debit"] as ModalMode[]).map(m => (
                <button key={m} onClick={() => setModalMode(m)}
                  className={cn("flex-1 py-3 text-[10px] font-mono tracking-[0.2em] uppercase transition-colors border-b-[1.5px] -mb-px",
                    modalMode === m ? "text-primary border-primary" : "text-white/20 border-transparent hover:text-white/50"
                  )}>
                  {m === "credit" ? "Credit +" : m === "debit" ? "Debit −" : "Profile"}
                </button>
              ))}
            </div>

            <div className="px-6 py-5">
              {modalMode === "profile" && (
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: "Active Bots", value: selectedUser.activeBots },
                    { label: "Joined", value: selectedUser.joinDate },
                    { label: "Access Level", value: selectedUser.accessLevel },
                    { label: "Status", value: selectedUser.status },
                  ].map(item => (
                    <div key={item.label} className="stat-card p-4 rounded-xl">
                      <RL>{item.label}</RL>
                      <p className="text-sm text-white/70 mt-1.5 font-mono">{item.value}</p>
                    </div>
                  ))}
                </div>
              )}

              {modalMode === "credit" && (
                <div className="space-y-4">
                  <p className="text-[10px] font-mono text-emerald-400/60 border-b border-emerald-400/10 pb-3">
                    Credits are added to available balance and recorded in the ledger.
                  </p>
                  <div>
                    <RL>Credit Amount (USD)</RL>
                    <div className="relative mt-2">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 font-mono text-sm pointer-events-none">$</span>
                      <input
                        type="number" value={creditAmount} onChange={e => setCreditAmount(e.target.value)}
                        placeholder="0.00" min="0.01" step="0.01"
                        className="input-dark pl-9"
                      />
                    </div>
                  </div>
                  <div>
                    <RL>Note (optional)</RL>
                    <input
                      type="text" value={creditNote} onChange={e => setCreditNote(e.target.value)}
                      placeholder="e.g. Deposit confirmed, referral bonus..."
                      className="input-dark mt-2"
                    />
                  </div>
                  <div className="flex gap-3 pt-1">
                    <button onClick={closeModal} className="btn-glass flex-1 py-2.5 text-xs font-mono rounded-xl">Cancel</button>
                    <button
                      onClick={handleCredit}
                      disabled={updateUser.isPending || !creditAmount}
                      className="flex-1 py-2.5 text-xs font-mono rounded-xl border border-emerald-500/25 text-emerald-400 bg-emerald-500/[0.08] hover:bg-emerald-500/[0.14] transition-colors disabled:opacity-40"
                    >
                      {updateUser.isPending ? "Processing..." : `Credit ${creditAmount ? formatCurrency(parseFloat(creditAmount) || 0) : "$0"}`}
                    </button>
                  </div>
                </div>
              )}

              {modalMode === "debit" && (
                <div className="space-y-4">
                  <p className="text-[10px] font-mono text-red-400/60 border-b border-red-400/10 pb-3">
                    Debits deducted from available balance only. Max: {formatCurrency(selectedUser.availableBalance ?? 0)}.
                  </p>
                  <div>
                    <RL>Debit Amount (USD)</RL>
                    <div className="relative mt-2">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 font-mono text-sm pointer-events-none">$</span>
                      <input
                        type="number" value={debitAmount} onChange={e => setDebitAmount(e.target.value)}
                        placeholder="0.00" min="0.01" max={selectedUser.availableBalance ?? 0} step="0.01"
                        className="input-dark pl-9"
                      />
                    </div>
                  </div>
                  <div>
                    <RL>Reason (optional)</RL>
                    <input
                      type="text" value={debitNote} onChange={e => setDebitNote(e.target.value)}
                      placeholder="e.g. Fee correction, adjustment..."
                      className="input-dark mt-2"
                    />
                  </div>
                  <div className="flex gap-3 pt-1">
                    <button onClick={closeModal} className="btn-glass flex-1 py-2.5 text-xs font-mono rounded-xl">Cancel</button>
                    <button
                      onClick={handleDebit}
                      disabled={updateUser.isPending || !debitAmount}
                      className="btn-danger-premium flex-1 py-2.5 text-xs font-mono rounded-xl disabled:opacity-40"
                    >
                      {updateUser.isPending ? "Processing..." : `Debit ${debitAmount ? formatCurrency(parseFloat(debitAmount) || 0) : "$0"}`}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
