import { useState } from "react";
import { useAdminUsers, useUpdateAdminUser } from "@/hooks/use-dashboard-data";
import { cn, formatCurrency } from "@/lib/utils";
import { Search, TrendingUp, TrendingDown, UserX, UserCheck, X, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const RL = ({ children }: { children: React.ReactNode }) => (
  <span className="text-[9px] font-mono tracking-[0.28em] text-white/20 uppercase select-none">{children}</span>
);
const Hr = () => <div className="w-full h-px bg-white/[0.055]" />;

function getInitials(name: string) {
  return name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();
}

const statusDot: Record<string, string> = {
  Active: "bg-green-400", VIP: "bg-yellow-400", Inactive: "bg-white/20", Suspended: "bg-red-400",
};
const accessColor: Record<string, string> = {
  Standard: "text-white/30", VIP: "text-yellow-400", Admin: "text-white",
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
    <div className="flex items-center justify-center h-[60vh]">
      <div className="w-5 h-5 border-2 border-white/20 border-t-white/60 rounded-full animate-spin" />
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
    <div className="pb-16">
      {/* Header */}
      <div className="px-6 pt-8 pb-6">
        <RL>Admin Terminal</RL>
        <h1 className="text-2xl font-bold text-white mt-2 tracking-tight">Manage Users</h1>
        <p className="text-[11px] text-white/25 mt-1">Manage users, access levels, and account finances.</p>
      </div>
      <Hr />

      {/* Stats strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4">
        {[
          { label: "Total Users", value: users?.length || 0 },
          { label: "Active", value: users?.filter((u: AdminUser) => u.status === "Active").length || 0 },
          { label: "VIP", value: users?.filter((u: AdminUser) => u.status === "VIP" || u.accessLevel === "VIP").length || 0 },
          { label: "Suspended", value: users?.filter((u: AdminUser) => u.status === "Suspended").length || 0 },
        ].map((s, i) => (
          <div key={s.label} className={`px-6 py-5 ${i > 0 ? "border-l border-white/[0.055]" : ""}`}>
            <RL>{s.label}</RL>
            <p className="text-2xl font-mono font-bold text-white mt-2">{s.value}</p>
          </div>
        ))}
      </div>
      <Hr />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 px-6 py-4 border-b border-white/[0.055]">
        <div className="relative flex-1">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full pl-9 pr-4 py-2 bg-transparent border-b border-white/[0.08] text-sm text-white placeholder:text-white/15 focus:outline-none focus:border-white/25 transition-colors"
          />
        </div>
        <div className="flex gap-1">
          {["All", "Active", "VIP", "Inactive", "Suspended"].map(s => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={cn(
                "px-3 py-1.5 text-[10px] font-mono tracking-widest uppercase transition-colors",
                filterStatus === s ? "text-white border-b border-white/40" : "text-white/20 hover:text-white/50"
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-white/[0.055]">
              {["User", "Status", "Access", "Active Bots", "Available", "Locked", "Joined", ""].map(h => (
                <th key={h} className="px-5 py-3 text-left">
                  <RL>{h}</RL>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((u: AdminUser) => (
              <tr key={u.id} className="border-b border-white/[0.03] hover:bg-white/[0.015] transition-colors">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white/[0.04] border border-white/[0.07] flex items-center justify-center text-[10px] font-mono text-white/40 shrink-0">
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
                    <button onClick={() => { setSelectedUser(u); setModalMode("profile"); }} className="px-2 py-1 text-[10px] font-mono text-white/30 hover:text-white/70 border border-white/[0.07] hover:border-white/20 transition-colors">
                      View
                    </button>
                    <button onClick={() => { setSelectedUser(u); setModalMode("credit"); }} className="p-1.5 text-white/20 hover:text-green-400 transition-colors" title="Credit">
                      <TrendingUp size={13} />
                    </button>
                    <button onClick={() => { setSelectedUser(u); setModalMode("debit"); }} className="p-1.5 text-white/20 hover:text-red-400 transition-colors" title="Debit">
                      <TrendingDown size={13} />
                    </button>
                    <button
                      onClick={() => handleStatusChange(u.id, u.status === "Active" ? "Suspended" : "Active", u.name)}
                      className="p-1.5 text-white/20 hover:text-yellow-400 transition-colors"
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
      </div>

      {/* User Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4" onClick={closeModal}>
          <div className="bg-[#07080D] border border-white/[0.08] w-full max-w-lg" onClick={e => e.stopPropagation()}>
            {/* Header */}
            <div className="px-6 py-5 border-b border-white/[0.06] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/[0.04] border border-white/[0.07] flex items-center justify-center text-xs font-mono text-white/40">
                  {getInitials(selectedUser.name)}
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{selectedUser.name}</p>
                  <p className="text-[10px] font-mono text-white/25">{selectedUser.email}</p>
                </div>
              </div>
              <button onClick={closeModal} className="text-white/20 hover:text-white/60 transition-colors"><X size={16} /></button>
            </div>

            {/* Balance */}
            <div className="grid grid-cols-3 border-b border-white/[0.06]">
              {[
                { label: "Available", value: formatCurrency(selectedUser.availableBalance ?? 0), color: "text-white" },
                { label: "Locked", value: formatCurrency(selectedUser.lockedBalance ?? 0), color: "text-yellow-400" },
                { label: "Total", value: formatCurrency(selectedUser.totalBalance ?? 0), color: "text-white/40" },
              ].map((b, i) => (
                <div key={b.label} className={`px-4 py-4 ${i > 0 ? "border-l border-white/[0.06]" : ""}`}>
                  <RL>{b.label}</RL>
                  <p className={`text-base font-mono font-bold mt-1 ${b.color}`}>{b.value}</p>
                </div>
              ))}
            </div>

            {/* Mode tabs */}
            <div className="flex border-b border-white/[0.06]">
              {(["profile", "credit", "debit"] as ModalMode[]).map(m => (
                <button
                  key={m}
                  onClick={() => setModalMode(m)}
                  className={cn(
                    "flex-1 py-3 text-[10px] font-mono tracking-widest uppercase transition-colors border-b",
                    modalMode === m ? "text-white border-white/40" : "text-white/20 hover:text-white/50 border-transparent"
                  )}
                >
                  {m === "credit" ? "Credit +" : m === "debit" ? "Debit −" : "Profile"}
                </button>
              ))}
            </div>

            <div className="px-6 py-5">
              {modalMode === "profile" && (
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "Active Bots", value: selectedUser.activeBots },
                    { label: "Joined", value: selectedUser.joinDate },
                    { label: "Access Level", value: selectedUser.accessLevel },
                    { label: "Status", value: selectedUser.status },
                  ].map(item => (
                    <div key={item.label} className="border-b border-white/[0.05] pb-3">
                      <RL>{item.label}</RL>
                      <p className="text-sm text-white/70 mt-1">{item.value}</p>
                    </div>
                  ))}
                </div>
              )}

              {modalMode === "credit" && (
                <div className="space-y-4">
                  <p className="text-[10px] font-mono text-green-400/60 border-b border-green-400/10 pb-3">
                    Credits are added to available balance and recorded in the ledger.
                  </p>
                  <div>
                    <RL>Credit Amount (USD)</RL>
                    <div className="flex items-center mt-2">
                      <span className="text-white/30 mr-2 font-mono">$</span>
                      <input
                        type="number" value={creditAmount} onChange={e => setCreditAmount(e.target.value)}
                        placeholder="0.00" min="0.01" step="0.01"
                        className="flex-1 bg-transparent border-b border-white/[0.08] py-2 text-sm text-white focus:outline-none focus:border-white/25 font-mono placeholder:text-white/15 transition-colors"
                      />
                    </div>
                  </div>
                  <div>
                    <RL>Note (optional)</RL>
                    <input
                      type="text" value={creditNote} onChange={e => setCreditNote(e.target.value)}
                      placeholder="e.g. Deposit confirmed, referral bonus..."
                      className="w-full mt-2 bg-transparent border-b border-white/[0.08] py-2 text-sm text-white focus:outline-none focus:border-white/25 placeholder:text-white/15 transition-colors"
                    />
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button onClick={closeModal} className="flex-1 py-2.5 border border-white/[0.08] text-xs font-mono text-white/30 hover:text-white/60 transition-colors">Cancel</button>
                    <button
                      onClick={handleCredit}
                      disabled={updateUser.isPending || !creditAmount}
                      className="flex-1 py-2.5 bg-green-500/[0.12] border border-green-500/20 text-green-400 text-xs font-mono hover:bg-green-500/20 transition-colors disabled:opacity-40"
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
                    <div className="flex items-center mt-2">
                      <span className="text-white/30 mr-2 font-mono">$</span>
                      <input
                        type="number" value={debitAmount} onChange={e => setDebitAmount(e.target.value)}
                        placeholder="0.00" min="0.01" max={selectedUser.availableBalance ?? 0} step="0.01"
                        className="flex-1 bg-transparent border-b border-white/[0.08] py-2 text-sm text-white focus:outline-none focus:border-white/25 font-mono placeholder:text-white/15 transition-colors"
                      />
                    </div>
                  </div>
                  <div>
                    <RL>Reason (optional)</RL>
                    <input
                      type="text" value={debitNote} onChange={e => setDebitNote(e.target.value)}
                      placeholder="e.g. Fee correction, adjustment..."
                      className="w-full mt-2 bg-transparent border-b border-white/[0.08] py-2 text-sm text-white focus:outline-none focus:border-white/25 placeholder:text-white/15 transition-colors"
                    />
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button onClick={closeModal} className="flex-1 py-2.5 border border-white/[0.08] text-xs font-mono text-white/30 hover:text-white/60 transition-colors">Cancel</button>
                    <button
                      onClick={handleDebit}
                      disabled={updateUser.isPending || !debitAmount}
                      className="flex-1 py-2.5 bg-red-500/[0.12] border border-red-500/20 text-red-400 text-xs font-mono hover:bg-red-500/20 transition-colors disabled:opacity-40"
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
    </div>
  );
}
