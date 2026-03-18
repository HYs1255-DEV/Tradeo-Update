import { motion } from "framer-motion";
import { useNotifications, useMarkAllRead } from "@/hooks/use-dashboard-data";
import { Card, Button } from "@/components/ui/core";
import { cn } from "@/lib/utils";
import { CheckCircle2, Info, AlertTriangle, XCircle, Bell } from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export default function Notifications() {
  const { data: notifications, isLoading } = useNotifications();
  const markAllRead = useMarkAllRead();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const getIcon = (type: string) => {
    switch (type) {
      case "success": return <CheckCircle2 className="text-success w-5 h-5" />;
      case "warning": return <AlertTriangle className="text-primary w-5 h-5" />;
      case "error": return <XCircle className="text-destructive w-5 h-5" />;
      case "info": default: return <Info className="text-muted-foreground w-5 h-5" />;
    }
  };

  const hasUnread = notifications?.some(n => !n.read);

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-12 max-w-4xl mx-auto"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight flex items-center gap-3">
            <Bell className="text-primary" /> Notifications
          </h1>
        </div>
        {hasUnread && (
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => markAllRead.mutate()}
            disabled={markAllRead.isPending}
          >
            Mark all as read
          </Button>
        )}
      </div>

      <motion.div variants={itemVariants}>
        <Card className="overflow-hidden">
          {(!notifications || notifications.length === 0) ? (
            <div className="p-12 text-center flex flex-col items-center justify-center">
              <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4 text-muted-foreground">
                <Bell size={24} />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">No notifications</h3>
              <p className="text-muted-foreground text-sm">
                You're all caught up! We'll notify you when something important happens.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {notifications.map((n) => (
                <div 
                  key={n.id} 
                  className={cn(
                    "p-4 sm:p-6 flex gap-4 transition-colors hover:bg-white/[0.02] relative",
                    !n.read && "bg-white/[0.01]"
                  )}
                >
                  {!n.read && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary glow-primary" />
                  )}
                  <div className="shrink-0 mt-1">
                    {getIcon(n.type)}
                  </div>
                  <div className="flex-1">
                    <p className={cn(
                      "text-sm mb-1", 
                      n.read ? "text-muted-foreground" : "text-white font-medium"
                    )}>
                      {n.message}
                    </p>
                    <p className="text-xs text-muted-foreground">{n.date}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </motion.div>
    </motion.div>
  );
}
