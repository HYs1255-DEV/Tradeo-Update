import { useState } from "react";
import { motion } from "framer-motion";
import { useAllWithdrawals, useUpdateWithdrawalStatus } from "@/hooks/use-dashboard-data";
import { Card, Badge, Button } from "@/components/ui/core";
import { cn, formatCurrency } from "@/lib/utils";
import { ArrowDownCircle, Search, Check, X, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const cv = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const iv = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } } };

export default function AdminWithdrawals() {
  const { data: withdrawals, isLoading } = useAllWithdrawals();
  const updateStatus = useUpdateWithdrawalStatus();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterMethod, setFilterMethod] = useState("All");
  const [adminNote, setAdminNote] = useState<Record<string, string>>({});
  const [noteOpen, setNoteOpen] = useState<string | null>(null);

  if (isLoading) return <div className="flex items-center justify-center h-[60vh]"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  const filtered = (withdrawals || []).filter(w => {
    const matchSearch = w.userName.toLowerCase().includes(search.toLowerCase()) || w.userEmail.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "All" || w.status === filterStatus;
    const matchMethod = filterMethod === "All" || w.method === filterMethod;
    return matchSearch && matchStatus && matchMethod;
  });

  const handle = (id: string, status: "Approved" | "Rejected") => {
    updateStatus.mutate({ id, status, adminNote: adminNote[id] }, {
      onSuccess: () => {
        toast({ title: `Withdrawal ${status}`, description: `Request has been marked as ${status.toLowerCase()}.`, variant: status === "Rejected" ? "destructive" : "default" });
        setNoteOpen(null);
      }
    });
  };

  const cryptoColor: Record<string, string> = { BTC: "text-orange-400", ETH: "text-blue-400", LTC: "text-gray-300" };
  const pending = filtered.filter(w => w.status === "Pending").length;
  const totalPendingValue = filtered.filter(w => w.status === "Pending").reduce((s, w) => s + w.amount, 0);

  return (
    <motion.div variants={cv} initial="hidden" animate="show" className="space-y-8 pb-12 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight flex items-center gap-3">
          <ArrowDownCircle className="text-primary w-7 h-7" /> Withdrawal Requests
        </h1>
        <p className="text-muted-foreground mt-1">Review and process all user crypto withdrawal requests.</p>
      </div>

      <motion.div variants={iv} className="grid grid-cols-3 gap-4">
        {[
          { label: "Pending", value: pending, color: "text-yellow-400" },
          { label: "Pending Value", value: `$${totalPendingValue.toLocaleString()}`, color: "text-white" },
          { label: "Total Requests", value: filtered.length, color: "text-muted-foreground" },
        ].map(s => (
          <Card key={s.label} className="p-4">
            <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
            <p className={cn("text-2xl font-display font-bold", s.color)}>{s.value}</p>
          </Card>
        ))}
      </motion.div>

      <motion.div variants={iv} className="flex flex-col sm:flex-row gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by user..." className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {["All", "Pending", "Approved", "Rejected"].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)} className={cn("px-3 py-2 rounded-lg text-xs font-medium transition-all", filterStatus === s ? "bg-primary text-white" : "bg-white/5 text-muted-foreground hover:text-white")}>{s}</button>
          ))}
        </div>
        <div className="flex gap-2">
          {["All", "BTC", "ETH", "LTC"].map(m => (
            <button key={m} onClick={() => setFilterMethod(m)} className={cn("px-3 py-2 rounded-lg text-xs font-medium transition-all", filterMethod === m ? "bg-primary/20 text-primary border border-primary/30" : "bg-white/5 text-muted-foreground hover:text-white")}>{m}</button>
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
                  <th className="px-5 py-4 font-medium">Date</th>
                  <th className="px-5 py-4 font-medium">Crypto</th>
                  <th className="px-5 py-4 font-medium">Wallet</th>
                  <th className="px-5 py-4 font-medium">Amount</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Admin Note</th>
                  <th className="px-5 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map(w => (
                  <>
                    <tr key={w.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-5 py-4">
                        <p className="font-medium text-white">{w.userName}</p>
                        <p className="text-xs text-muted-foreground">{w.userEmail}</p>
                      </td>
                      <td className="px-5 py-4 text-muted-foreground whitespace-nowrap text-xs">{w.date}</td>
                      <td className="px-5 py-4 font-bold"><span className={cryptoColor[w.method] || "text-white"}>{w.method}</span></td>
                      <td className="px-5 py-4 text-muted-foreground font-mono text-xs">{w.wallet.substring(0, 8)}...{w.wallet.slice(-5)}</td>
                      <td className="px-5 py-4 text-white font-semibold whitespace-nowrap">{formatCurrency(w.amount)}</td>
                      <td className="px-5 py-4"><Badge variant={w.status === "Approved" ? "success" : w.status === "Rejected" ? "destructive" : "pending"}>{w.status}</Badge></td>
                      <td className="px-5 py-4 text-muted-foreground text-xs max-w-[160px] italic">{w.adminNote || "—"}</td>
                      <td className="px-5 py-4">
                        {w.status === "Pending" && (
                          <div className="flex items-center justify-end gap-1">
                            <button onClick={() => handle(w.id, "Approved")} className="p-1.5 rounded-lg bg-green-500/10 hover:bg-green-500/20 text-green-400 transition-colors" title="Approve"><Check size={14} /></button>
                            <button onClick={() => handle(w.id, "Rejected")} className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors" title="Reject"><X size={14} /></button>
                            <button onClick={() => setNoteOpen(noteOpen === w.id ? null : w.id)} className="p-1.5 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 transition-colors" title="Add note"><Info size={14} /></button>
                          </div>
                        )}
                      </td>
                    </tr>
                    {noteOpen === w.id && (
                      <tr key={`note-${w.id}`}>
                        <td colSpan={8} className="px-5 pb-3">
                          <div className="flex gap-2">
                            <input value={adminNote[w.id] || ""} onChange={e => setAdminNote(prev => ({ ...prev, [w.id]: e.target.value }))} placeholder="Add admin note..." className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
                            <button onClick={() => handle(w.id, "Approved")} className="px-3 py-2 bg-green-500/20 text-green-400 rounded-lg text-xs font-medium hover:bg-green-500/30">Approve</button>
                            <button onClick={() => handle(w.id, "Rejected")} className="px-3 py-2 bg-red-500/20 text-red-400 rounded-lg text-xs font-medium hover:bg-red-500/30">Reject</button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
