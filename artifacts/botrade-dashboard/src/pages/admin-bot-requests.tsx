import { useState } from "react";
import { motion } from "framer-motion";
import { useAllBotRequests, useUpdateBotRequestStatus } from "@/hooks/use-dashboard-data";
import { Card, Badge } from "@/components/ui/core";
import { cn } from "@/lib/utils";
import { Bot, Search, Check, X, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const cv = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const iv = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } } };

export default function AdminBotRequests() {
  const { data: requests, isLoading } = useAllBotRequests();
  const updateStatus = useUpdateBotRequestStatus();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [adminNote, setAdminNote] = useState<Record<string, string>>({});
  const [noteOpen, setNoteOpen] = useState<string | null>(null);

  if (isLoading) return <div className="flex items-center justify-center h-[60vh]"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  const filtered = (requests || []).filter(r => {
    const matchSearch = r.userName.toLowerCase().includes(search.toLowerCase()) || r.botName.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "All" || r.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const handle = (id: string, status: "Approved" | "Rejected") => {
    updateStatus.mutate({ id, status, adminNote: adminNote[id] }, {
      onSuccess: () => { toast({ title: `Request ${status}`, description: `Bot access request has been ${status.toLowerCase()}.` }); setNoteOpen(null); }
    });
  };

  const pending = filtered.filter(r => r.status === "Pending").length;

  return (
    <motion.div variants={cv} initial="hidden" animate="show" className="space-y-8 pb-12 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight flex items-center gap-3">
          <Bot className="text-primary w-7 h-7" /> Bot Access Requests
        </h1>
        <p className="text-muted-foreground mt-1">Review and manage all bot access requests from users.</p>
      </div>

      <motion.div variants={iv} className="grid grid-cols-3 gap-4">
        {[
          { label: "Pending", value: pending, color: "text-yellow-400" },
          { label: "Approved", value: filtered.filter(r => r.status === "Approved").length, color: "text-green-400" },
          { label: "Total Requests", value: filtered.length, color: "text-muted-foreground" },
        ].map(s => (
          <Card key={s.label} className="p-4">
            <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
            <p className={cn("text-2xl font-display font-bold", s.color)}>{s.value}</p>
          </Card>
        ))}
      </motion.div>

      <motion.div variants={iv} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by user or bot..." className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
        </div>
        <div className="flex gap-2">
          {["All", "Pending", "Approved", "Rejected"].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)} className={cn("px-3 py-2 rounded-lg text-xs font-medium transition-all", filterStatus === s ? "bg-primary text-white" : "bg-white/5 text-muted-foreground hover:text-white")}>{s}</button>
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
                  <th className="px-5 py-4 font-medium">Bot Requested</th>
                  <th className="px-5 py-4 font-medium">Request Date</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Assigned Date</th>
                  <th className="px-5 py-4 font-medium">Admin Note</th>
                  <th className="px-5 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map(r => (
                  <>
                    <tr key={r.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-5 py-4">
                        <p className="font-medium text-white">{r.userName}</p>
                        <p className="text-xs text-muted-foreground">{r.userEmail}</p>
                      </td>
                      <td className="px-5 py-4"><div className="flex items-center gap-2"><Bot size={14} className="text-primary" /><span className="text-white font-medium">{r.botName}</span></div></td>
                      <td className="px-5 py-4 text-muted-foreground text-xs">{r.requestDate}</td>
                      <td className="px-5 py-4"><Badge variant={r.status === "Approved" ? "success" : r.status === "Rejected" ? "destructive" : "pending"}>{r.status}</Badge></td>
                      <td className="px-5 py-4 text-muted-foreground text-xs">{r.assignedDate || "—"}</td>
                      <td className="px-5 py-4 text-muted-foreground text-xs max-w-[180px] italic">{r.adminNote || "—"}</td>
                      <td className="px-5 py-4">
                        {r.status === "Pending" && (
                          <div className="flex items-center justify-end gap-1">
                            <button onClick={() => handle(r.id, "Approved")} className="p-1.5 rounded-lg bg-green-500/10 hover:bg-green-500/20 text-green-400 transition-colors" title="Approve"><Check size={14} /></button>
                            <button onClick={() => handle(r.id, "Rejected")} className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors" title="Reject"><X size={14} /></button>
                            <button onClick={() => setNoteOpen(noteOpen === r.id ? null : r.id)} className="p-1.5 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 transition-colors" title="Add note"><Info size={14} /></button>
                          </div>
                        )}
                      </td>
                    </tr>
                    {noteOpen === r.id && (
                      <tr key={`note-${r.id}`}>
                        <td colSpan={7} className="px-5 pb-3">
                          <div className="flex gap-2">
                            <input value={adminNote[r.id] || ""} onChange={e => setAdminNote(prev => ({ ...prev, [r.id]: e.target.value }))} placeholder="Add admin note..." className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
                            <button onClick={() => handle(r.id, "Approved")} className="px-3 py-2 bg-green-500/20 text-green-400 rounded-lg text-xs font-medium hover:bg-green-500/30">Approve</button>
                            <button onClick={() => handle(r.id, "Rejected")} className="px-3 py-2 bg-red-500/20 text-red-400 rounded-lg text-xs font-medium hover:bg-red-500/30">Reject</button>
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
