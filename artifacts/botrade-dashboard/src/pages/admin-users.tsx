import { useState } from "react";
import { motion } from "framer-motion";
import { useAdminUsers } from "@/hooks/use-dashboard-data";
import { Card, Badge, Button } from "@/components/ui/core";
import { cn } from "@/lib/utils";
import { Users, Search, ShieldCheck, UserX, UserCheck, Send, Bot, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const cv = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const iv = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } } };

const statusColor: Record<string, string> = { Active: "success", VIP: "vip", Inactive: "pending", Suspended: "destructive" };
const accessColor: Record<string, string> = { Standard: "text-muted-foreground", VIP: "text-yellow-400", Admin: "text-primary" };

function getInitials(name: string) { return name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase(); }

export default function AdminUsers() {
  const { data: users, isLoading } = useAdminUsers();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [selectedUser, setSelectedUser] = useState<typeof users extends (infer T)[] | undefined ? T : never | null>(null);

  if (isLoading) return <div className="flex items-center justify-center h-[60vh]"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  const filtered = (users || []).filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "All" || u.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const action = (label: string, name: string) => toast({ title: `${label}`, description: `Action applied to ${name}.` });

  return (
    <motion.div variants={cv} initial="hidden" animate="show" className="space-y-8 pb-12 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight flex items-center gap-3">
          <Users className="text-primary w-7 h-7" /> Users
        </h1>
        <p className="text-muted-foreground mt-1">Manage all platform users, access levels, and account status.</p>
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
                  <th className="px-5 py-4 font-medium">Balance</th>
                  <th className="px-5 py-4 font-medium">Joined</th>
                  <th className="px-5 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map(u => (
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
                    <td className="px-5 py-4 text-white">{u.balance}</td>
                    <td className="px-5 py-4 text-muted-foreground text-xs">{u.joinDate}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => setSelectedUser(u as any)} className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-white transition-colors">Profile</button>
                        <button onClick={() => action("Account Approved", u.name)} className="p-1.5 rounded-lg bg-white/5 hover:bg-green-500/20 hover:text-green-400 text-muted-foreground transition-colors" title="Approve"><UserCheck size={14} /></button>
                        <button onClick={() => action("Account Restricted", u.name)} className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 hover:text-red-400 text-muted-foreground transition-colors" title="Suspend"><UserX size={14} /></button>
                        <button onClick={() => action("Notification Sent", u.name)} className="p-1.5 rounded-lg bg-white/5 hover:bg-blue-500/20 hover:text-blue-400 text-muted-foreground transition-colors" title="Send notification"><Send size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </motion.div>

      {selectedUser && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedUser(null)}>
          <div className="bg-[#131318] border border-white/10 rounded-2xl max-w-lg w-full p-6 relative" onClick={e => e.stopPropagation()}>
            <button onClick={() => setSelectedUser(null)} className="absolute top-4 right-4 text-muted-foreground hover:text-white"><X size={18} /></button>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary text-xl font-bold">{getInitials((selectedUser as any).name)}</div>
              <div>
                <h2 className="text-lg font-bold text-white">{(selectedUser as any).name}</h2>
                <p className="text-sm text-muted-foreground">{(selectedUser as any).email}</p>
                <div className="flex gap-2 mt-1">
                  <Badge variant={statusColor[(selectedUser as any).status] as any}>{(selectedUser as any).status}</Badge>
                  <span className={cn("text-xs font-semibold", accessColor[(selectedUser as any).accessLevel])}>{(selectedUser as any).accessLevel}</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-5">
              {[
                { label: "Balance", value: (selectedUser as any).balance },
                { label: "Active Bots", value: (selectedUser as any).activeBots },
                { label: "Joined", value: (selectedUser as any).joinDate },
                { label: "Access Level", value: (selectedUser as any).accessLevel },
              ].map(item => (
                <div key={item.label} className="p-3 rounded-lg bg-white/[0.03] border border-white/5">
                  <p className="text-xs text-muted-foreground mb-1">{item.label}</p>
                  <p className="text-sm font-semibold text-white">{item.value}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "Approve Account", icon: <UserCheck size={14} />, color: "green" },
                { label: "Restrict Account", icon: <UserX size={14} />, color: "red" },
                { label: "Suspend Account", icon: <ShieldCheck size={14} />, color: "orange" },
                { label: "Send Notification", icon: <Send size={14} />, color: "blue" },
                { label: "Assign Bot", icon: <Bot size={14} />, color: "purple" },
              ].map(a => (
                <button key={a.label} onClick={() => { action(a.label, (selectedUser as any).name); setSelectedUser(null); }} className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white/5 hover:bg-${a.color}-500/20 hover:text-${a.color}-400 text-muted-foreground transition-all`}>
                  {a.icon}{a.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
