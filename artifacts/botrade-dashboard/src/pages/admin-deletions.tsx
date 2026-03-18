import { useState } from "react";
import { motion } from "framer-motion";
import { useDeletionRequests, useUpdateDeletionStatus } from "@/hooks/use-dashboard-data";
import { Card, Badge } from "@/components/ui/core";
import { cn } from "@/lib/utils";
import { Trash2, Check, X, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const cv = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const iv = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } } };

export default function AdminDeletions() {
  const { data: requests, isLoading } = useDeletionRequests();
  const updateStatus = useUpdateDeletionStatus();
  const { toast } = useToast();
  const [filterStatus, setFilterStatus] = useState("All");
  const [adminNote, setAdminNote] = useState<Record<string, string>>({});
  const [noteOpen, setNoteOpen] = useState<string | null>(null);

  if (isLoading) return <div className="flex items-center justify-center h-[60vh]"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  const filtered = (requests || []).filter(r => filterStatus === "All" || r.status === filterStatus);

  const handle = (id: string, status: "Approved" | "Rejected") => {
    updateStatus.mutate({ id, status, adminNote: adminNote[id] }, {
      onSuccess: () => { toast({ title: `Deletion Request ${status}`, description: `Account deletion request ${status.toLowerCase()}.`, variant: status === "Approved" ? "destructive" : "default" }); setNoteOpen(null); }
    });
  };

  return (
    <motion.div variants={cv} initial="hidden" animate="show" className="space-y-8 pb-12 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight flex items-center gap-3">
          <Trash2 className="text-red-400 w-7 h-7" /> Account Deletion Requests
        </h1>
        <p className="text-muted-foreground mt-1">Review and manage user account deletion requests.</p>
      </div>

      <motion.div variants={iv} className="grid grid-cols-3 gap-4">
        {[
          { label: "Pending", value: requests?.filter(r => r.status === "Pending").length || 0, color: "text-yellow-400" },
          { label: "Approved", value: requests?.filter(r => r.status === "Approved").length || 0, color: "text-red-400" },
          { label: "Rejected", value: requests?.filter(r => r.status === "Rejected").length || 0, color: "text-green-400" },
        ].map(s => (
          <Card key={s.label} className="p-4">
            <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
            <p className={cn("text-2xl font-display font-bold", s.color)}>{s.value}</p>
          </Card>
        ))}
      </motion.div>

      <motion.div variants={iv} className="flex gap-2">
        {["All", "Pending", "Approved", "Rejected"].map(s => (
          <button key={s} onClick={() => setFilterStatus(s)} className={cn("px-3 py-2 rounded-lg text-xs font-medium transition-all", filterStatus === s ? "bg-primary text-white" : "bg-white/5 text-muted-foreground hover:text-white")}>{s}</button>
        ))}
      </motion.div>

      <motion.div variants={iv} className="space-y-4">
        {filtered.map(r => (
          <Card key={r.id} className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-9 h-9 rounded-full bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400 text-xs font-bold flex-shrink-0">
                    {r.userName.split(" ").map(n => n[0]).join("").substring(0, 2)}
                  </div>
                  <div>
                    <p className="font-semibold text-white">{r.userName}</p>
                    <p className="text-xs text-muted-foreground">{r.userEmail}</p>
                  </div>
                  <Badge variant={r.status === "Approved" ? "destructive" : r.status === "Rejected" ? "success" : "pending"}>{r.status}</Badge>
                </div>
                <div className="ml-12">
                  <p className="text-xs text-muted-foreground mb-1">Request Date: <span className="text-white">{r.requestDate}</span></p>
                  {r.reason && <p className="text-sm text-muted-foreground italic mb-2">"{r.reason}"</p>}
                  {r.adminNote && <p className="text-xs text-blue-400 italic">Admin: {r.adminNote}</p>}
                </div>
              </div>
              {r.status === "Pending" && (
                <div className="flex flex-col gap-2 flex-shrink-0">
                  <button onClick={() => handle(r.id, "Approved")} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-medium transition-colors"><Check size={13} />Approve Deletion</button>
                  <button onClick={() => handle(r.id, "Rejected")} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-green-500/10 hover:bg-green-500/20 text-green-400 text-xs font-medium transition-colors"><X size={13} />Reject</button>
                  <button onClick={() => setNoteOpen(noteOpen === r.id ? null : r.id)} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 text-xs font-medium transition-colors"><ShieldCheck size={13} />Suspend Instead</button>
                </div>
              )}
            </div>
            {noteOpen === r.id && (
              <div className="mt-3 flex gap-2">
                <input value={adminNote[r.id] || ""} onChange={e => setAdminNote(prev => ({ ...prev, [r.id]: e.target.value }))} placeholder="Add admin note..." className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
                <button onClick={() => handle(r.id, "Approved")} className="px-3 py-2 bg-red-500/20 text-red-400 rounded-lg text-xs font-medium">Approve</button>
                <button onClick={() => handle(r.id, "Rejected")} className="px-3 py-2 bg-green-500/20 text-green-400 rounded-lg text-xs font-medium">Reject</button>
              </div>
            )}
          </Card>
        ))}
        {filtered.length === 0 && (
          <Card className="p-10 text-center">
            <Trash2 size={24} className="mx-auto mb-3 text-muted-foreground opacity-40" />
            <p className="text-muted-foreground">No deletion requests found.</p>
          </Card>
        )}
      </motion.div>
    </motion.div>
  );
}
