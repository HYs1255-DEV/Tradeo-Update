import { motion } from "framer-motion";
import { useNotifications, useMarkAllRead } from "@/hooks/use-dashboard-data";
import { cn } from "@/lib/utils";
import { CheckCircle2, Info, AlertTriangle, XCircle, BellOff, Loader2 } from "lucide-react";

const RL = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[9px] font-mono tracking-[0.28em] text-white/20 uppercase select-none">{children}</p>
);
const Hr = ({ className }: { className?: string }) => (
  <div className={cn("w-full h-px bg-white/[0.055]", className)} />
);
const rise = (d = 0) => ({
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as any, delay: d } },
});

const TYPE_CONFIG: Record<string, { icon: React.ReactNode; bar: string; iconColor: string }> = {
  success: { icon: <CheckCircle2 size={13} />, bar: "bg-emerald-400", iconColor: "text-emerald-400" },
  warning: { icon: <AlertTriangle size={13} />, bar: "bg-primary", iconColor: "text-primary" },
  error:   { icon: <XCircle size={13} />,      bar: "bg-red-400",    iconColor: "text-red-400" },
  info:    { icon: <Info size={13} />,          bar: "bg-blue-400",   iconColor: "text-blue-400" },
};

export default function Notifications() {
  const { data: notifications, isLoading } = useNotifications();
  const markAllRead = useMarkAllRead();

  if (isLoading) return (
    <div className="animate-pulse space-y-4 pb-12 max-w-2xl">
      <div className="h-3 w-36 bg-white/[0.04]" />
      <div className="h-px bg-white/[0.055]" />
      {[0, 1, 2, 3].map(i => <div key={i} className="h-20 bg-white/[0.02]" />)}
    </div>
  );

  const unread = notifications?.filter(n => !n.read) ?? [];
  const read = notifications?.filter(n => n.read) ?? [];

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
              <span className="text-[10px] font-mono text-primary">{unread.length} unread</span>
            </div>
            <button
              onClick={() => markAllRead.mutate()}
              disabled={markAllRead.isPending}
              className="text-[10px] font-mono text-white/30 border border-white/[0.07] px-3 py-1.5 hover:border-white/20 hover:text-white transition-all disabled:opacity-30 flex items-center gap-1.5"
            >
              {markAllRead.isPending && <Loader2 size={10} className="animate-spin" />}
              Mark all read
            </button>
          </div>
        )}
      </motion.div>

      {/* Empty state */}
      {(!notifications || notifications.length === 0) && (
        <motion.div variants={rise(0.05)} className="flex flex-col items-center py-24 gap-4">
          <BellOff size={28} className="text-white/10" />
          <p className="text-[10px] font-mono text-white/20">All clear — no notifications</p>
        </motion.div>
      )}

      {/* Unread */}
      {unread.length > 0 && (
        <motion.div variants={rise(0.05)}>
          <div className="flex items-center gap-3 mb-3">
            <RL>Unread</RL>
            <Hr className="flex-1" />
          </div>
          <div>
            {unread.map((n, i) => {
              const cfg = TYPE_CONFIG[n.type] ?? TYPE_CONFIG["info"];
              return (
                <div key={n.id}>
                  <div className="flex items-start gap-0">
                    {/* Left accent bar */}
                    <div className={cn("w-[3px] shrink-0 self-stretch", cfg.bar)} />
                    <div className="flex items-start gap-4 px-5 py-4 flex-1">
                      <div className={cn("mt-0.5 shrink-0", cfg.iconColor)}>{cfg.icon}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-bold text-white leading-tight">{n.message}</p>
                          <div className={cn("w-1.5 h-1.5 rounded-full shrink-0 mt-1.5", cfg.bar)} />
                        </div>
                        <p className="text-[9px] font-mono text-white/15 mt-2">{n.date}</p>
                      </div>
                    </div>
                  </div>
                  <Hr />
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Read */}
      {read.length > 0 && (
        <motion.div variants={rise(0.08)} className="mt-6">
          <div className="flex items-center gap-3 mb-3">
            <RL>Earlier</RL>
            <Hr className="flex-1" />
          </div>
          <div className="opacity-50">
            {read.map((n, i) => {
              const cfg = TYPE_CONFIG[n.type] ?? TYPE_CONFIG["info"];
              return (
                <div key={n.id}>
                  <div className="flex items-start gap-0">
                    <div className={cn("w-[3px] shrink-0 self-stretch bg-white/10")} />
                    <div className="flex items-start gap-4 px-5 py-4 flex-1">
                      <div className={cn("mt-0.5 shrink-0 opacity-50", cfg.iconColor)}>{cfg.icon}</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white/60 leading-tight">{n.message}</p>
                        <p className="text-[9px] font-mono text-white/15 mt-2">{n.date}</p>
                      </div>
                    </div>
                  </div>
                  <Hr />
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
