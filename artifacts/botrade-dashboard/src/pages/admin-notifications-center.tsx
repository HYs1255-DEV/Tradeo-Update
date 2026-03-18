import { useState } from "react";
import { motion } from "framer-motion";
import { useAdminNotifications, useAdminUsers } from "@/hooks/use-dashboard-data";
import { MOCK_ADMIN_NOTIFICATIONS } from "@/lib/fake-data";
import { Card, Badge } from "@/components/ui/core";
import { cn } from "@/lib/utils";
import { Bell, Send, Users, User, Info, AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const cv = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const iv = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } } };

const typeIcon: Record<string, JSX.Element> = {
  info: <Info size={14} className="text-blue-400" />,
  success: <CheckCircle size={14} className="text-green-400" />,
  warning: <AlertTriangle size={14} className="text-yellow-400" />,
  error: <XCircle size={14} className="text-red-400" />,
};
const typeBg: Record<string, string> = { info: "bg-blue-500/10 border-blue-500/20", success: "bg-green-500/10 border-green-500/20", warning: "bg-yellow-500/10 border-yellow-500/20", error: "bg-red-500/10 border-red-500/20" };

export default function AdminNotificationsCenter() {
  const { data: notifications } = useAdminNotifications();
  const { data: users } = useAdminUsers();
  const { toast } = useToast();
  const [form, setForm] = useState({ title: "", message: "", type: "info" as const, recipient: "all" });
  const [isSending, setIsSending] = useState(false);

  const sendNotification = async () => {
    if (!form.title.trim() || !form.message.trim()) { toast({ title: "Required", description: "Title and message are required.", variant: "destructive" }); return; }
    setIsSending(true);
    await new Promise(r => setTimeout(r, 700));
    const newNote = {
      id: `an-${Date.now()}`, title: form.title, message: form.message, date: new Date().toISOString().split("T")[0],
      type: form.type, recipientScope: form.recipient,
      recipientName: form.recipient === "all" ? undefined : users?.find(u => u.id === form.recipient)?.name,
    };
    MOCK_ADMIN_NOTIFICATIONS.unshift(newNote);
    setForm({ title: "", message: "", type: "info", recipient: "all" });
    setIsSending(false);
    toast({ title: "Notification Sent", description: "Your notification has been delivered." });
  };

  return (
    <motion.div variants={cv} initial="hidden" animate="show" className="space-y-8 pb-12 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight flex items-center gap-3">
          <Bell className="text-primary w-7 h-7" /> Notifications Center
        </h1>
        <p className="text-muted-foreground mt-1">Send notifications to all users or individual accounts.</p>
      </div>

      <motion.div variants={iv}>
        <Card className="p-6">
          <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2"><Send size={16} className="text-primary" />Send New Notification</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Title</label>
              <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Notification title..." className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Type</label>
                <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value as any }))} className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-primary/50">
                  <option value="info">Info</option>
                  <option value="success">Success</option>
                  <option value="warning">Warning</option>
                  <option value="error">Error</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Recipient</label>
                <select value={form.recipient} onChange={e => setForm(p => ({ ...p, recipient: e.target.value }))} className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-primary/50">
                  <option value="all">All Users</option>
                  {users?.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>
            </div>
          </div>
          <div className="mb-4">
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Message</label>
            <textarea value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} placeholder="Notification message..." rows={3} className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 resize-none" />
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              {form.recipient === "all" ? <><Users size={14} /><span>Broadcast to all users</span></> : <><User size={14} /><span>Sending to: {users?.find(u => u.id === form.recipient)?.name || form.recipient}</span></>}
            </div>
            <button onClick={sendNotification} disabled={isSending} className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-lg text-sm font-medium transition-all disabled:opacity-60">
              {isSending ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Send size={14} />}
              Send Notification
            </button>
          </div>
        </Card>
      </motion.div>

      <motion.div variants={iv}>
        <h2 className="text-sm font-semibold text-white mb-3">Recent Notifications Sent</h2>
        <div className="space-y-3">
          {(notifications || []).map(n => (
            <Card key={n.id} className={cn("p-4 border", typeBg[n.type])}>
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex-shrink-0">{typeIcon[n.type]}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="text-sm font-semibold text-white">{n.title}</span>
                    <span className="text-xs text-muted-foreground">{n.date}</span>
                    <span className={cn("text-xs px-2 py-0.5 rounded-full", n.recipientScope === "all" ? "bg-blue-500/20 text-blue-400" : "bg-purple-500/20 text-purple-400")}>
                      {n.recipientScope === "all" ? "All Users" : n.recipientName || n.recipientScope}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{n.message}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
