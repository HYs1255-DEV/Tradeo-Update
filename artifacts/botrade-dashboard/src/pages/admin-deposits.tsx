import { useState } from "react";
import { motion as m } from "framer-motion";
import { useAdminDeposits, useAdminProcessDeposit } from "@/hooks/use-dashboard-data";
import { formatCurrency, cn } from "@/lib/utils";
import { CheckCircle2, XCircle, Loader2, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const RL = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[9px] font-mono tracking-[0.28em] text-white/25 uppercase select-none">{children}</p>
);
const rise = (d = 0) => ({
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] as any, delay: d } },
});

const CRYPTO_LOGOS: Record<string, string> = {
  BTC: "/crypto-btc.png", ETH: "/crypto-eth.png", LTC: "/crypto-ltc.png",
  USDT: "/crypto-usdt.png", SOL: "/crypto-sol.png", BNB: "/crypto-bnb.png", USDC: "/crypto-usdc.png",
};

const statusStyle: Record<string, string> = {
  Pending: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
  Approved: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
  Rejected: "text-red-400 bg-red-400/10 border-red-400/20",
};

export default function AdminDeposits() {
  const { data: deposits, isLoading } = useAdminDeposits();
  const process = useAdminProcessDeposit();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [noteMap, setNoteMap] = useState<Record<string, string>>({});

  const filtered = (deposits ?? []).filter((d: any) => {
    const matchSearch = !search || d.userName.toLowerCase().includes(search.toLowerCase()) || d.userEmail.toLowerCase().includes(search.toLowerCase()) || d.id.includes(search);
    const matchStatus = filterStatus === "All" || d.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const handleAction = (id: string, status: string) => {
    process.mutate({ id, status, adminNote: noteMap[id] || undefined }, {
      onSuccess: () => toast({ title: `Deposit ${status.toLowerCase()}` }),
      onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
    });
  };

  return (
    <m.div initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }} className="pb-12">
      <m.div variants={rise(0)} className="mb-6">
        <RL>Administration</RL>
        <h1 className="text-3xl font-bold text-white tracking-tight mt-1">Deposit Requests</h1>
      </m.div>

      <m.div variants={rise(0.04)} className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: "Pending", value: (deposits ?? []).filter((d: any) => d.status === "Pending").length, color: "text-yellow-400" },
          { label: "Approved", value: (deposits ?? []).filter((d: any) => d.status === "Approved").length, color: "text-emerald-400" },
          { label: "Rejected", value: (deposits ?? []).filter((d: any) => d.status === "Rejected").length, color: "text-red-400" },
        ].map(s => (
          <div key={s.label} className="stat-card p-4">
            <RL>{s.label}</RL>
            <p className={cn("text-2xl font-mono font-bold mt-2", s.color)}>{s.value}</p>
          </div>
        ))}
      </m.div>

      <m.div variants={rise(0.06)} className="flex flex-col md:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, email or ID..."
            className="input-dark pl-9 text-xs" />
        </div>
        <div className="flex gap-2">
          {["All", "Pending", "Approved", "Rejected"].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={cn("chip-filter", filterStatus === s && "chip-active")}>{s}</button>
          ))}
        </div>
      </m.div>

      <m.div variants={rise(0.08)} className="glass-card overflow-hidden">
        <div className="grid grid-cols-[60px_1fr_1fr_100px_80px_100px_120px_1fr] gap-3 px-5 py-3 text-[9px] font-mono tracking-widest text-white/20 uppercase border-b border-white/[0.06]">
          <span>ID</span><span>User</span><span>Email</span><span>Amount</span><span>Crypto</span><span>Status</span><span>Date</span><span>Actions</span>
        </div>
        {isLoading ? (
          <div className="flex items-center justify-center py-16"><Loader2 size={20} className="animate-spin text-primary/50" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16"><p className="text-white/20 text-xs font-mono">No deposit requests found</p></div>
        ) : filtered.map((d: any, i: number) => (
          <div key={d.id} className={cn(
            "grid grid-cols-[60px_1fr_1fr_100px_80px_100px_120px_1fr] gap-3 px-5 py-4 items-center",
            i < filtered.length - 1 && "border-b border-white/[0.04]"
          )}>
            <p className="text-[10px] font-mono text-primary font-bold">#{d.id}</p>
            <p className="text-[10px] font-mono text-white/60 truncate">{d.userName}</p>
            <p className="text-[10px] font-mono text-white/30 truncate">{d.userEmail}</p>
            <p className="text-sm font-mono font-bold text-white/80">{formatCurrency(d.amount)}</p>
            <div className="flex items-center gap-1.5">
              {CRYPTO_LOGOS[d.method] && <img src={CRYPTO_LOGOS[d.method]} alt={d.method} className="w-3.5 h-3.5 rounded-full" />}
              <p className="text-[10px] font-mono font-bold text-white/50">{d.method}</p>
            </div>
            <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-mono font-bold border w-fit",
              statusStyle[d.status] ?? "text-white/40 bg-white/5 border-white/10")}>{d.status}</span>
            <p className="text-[10px] font-mono text-white/30">{d.date}</p>
            <div className="flex items-center gap-2">
              {d.status === "Pending" && (
                <>
                  <input value={noteMap[d.id] ?? ""} onChange={e => setNoteMap(m => ({ ...m, [d.id]: e.target.value }))}
                    placeholder="Note..." className="input-dark text-[10px] py-1.5 px-2 w-24" />
                  <button onClick={() => handleAction(d.id, "Approved")} disabled={process.isPending}
                    className="btn-glass w-7 h-7 flex items-center justify-center rounded-lg hover:bg-emerald-400/10">
                    <CheckCircle2 size={13} className="text-emerald-400" />
                  </button>
                  <button onClick={() => handleAction(d.id, "Rejected")} disabled={process.isPending}
                    className="btn-glass w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-400/10">
                    <XCircle size={13} className="text-red-400" />
                  </button>
                </>
              )}
              {d.status !== "Pending" && d.adminNote && (
                <p className="text-[9px] font-mono text-white/20 truncate">{d.adminNote}</p>
              )}
            </div>
          </div>
        ))}
      </m.div>
    </m.div>
  );
}
