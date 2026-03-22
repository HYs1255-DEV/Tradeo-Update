import { useState } from "react";
import { useAdminNotifications, useAdminUsers, useSendAdminNotification } from "@/hooks/use-dashboard-data";
import { cn } from "@/lib/utils";
import { Send, Users, User, Info, AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const RL = ({ children }: { children: React.ReactNode }) => (
  <span className="text-[9px] font-mono tracking-[0.28em] text-white/20 uppercase select-none">{children}</span>
);
const Hr = () => <div className="w-full h-px bg-white/[0.055]" />;

const typeConfig: Record<string, { icon: React.ReactNode; barColor: string; labelColor: string }> = {
  info:    { icon: <Info size={12} />, barColor: "bg-blue-400/50", labelColor: "text-blue-400/70" },
  success: { icon: <CheckCircle size={12} />, barColor: "bg-green-400/50", labelColor: "text-green-400/70" },
  warning: { icon: <AlertTriangle size={12} />, barColor: "bg-yellow-400/50", labelColor: "text-yellow-400/70" },
  error:   { icon: <XCircle size={12} />, barColor: "bg-red-400/50", labelColor: "text-red-400/70" },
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
    <div className="pb-16">
      {/* Header */}
      <div className="px-6 pt-8 pb-6">
        <RL>Admin Terminal</RL>
        <h1 className="text-2xl font-bold text-white mt-2 tracking-tight">Notifications Center</h1>
        <p className="text-[11px] text-white/25 mt-1">Send targeted alerts to all users or individual accounts.</p>
      </div>
      <Hr />

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4">
        {[
          { label: "Total Sent", value: (notifications || []).length },
          { label: "Broadcast", value: (notifications || []).filter(n => n.recipientScope === "all").length },
          { label: "Targeted", value: (notifications || []).filter(n => n.recipientScope !== "all").length },
          { label: "This month", value: (notifications || []).filter(n => n.date >= new Date(new Date().setDate(1)).toISOString().split("T")[0]).length },
        ].map((s, i) => (
          <div key={s.label} className={`px-6 py-5 ${i > 0 ? "border-l border-white/[0.055]" : ""}`}>
            <RL>{s.label}</RL>
            <p className="text-2xl font-mono font-bold text-white mt-2">{s.value}</p>
          </div>
        ))}
      </div>
      <Hr />

      {/* Compose form */}
      <div className="px-6 py-4 border-b border-white/[0.055]">
        <RL>Compose Notification</RL>
      </div>
      <div className="px-6 py-6 border-b border-white/[0.055]">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 mb-5">
          {/* Title */}
          <div>
            <RL>Title</RL>
            <input
              value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
              placeholder="Notification title..."
              className="w-full mt-2 bg-transparent border-b border-white/[0.08] py-2 text-sm text-white placeholder:text-white/15 focus:outline-none focus:border-white/25 transition-colors"
            />
          </div>
          {/* Type + Recipient row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <RL>Type</RL>
              <select
                value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value as any }))}
                className="w-full mt-2 bg-transparent border-b border-white/[0.08] py-2 text-sm text-white focus:outline-none focus:border-white/25 transition-colors"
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
                className="w-full mt-2 bg-transparent border-b border-white/[0.08] py-2 text-sm text-white focus:outline-none focus:border-white/25 transition-colors"
              >
                <option value="all">All Users</option>
                {users?.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
          </div>
        </div>
        {/* Message */}
        <div className="mb-5">
          <RL>Message</RL>
          <textarea
            value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
            placeholder="Notification message..."
            rows={3}
            className="w-full mt-2 bg-transparent border-b border-white/[0.08] py-2 text-sm text-white placeholder:text-white/15 focus:outline-none focus:border-white/25 resize-none transition-colors"
          />
        </div>
        {/* Send bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[11px] font-mono text-white/20">
            {form.recipient === "all"
              ? <><Users size={12} /><span>Broadcast to all users</span></>
              : <><User size={12} /><span>Sending to: {users?.find(u => u.id === form.recipient)?.name || form.recipient}</span></>
            }
          </div>
          <button
            onClick={sendNotification}
            disabled={isSending}
            className="flex items-center gap-2 px-5 py-2.5 border border-white/[0.08] text-xs font-mono text-white/50 hover:text-white hover:border-white/20 transition-colors disabled:opacity-40"
          >
            {isSending
              ? <div className="w-3 h-3 border border-white/20 border-t-white/50 rounded-full animate-spin" />
              : <Send size={12} />
            }
            Send Notification
          </button>
        </div>
      </div>

      {/* History */}
      <div className="px-6 py-4 border-b border-white/[0.055]">
        <RL>Recent Notifications Sent</RL>
      </div>

      {(notifications || []).length === 0 ? (
        <div className="px-6 py-12 text-center text-[11px] font-mono text-white/15">No notifications sent yet.</div>
      ) : (
        <div>
          {(notifications || []).map(n => {
            const cfg = typeConfig[n.type] || typeConfig.info;
            return (
              <div key={n.id} className="border-b border-white/[0.04]">
                <div className="flex items-stretch">
                  <div className={`w-[3px] shrink-0 ${cfg.barColor}`} />
                  <div className="flex items-start gap-4 px-5 py-4 flex-1">
                    <div className={cn("mt-0.5 shrink-0", cfg.labelColor)}>{cfg.icon}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <p className="text-sm font-bold text-white/80">{n.title}</p>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={cn("text-[9px] font-mono px-2 py-0.5", n.recipientScope === "all" ? "text-blue-400/50 border border-blue-400/15" : "text-purple-400/50 border border-purple-400/15")}>
                            {n.recipientScope === "all" ? "All Users" : n.recipientName || n.recipientScope}
                          </span>
                          <span className="text-[10px] font-mono text-white/15">{n.date}</span>
                        </div>
                      </div>
                      <p className="text-[11px] text-white/30 leading-relaxed">{n.message}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
