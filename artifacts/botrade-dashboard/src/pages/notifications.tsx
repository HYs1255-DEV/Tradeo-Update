import { motion } from "framer-motion";
import { useNotifications, useMarkAllRead } from "@/hooks/use-dashboard-data";
import { cn } from "@/lib/utils";
import { CheckCircle2, Info, AlertTriangle, XCircle, BellOff, Loader2 } from "lucide-react";

const RL = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[9px] font-mono tracking-[0.28em] text-white/25 uppercase select-none">{children}</p>
);
const rise = (d = 0) => ({
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as any, delay: d } },
});

const TYPE_CONFIG: Record<string, { icon: React.ReactNode; accent: string; bg: string; iconColor: string; border: string }> = {
  success: {
    icon: <CheckCircle2 size={14} />, accent: "bg-emerald-400",
    bg: "rgba(16,185,129,0.04)", iconColor: "text-emerald-400", border: "rgba(16,185,129,0.15)",
  },
  warning: {
    icon: <AlertTriangle size={14} />, accent: "bg-primary",
    bg: "rgba(255,122,0,0.04)", iconColor: "text-primary", border: "rgba(255,122,0,0.15)",
  },
  error: {
    icon: <XCircle size={14} />, accent: "bg-red-400",
    bg: "rgba(239,68,68,0.04)", iconColor: "text-red-400", border: "rgba(239,68,68,0.15)",
  },
  info: {
    icon: <Info size={14} />, accent: "bg-blue-400",
    bg: "rgba(96,165,250,0.04)", iconColor: "text-blue-400", border: "rgba(96,165,250,0.15)",
  },
};

export default function Notifications() {
  const { data: notifications, isLoading } = useNotifications();
  const markAllRead = useMarkAllRead();

  if (isLoading) return (
    <div className="animate-pulse space-y-4 pb-12 max-w-2xl">
      <div className="glass-card h-12" />
      {[0, 1, 2, 3].map(i => <div key={i} className="glass-card h-20" />)}
    </div>
  );

  const unread = notifications?.filter(n => !n.read) ?? [];
  const read   = notifications?.filter(n => n.read) ?? [];

  return (
    <motion.div
      initial="hidden" animate="show"
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}
      className="max-w-2xl pb-16"
    >
      {/* Header */}
      <motion.div variants={rise(0)} className="flex items-end justify-between mb-8">
        <div>
          <RL>Inbox</RL>
          <h1 className="text-4xl font-bold text-white tracking-tight mt-1.5">Notifications</h1>
        </div>
        {unread.length > 0 && (
          <div className="flex items-center gap-3 pb-1">
            <div className="flex items-center gap-2">
              <div className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary" />
              </div>
              <span className="text-[10px] font-mono text-primary/80">{unread.length} unread</span>
            </div>
            <button
              onClick={() => markAllRead.mutate()}
              disabled={markAllRead.isPending}
              className="chip-filter flex items-center gap-1.5"
            >
              {markAllRead.isPending && <Loader2 size={10} className="animate-spin" />}
              Mark all read
            </button>
          </div>
        )}
      </motion.div>

      {/* Empty state */}
      {(!notifications || notifications.length === 0) && (
        <motion.div variants={rise(0.05)} className="glass-card py-24 flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/[0.07] flex items-center justify-center">
            <BellOff size={20} className="text-white/15" />
          </div>
          <p className="text-[10px] font-mono text-white/20">All clear — no notifications</p>
        </motion.div>
      )}

      {/* Unread */}
      {unread.length > 0 && (
        <motion.div variants={rise(0.05)} className="space-y-3">
          <div className="flex items-center gap-3 mb-4">
            <RL>Unread</RL>
            <div className="flex-1 h-px bg-white/[0.05]" />
          </div>
          {unread.map((n) => {
            const cfg = TYPE_CONFIG[n.type] ?? TYPE_CONFIG["info"];
            return (
              <div
                key={n.id}
                className="glass-card overflow-hidden flex"
                style={{ borderColor: cfg.border, background: `linear-gradient(160deg, ${cfg.bg} 0%, rgba(12,16,32,0.92) 100%)` }}
              >
                {/* Accent bar */}
                <div className={cn("w-1 shrink-0 self-stretch", cfg.accent)} />
                <div className="flex items-start gap-4 px-5 py-4 flex-1">
                  <div className={cn("mt-0.5 shrink-0", cfg.iconColor)}>{cfg.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-white leading-tight">{n.message}</p>
                      <div className={cn("w-2 h-2 rounded-full shrink-0 mt-1", cfg.accent)}
                        style={{ boxShadow: `0 0 8px currentColor` }} />
                    </div>
                    <p className="text-[9px] font-mono text-white/20 mt-2">{n.date}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </motion.div>
      )}

      {/* Read */}
      {read.length > 0 && (
        <motion.div variants={rise(0.08)} className={cn("space-y-2", unread.length > 0 && "mt-8")}>
          <div className="flex items-center gap-3 mb-4">
            <RL>Earlier</RL>
            <div className="flex-1 h-px bg-white/[0.05]" />
          </div>
          {read.map((n) => {
            const cfg = TYPE_CONFIG[n.type] ?? TYPE_CONFIG["info"];
            return (
              <div
                key={n.id}
                className="glass-card overflow-hidden flex opacity-40"
              >
                <div className="w-1 shrink-0 self-stretch bg-white/10" />
                <div className="flex items-start gap-4 px-5 py-4 flex-1">
                  <div className={cn("mt-0.5 shrink-0", cfg.iconColor)}>{cfg.icon}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white/60 leading-tight">{n.message}</p>
                    <p className="text-[9px] font-mono text-white/20 mt-2">{n.date}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </motion.div>
      )}
    </motion.div>
  );
}
