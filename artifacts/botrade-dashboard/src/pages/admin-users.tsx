import { useState } from "react";
import { motion } from "framer-motion";
import { useAdminUsers, useUpdateAdminUser } from "@/hooks/use-dashboard-data";
import { Card, Badge, Button } from "@/components/ui/core";
import { cn, formatCurrency } from "@/lib/utils";
import { Users, Search, ShieldCheck, UserX, UserCheck, TrendingUp, TrendingDown, X, Lock, Wallet, ChevronDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const cv = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const iv = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } } };

const statusColor: Record<string, string> = { Active: "success", VIP: "vip", Inactive: "pending", Suspended: "destructive" };
const accessColor: Record<string, string> = { Standard: "text-muted-foreground", VIP: "text-yellow-400", Admin: "text-primary" };

function getInitials(name: string) { return name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase(); }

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

  if (isLoading) return <div className="flex items-center justify-center h-[60vh]"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  const filtered = (users || []).filter((u: AdminUser) => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "All" || u.status === filterStatus;
    return matchSearch && matchStatus;
  });

  function closeModal() {
    setSelectedUser(null);
    setModalMode("profile");
    setCreditAmount(""); setCreditNote("");
    setDebitAmount(""); setDebitNote("");
  }

  function handleCredit() {
    if (!selectedUser || !creditAmount) return;
    const amt = parseFloat(creditAmount);
    if (isNaN(amt) || amt <= 0) return;
    updateUser.mutate({ id: selectedUser.id, creditAmount: amt, creditNote: creditNote || undefined }, {
      onSuccess: () => {
        toast({ title: "Balance Credited", description: `+${formatCurrency(amt)} credited to ${selectedUser.name}. Transaction logged.` });
        closeModal();
      },
      onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
    });
  }

  function handleDebit() {
    if (!selectedUser || !debitAmount) return;
    const amt = parseFloat(debitAmount);
    if (isNaN(amt) || amt <= 0) return;
    updateUser.mutate({ id: selectedUser.id, debitAmount: amt, debitNote: debitNote || undefined }, {
      onSuccess: () => {
        toast({ title: "Balance Debited", description: `−${formatCurrency(amt)} debited from ${selectedUser.name}. Transaction logged.` });
        closeModal();
      },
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
    <motion.div variants={cv} initial="hidden" animate="show" className="space-y-8 pb-12 max-w-7xl mx-auto">
      <div>
        <p className="text-[10px] font-mono tracking-[0.2em] text-primary/50 uppercase mb-2">Admin Terminal</p>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">Manage Users</h1>
        <p className="text-muted-foreground mt-1">Manage users, access levels, and account finances.</p>
      </div>

      <motion.div variants={iv} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email..." className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {["All", "Active", "VIP", "Inactive", "Suspended"].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)} className={cn("px-3 py-2 rounded-lg text-xs font-medium transition-all", filterStatus === s ? "bg-primary text-white" : "bg-white/5 text-muted-foreground hover:text-white hover:bg-white/10")}>
              {s}
            </button>
          ))}
        </div>
      </motion.div>

      <motion.div variants={iv}>
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-muted-foreground bg-white/[0.02] border-b border-white/5">
                <tr>
                  <th className="px-5 py-4 font-medium">User</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Access</th>
                  <th className="px-5 py-4 font-medium">Active Bots</th>
                  <th className="px-5 py-4 font-medium">Available</th>
                  <th className="px-5 py-4 font-medium">Locked</th>
                  <th className="px-5 py-4 font-medium">Joined</th>
                  <th className="px-5 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((u: AdminUser) => (
                  <tr key={u.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary text-xs font-bold flex-shrink-0">{getInitials(u.name)}</div>
                        <div>
                          <p className="font-medium text-white">{u.name}</p>
                          <p className="text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4"><Badge variant={statusColor[u.status] as any}>{u.status}</Badge></td>
                    <td className="px-5 py-4"><span className={cn("text-xs font-semibold", accessColor[u.accessLevel])}>{u.accessLevel}</span></td>
                    <td className="px-5 py-4 text-white font-medium">{u.activeBots}</td>
                    <td className="px-5 py-4">
                      <span className="text-primary font-semibold font-mono text-sm">{formatCurrency(u.availableBalance ?? 0)}</span>
                    </td>
                    <td className="px-5 py-4">
                      {(u.lockedBalance ?? 0) > 0
                        ? <span className="text-yellow-400/80 font-mono text-sm flex items-center gap-1"><Lock size={11} />{formatCurrency(u.lockedBalance)}</span>
                        : <span className="text-muted-foreground/40 text-sm">—</span>
                      }
                    </td>
                    <td className="px-5 py-4 text-muted-foreground text-xs">{u.joinDate}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => { setSelectedUser(u); setModalMode("profile"); }} className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-white transition-colors">Profile</button>
                        <button onClick={() => { setSelectedUser(u); setModalMode("credit"); }} className="p-1.5 rounded-lg bg-white/5 hover:bg-green-500/20 hover:text-green-400 text-muted-foreground transition-colors" title="Credit balance"><TrendingUp size={14} /></button>
                        <button onClick={() => { setSelectedUser(u); setModalMode("debit"); }} className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 hover:text-red-400 text-muted-foreground transition-colors" title="Debit balance"><TrendingDown size={14} /></button>
                        <button onClick={() => handleStatusChange(u.id, u.status === "Active" ? "Suspended" : "Active", u.name)} className="p-1.5 rounded-lg bg-white/5 hover:bg-yellow-500/20 hover:text-yellow-400 text-muted-foreground transition-colors" title={u.status === "Active" ? "Suspend" : "Activate"}>
                          {u.status === "Active" ? <UserX size={14} /> : <UserCheck size={14} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={8} className="px-5 py-8 text-center text-muted-foreground text-sm">No users match this filter.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </motion.div>

      {/* User Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={closeModal}>
          <div className="bg-[#131318] border border-white/10 rounded-2xl max-w-lg w-full p-6 relative" onClick={e => e.stopPropagation()}>
            <button onClick={closeModal} className="absolute top-4 right-4 text-muted-foreground hover:text-white"><X size={18} /></button>

            {/* User header */}
            <div className="flex items-center gap-4 mb-5">
              <div className="w-14 h-14 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary text-xl font-bold">{getInitials(selectedUser.name)}</div>
              <div>
                <h2 className="text-lg font-bold text-white">{selectedUser.name}</h2>
                <p className="text-sm text-muted-foreground">{selectedUser.email}</p>
                <div className="flex gap-2 mt-1">
                  <Badge variant={statusColor[selectedUser.status] as any}>{selectedUser.status}</Badge>
                  <span className={cn("text-xs font-semibold", accessColor[selectedUser.accessLevel])}>{selectedUser.accessLevel}</span>
                </div>
              </div>
            </div>

            {/* Balance summary */}
            <div className="grid grid-cols-3 gap-2 mb-5">
              <div className="p-3 rounded-lg bg-primary/5 border border-primary/15 text-center">
                <p className="text-[10px] text-muted-foreground/50 uppercase tracking-widest mb-1">Available</p>
                <p className="text-sm font-bold text-primary">{formatCurrency(selectedUser.availableBalance ?? 0)}</p>
              </div>
              <div className="p-3 rounded-lg bg-yellow-500/5 border border-yellow-500/15 text-center">
                <p className="text-[10px] text-muted-foreground/50 uppercase tracking-widest mb-1">Locked</p>
                <p className="text-sm font-bold text-yellow-400">{formatCurrency(selectedUser.lockedBalance ?? 0)}</p>
              </div>
              <div className="p-3 rounded-lg bg-white/[0.03] border border-white/[0.07] text-center">
                <p className="text-[10px] text-muted-foreground/50 uppercase tracking-widest mb-1">Total</p>
                <p className="text-sm font-bold text-white">{formatCurrency(selectedUser.totalBalance ?? 0)}</p>
              </div>
            </div>

            {/* Mode tabs */}
            <div className="flex gap-1 mb-5 bg-white/[0.03] p-1 rounded-lg">
              {(["profile", "credit", "debit"] as ModalMode[]).map(m => (
                <button key={m} onClick={() => setModalMode(m)} className={cn("flex-1 py-1.5 rounded-md text-xs font-medium capitalize transition-all", modalMode === m ? "bg-primary text-white" : "text-muted-foreground hover:text-white")}>
                  {m === "credit" ? "Credit +" : m === "debit" ? "Debit −" : "Profile"}
                </button>
              ))}
            </div>

            {modalMode === "profile" && (
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Active Bots", value: selectedUser.activeBots },
                  { label: "Joined", value: selectedUser.joinDate },
                  { label: "Access Level", value: selectedUser.accessLevel },
                  { label: "Status", value: selectedUser.status },
                ].map(item => (
                  <div key={item.label} className="p-3 rounded-lg bg-white/[0.03] border border-white/5">
                    <p className="text-xs text-muted-foreground mb-1">{item.label}</p>
                    <p className="text-sm font-semibold text-white">{item.value}</p>
                  </div>
                ))}
              </div>
            )}

            {modalMode === "credit" && (
              <div className="space-y-4">
                <div className="rounded-xl border border-green-500/15 bg-green-500/[0.03] p-3 text-xs text-green-400/80">
                  Credits are added to the user's available balance and recorded in the transaction ledger.
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1.5 font-medium">Credit Amount (USD)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                    <input type="number" value={creditAmount} onChange={e => setCreditAmount(e.target.value)} placeholder="0.00" min="0.01" step="0.01"
                      className="w-full pl-7 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-primary/50" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1.5 font-medium">Note (optional)</label>
                  <input type="text" value={creditNote} onChange={e => setCreditNote(e.target.value)} placeholder="e.g. Deposit confirmed, referral bonus..."
                    className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-primary/50" />
                </div>
                <div className="flex gap-3 pt-1">
                  <Button variant="outline" className="flex-1" onClick={closeModal} disabled={updateUser.isPending}>Cancel</Button>
                  <Button className="flex-1 bg-green-600 hover:bg-green-500" onClick={handleCredit} disabled={updateUser.isPending || !creditAmount}>
                    {updateUser.isPending ? "Crediting..." : `Credit ${creditAmount ? formatCurrency(parseFloat(creditAmount) || 0) : "$0"}`}
                  </Button>
                </div>
              </div>
            )}

            {modalMode === "debit" && (
              <div className="space-y-4">
                <div className="rounded-xl border border-red-500/15 bg-red-500/[0.03] p-3 text-xs text-red-400/80">
                  Debits are deducted from available balance only. This action is logged. Max: {formatCurrency(selectedUser.availableBalance ?? 0)}.
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1.5 font-medium">Debit Amount (USD)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                    <input type="number" value={debitAmount} onChange={e => setDebitAmount(e.target.value)} placeholder="0.00" min="0.01" max={selectedUser.availableBalance ?? 0} step="0.01"
                      className="w-full pl-7 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-primary/50" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1.5 font-medium">Reason (optional)</label>
                  <input type="text" value={debitNote} onChange={e => setDebitNote(e.target.value)} placeholder="e.g. Fee correction, adjustment..."
                    className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-primary/50" />
                </div>
                <div className="flex gap-3 pt-1">
                  <Button variant="outline" className="flex-1" onClick={closeModal} disabled={updateUser.isPending}>Cancel</Button>
                  <Button className="flex-1 bg-red-600 hover:bg-red-500" onClick={handleDebit} disabled={updateUser.isPending || !debitAmount}>
                    {updateUser.isPending ? "Debiting..." : `Debit ${debitAmount ? formatCurrency(parseFloat(debitAmount) || 0) : "$0"}`}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
}
