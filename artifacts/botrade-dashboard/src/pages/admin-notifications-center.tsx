import { useState } from "react";
import { useAdminNotifications, useAdminUsers, useSendAdminNotification } from "@/hooks/use-dashboard-data";
import { cn } from "@/lib/utils";
import { Send, Users, User, Info, AlertTriangle, CheckCircle, XCircle, Bell, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const RL = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[9px] font-mono tracking-[0.28em] text-white/25 uppercase select-none">{children}</p>
);
const rise = (d = 0) => ({
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] as any, delay: d } },
});

const typeConfig: Record<string, { icon: React.ReactNode; barColor: string; labelColor: string; bgColor: string }> = {
  info:    { icon: <Info size={12} />,          barColor: "bg-blue-400",   labelColor: "text-blue-400/70",   bgColor: "border-blue-400/15 bg-blue-400/[0.03]" },
  success: { icon: <CheckCircle size={12} />,   barColor: "bg-emerald-400", labelColor: "text-emerald-400/70", bgColor: "border-emerald-400/15 bg-emerald-400/[0.03]" },
  warning: { icon: <AlertTriangle size={12} />, barColor: "bg-yellow-400", labelColor: "text-yellow-400/70", bgColor: "border-yellow-400/15 bg-yellow-400/[0.03]" },
  error:   { icon: <XCircle size={12} />,       barColor: "bg-red-400",    labelColor: "text-red-400/70",    bgColor: "border-red-400/15 bg-red-400/[0.03]" },
};

export default function AdminNotificationsCenter() {
  const { data: notifications } = useAdminNotifications();
  const { data: users } = useAdminUsers();
  const sendNotif = useSendAdminNotification();
  const { toast } = useToast();
  const [form, setForm] = useState({ title: "", message: "", type: "info" as const, recipient: "all" });

  const isSending = sendNotif.isPending;

  const sendNotification = async () => {
    if (!form.title.trim() || !form.message.trim()) {
      toast({ title: "Required", description: "Title and message are required.", variant: "destructive" });
      return;
    }
    const recipientName = form.recipient === "all" ? undefined : users?.find(u => u.id === form.recipient)?.name;
    sendNotif.mutate(
      { title: form.title, message: form.message, type: form.type, recipientScope: form.recipient, recipientUserId: form.recipient === "all" ? undefined : form.recipient, recipientName },
      {
        onSuccess: () => {
          setForm({ title: "", message: "", type: "info", recipient: "all" });
          toast({ title: "Notification Sent", description: "Your notification has been delivered." });
        },
      }
    );
  };

  return (
    <motion.div initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }} className="pb-16">
      {/* Header */}
      <motion.div variants={rise(0)} className="flex items-end justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Shield size={11} className="text-primary/70" />
            <RL>Admin Terminal</RL>
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight">Notifications Center</h1>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div variants={rise(0.05)} className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Total Sent", value: (notifications || []).length, color: "text-white/80" },
          { label: "Broadcast", value: (notifications || []).filter(n => n.recipientScope === "all").length, color: "text-blue-400" },
          { label: "Targeted", value: (notifications || []).filter(n => n.recipientScope !== "all").length, color: "text-purple-400" },
          { label: "This Month", value: (notifications || []).filter(n => n.date >= new Date(new Date().setDate(1)).toISOString().split("T")[0]).length, color: "text-white/60" },
        ].map(s => (
          <div key={s.label} className="stat-card p-5">
            <RL>{s.label}</RL>
            <p className={cn("text-2xl font-mono font-bold mt-2 tabular-nums", s.color)}>{s.value}</p>
          </div>
        ))}
      </motion.div>

      {/* Compose form */}
      <motion.div variants={rise(0.08)} className="glass-card overflow-hidden mb-5">
        <div className="px-5 py-4 border-b border-white/[0.055]">
          <RL>Compose Notification</RL>
        </div>
        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <RL>Title</RL>
              <input
                value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                placeholder="Notification title..."
                className="input-dark mt-2"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <RL>Type</RL>
                <select
                  value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value as any }))}
                  className="input-dark mt-2 cursor-pointer"
                  style={{ background: "rgba(255,255,255,0.03)" }}
                >
                  <option value="info">Info</option>
                  <option value="success">Success</option>
                  <option value="warning">Warning</option>
                  <option value="error">Error</option>
                </select>
              </div>
              <div>
                <RL>Recipient</RL>
                <select
                  value={form.recipient} onChange={e => setForm(p => ({ ...p, recipient: e.target.value }))}
                  className="input-dark mt-2 cursor-pointer"
                  style={{ background: "rgba(255,255,255,0.03)" }}
                >
                  <option value="all">All Users</option>
                  {users?.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>
            </div>
          </div>
          <div>
            <RL>Message</RL>
            <textarea
              value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
              placeholder="Notification message..."
              rows={3}
              className="input-dark mt-2 resize-none"
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[11px] font-mono text-white/25">
              {form.recipient === "all"
                ? <><Users size={11} /><span>Broadcast to all users</span></>
                : <><User size={11} /><span>Sending to: {users?.find(u => u.id === form.recipient)?.name || form.recipient}</span></>
              }
            </div>
            <button
              onClick={sendNotification}
              disabled={isSending}
              className="btn-pill flex items-center gap-2 px-5 py-2.5 text-xs font-mono disabled:opacity-40"
            >
              {isSending ? <div className="w-3 h-3 border border-white/40 border-t-black rounded-full animate-spin" /> : <Send size={12} />}
              Send Notification
            </button>
          </div>
        </div>
      </motion.div>

      {/* History */}
      <motion.div variants={rise(0.1)} className="glass-card overflow-hidden">
        <div className="px-5 py-4 border-b border-white/[0.055]">
          <RL>Recent Notifications Sent</RL>
        </div>

        {(notifications || []).length === 0 ? (
          <div className="px-5 py-12 text-center text-[11px] font-mono text-white/15">No notifications sent yet.</div>
        ) : (
          <div className="p-3 space-y-2">
            {(notifications || []).map(n => {
              const cfg = typeConfig[n.type] || typeConfig.info;
              return (
                <div key={n.id} className={cn("flex items-start gap-4 px-4 py-3.5 rounded-xl border", cfg.bgColor)}>
                  <div className={cn("mt-0.5 shrink-0", cfg.labelColor)}>{cfg.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className="text-sm font-bold text-white/80">{n.title}</p>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={cn("text-[9px] font-mono px-2 py-0.5 rounded-full border",
                          n.recipientScope === "all" ? "text-blue-400/50 border-blue-400/15" : "text-purple-400/50 border-purple-400/15")}>
                          {n.recipientScope === "all" ? "All Users" : n.recipientName || n.recipientScope}
                        </span>
                        <span className="text-[10px] font-mono text-white/15">{n.date}</span>
                      </div>
                    </div>
                    <p className="text-[11px] text-white/30 leading-relaxed">{n.message}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
