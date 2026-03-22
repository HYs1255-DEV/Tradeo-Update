import { motion } from "framer-motion";
import { useNotifications, useMarkAllRead } from "@/hooks/use-dashboard-data";
import { Card, Button } from "@/components/ui/core";
import { cn } from "@/lib/utils";
import { CheckCircle2, Info, AlertTriangle, XCircle, Bell, BellOff } from "lucide-react";
import type { ReactNode } from "react";

const cv = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const iv = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 340, damping: 28 } } };

const TYPE_CONFIG: Record<string, { icon: ReactNode; bg: string; border: string; dot: string }> = {
  success: {
    icon: <CheckCircle2 size={14} />,
    bg: "bg-green-500/10",
    border: "border-green-500/20",
    dot: "bg-green-400",
  },
  warning: {
    icon: <AlertTriangle size={14} />,
    bg: "bg-primary/10",
    border: "border-primary/20",
    dot: "bg-primary",
  },
  error: {
    icon: <XCircle size={14} />,
    bg: "bg-red-500/10",
    border: "border-red-500/20",
    dot: "bg-red-400",
  },
  info: {
    icon: <Info size={14} />,
    bg: "bg-white/[0.05]",
    border: "border-white/[0.08]",
    dot: "bg-blue-400",
  },
};

export default function Notifications() {
  const { data: notifications, isLoading } = useNotifications();
  const markAllRead = useMarkAllRead();

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12 max-w-3xl mx-auto animate-pulse">
        <div className="h-8 w-40 rounded bg-white/[0.04]" />
        <div className="space-y-2">
          {[0, 1, 2, 3].map(i => (
            <div key={i} className="h-20 rounded-xl bg-white/[0.02]" />
          ))}
        </div>
      </div>
    );
  }

  const unread = notifications?.filter(n => !n.read) ?? [];
  const read = notifications?.filter(n => n.read) ?? [];
  const hasUnread = unread.length > 0;

  return (
    <motion.div variants={cv} initial="hidden" animate="show" className="space-y-8 pb-12 max-w-3xl mx-auto">

      {/* Page header */}
      <motion.div variants={iv} className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-mono tracking-[0.2em] text-primary/50 uppercase mb-2">Inbox</p>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">Notifications</h1>
          <p className="text-sm text-muted-foreground/60 mt-1">Platform alerts and account activity</p>
        </div>
        {hasUnread && (
          <div className="flex items-center gap-3 pt-1">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-primary/[0.08] border border-primary/15">
              <div className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary" />
              </div>
              <span className="text-xs font-semibold text-primary/90">{unread.length} unread</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => markAllRead.mutate()}
              disabled={markAllRead.isPending}
            >
              Mark all read
            </Button>
          </div>
        )}
      </motion.div>

      {/* Empty state */}
      {(!notifications || notifications.length === 0) && (
        <motion.div variants={iv}>
          <Card className="p-16 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-5">
              <BellOff size={24} className="text-muted-foreground/30" />
            </div>
            <h3 className="text-base font-bold text-white mb-2">All clear</h3>
            <p className="text-sm text-muted-foreground/60 max-w-xs leading-relaxed">
              No notifications yet. We'll alert you when something requires your attention.
            </p>
          </Card>
        </motion.div>
      )}

      {/* Unread section */}
      {hasUnread && (
        <motion.div variants={iv} className="space-y-3">
          <div className="flex items-center gap-3">
            <p className="text-[10px] font-mono tracking-[0.15em] text-muted-foreground/50 uppercase">Unread</p>
            <div className="flex-1 h-px bg-white/[0.04]" />
          </div>
          <Card className="overflow-hidden">
            <div className="divide-y divide-white/[0.04]">
              {unread.map((n) => {
                const cfg = TYPE_CONFIG[n.type] ?? TYPE_CONFIG["info"];
                return (
                  <div
                    key={n.id}
                    className="flex items-start gap-4 px-5 py-4 relative"
                    style={{ borderLeft: "2px solid rgba(255,122,0,0.25)" }}
                  >
                    <div className={cn("w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 border", cfg.bg, cfg.border)}>
                      <span className={cn(
                        n.type === "success" ? "text-green-400" :
                        n.type === "warning" ? "text-primary" :
                        n.type === "error" ? "text-red-400" :
                        "text-blue-400"
                      )}>{cfg.icon}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-white leading-tight">{n.title}</p>
                        <div className={cn("w-2 h-2 rounded-full shrink-0 mt-1.5", cfg.dot)} />
                      </div>
                      <p className="text-xs text-muted-foreground/70 mt-1 leading-relaxed">{n.message}</p>
                      <p className="text-[10px] text-muted-foreground/35 mt-2 font-mono">{n.date}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </motion.div>
      )}

      {/* Read section */}
      {read.length > 0 && (
        <motion.div variants={iv} className="space-y-3">
          <div className="flex items-center gap-3">
            <p className="text-[10px] font-mono tracking-[0.15em] text-muted-foreground/40 uppercase">Earlier</p>
            <div className="flex-1 h-px bg-white/[0.04]" />
          </div>
          <Card className="overflow-hidden opacity-70">
            <div className="divide-y divide-white/[0.04]">
              {read.map((n) => {
                const cfg = TYPE_CONFIG[n.type] ?? TYPE_CONFIG["info"];
                return (
                  <div key={n.id} className="flex items-start gap-4 px-5 py-4">
                    <div className={cn("w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 border opacity-60", cfg.bg, cfg.border)}>
                      <span className={cn(
                        n.type === "success" ? "text-green-400" :
                        n.type === "warning" ? "text-primary" :
                        n.type === "error" ? "text-red-400" :
                        "text-blue-400"
                      )}>{cfg.icon}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white/70 leading-tight">{n.title}</p>
                      <p className="text-xs text-muted-foreground/50 mt-1 leading-relaxed">{n.message}</p>
                      <p className="text-[10px] text-muted-foreground/30 mt-2 font-mono">{n.date}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}
