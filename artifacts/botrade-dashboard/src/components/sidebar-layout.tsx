import { ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { LayoutDashboard, ArrowDownCircle, Settings, LogOut, Menu, X, Bot, History, Bell, Shield, ClipboardList, Store, Lock, Radio } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { cn } from "@/lib/utils";
import { useNotifications } from "@/hooks/use-dashboard-data";

export function SidebarLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { data: notifications } = useNotifications();

  const getInitials = (name: string) => name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();
  const unreadNotifications = notifications?.filter(n => !n.read).length ?? 0;
  const isAdmin = user?.email === "admin@tradeo.io";

  const userNavItems = [
    { name: "Dashboard", href: "/dashboard", icon: <LayoutDashboard size={16} /> },
    { name: "My Bots", href: "/my-bots", icon: <Bot size={16} /> },
    { name: "Cash Out", href: "/cash-out", icon: <ArrowDownCircle size={16} /> },
    { name: "Withdrawal History", href: "/withdrawal-history", icon: <History size={16} /> },
    { name: "Bot Access History", href: "/bot-access-history", icon: <ClipboardList size={16} /> },
    { name: "Notifications", href: "/notifications", icon: <Bell size={16} />, badge: unreadNotifications > 0 ? unreadNotifications : undefined },
    { name: "Bot Marketplace", href: "/marketplace", icon: <Store size={16} /> },
    { name: "Settings", href: "/settings", icon: <Settings size={16} /> },
  ];

  const adminNavItems = [
    { name: "Admin Dashboard", href: "/admin", icon: <LayoutDashboard size={16} /> },
    { name: "Users", href: "/admin/users", icon: <Bot size={16} /> },
    { name: "Withdrawals", href: "/admin/withdrawals", icon: <ArrowDownCircle size={16} /> },
    { name: "Bot Requests", href: "/admin/bot-requests", icon: <ClipboardList size={16} /> },
    { name: "Deletion Requests", href: "/admin/deletions", icon: <History size={16} /> },
    { name: "Notifications Center", href: "/admin/notifications-center", icon: <Bell size={16} /> },
    { name: "Activity Log", href: "/admin/activity-log", icon: <History size={16} /> },
    { name: "Admin Settings", href: "/admin/settings", icon: <Settings size={16} /> },
  ];

  const navItems = isAdmin ? adminNavItems : userNavItems;

  const NavLink = ({ item }: { item: typeof navItems[0] }) => {
    const isActive = location === item.href || (item.href !== "/dashboard" && item.href !== "/admin" && location.startsWith(item.href));
    return (
      <Link href={item.href}>
        <motion.div
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer relative overflow-hidden select-none",
            isActive
              ? "sidebar-link-active text-primary"
              : "text-muted-foreground hover:text-white/80"
          )}
          onClick={() => setIsMobileOpen(false)}
          whileHover={isActive ? {} : { backgroundColor: "rgba(255,255,255,0.04)" }}
          transition={{ duration: 0.2 }}
        >
          {isActive && (
            <motion.div
              className="sidebar-active-bar"
              layoutId="sidebar-active-bar"
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
            />
          )}
          {isActive && (
            <div className="absolute inset-0 rounded-lg pointer-events-none"
              style={{ background: "radial-gradient(ellipse at 20% 50%, rgba(255,122,0,0.08) 0%, transparent 70%)" }}
            />
          )}
          <span className={cn(
            "transition-all duration-300 relative z-10",
            isActive ? "text-primary drop-shadow-[0_0_6px_rgba(255,122,0,0.6)]" : ""
          )}>
            {item.icon}
          </span>
          <span className="relative z-10 tracking-wide">{item.name}</span>
          {"badge" in item && item.badge && (
            <span className="ml-auto bg-primary text-black text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center shadow-[0_0_8px_rgba(255,122,0,0.5)] relative z-10">
              {item.badge}
            </span>
          )}
        </motion.div>
      </Link>
    );
  };

  const now = new Date();
  const sessionTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 flex items-center gap-3 relative">
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: "radial-gradient(ellipse at 30% 60%, rgba(255,122,0,0.06) 0%, transparent 70%)" }}
        />
        <div className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/20 flex items-center justify-center flex-shrink-0 relative">
          <div className="absolute inset-0 rounded-lg" style={{ background: "radial-gradient(circle, rgba(255,122,0,0.15) 0%, transparent 70%)" }} />
          <img
            src={`${import.meta.env.BASE_URL}images/tradeo-logo.png`}
            alt="Tradeo"
            className="w-5 h-5 relative z-10"
            onError={(e) => {
              const el = e.target as HTMLImageElement;
              el.style.display = "none";
              el.parentElement!.innerHTML += '<span class="text-primary text-xs font-bold relative z-10">T</span>';
            }}
          />
        </div>
        <div className="relative z-10">
          <span className="font-display font-bold text-white text-base tracking-tight">Tradeo</span>
          {isAdmin ? (
            <p className="text-[10px] text-primary/80 font-medium tracking-widest uppercase mt-0.5">Admin Terminal</p>
          ) : (
            <p className="text-[10px] text-muted-foreground/60 font-medium tracking-widest uppercase mt-0.5">Client Portal</p>
          )}
        </div>
      </div>

      <div className="mx-4 mb-1 h-px" style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.05), transparent)" }} />

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {isAdmin && (
          <div className="flex items-center gap-2 px-3 mb-4">
            <Shield size={11} className="text-primary/70" />
            <span className="text-[10px] font-semibold text-primary/70 uppercase tracking-[0.14em]">Admin Access</span>
          </div>
        )}
        {navItems.map(item => <NavLink key={item.href} item={item} />)}
        {isAdmin && (
          <>
            <div className="mx-3 my-3 h-px" style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.05), transparent)" }} />
            <Link href="/dashboard">
              <motion.div
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground cursor-pointer relative"
                onClick={() => setIsMobileOpen(false)}
                whileHover={{ backgroundColor: "rgba(255,255,255,0.04)", color: "rgba(255,255,255,0.8)" }}
                transition={{ duration: 0.2 }}
              >
                <LayoutDashboard size={16} />
                <span className="tracking-wide">User View</span>
              </motion.div>
            </Link>
          </>
        )}
      </nav>

      <div className="p-4">
        <div className="mx-0 mb-3 h-px" style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.05), transparent)" }} />
        <div className="flex items-center gap-3 mb-3 px-1">
          <div className="w-8 h-8 rounded-full bg-primary/15 border border-primary/20 flex items-center justify-center text-primary text-xs font-bold flex-shrink-0"
            style={{ boxShadow: "0 0 12px rgba(255,122,0,0.15)" }}>
            {user?.name ? getInitials(user.name) : "U"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white/90 truncate tracking-tight">{user?.name || "User"}</p>
            <p className="text-[11px] text-muted-foreground truncate">{user?.email}</p>
          </div>
        </div>
        <motion.button
          onClick={logout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-muted-foreground/70 hover:text-red-400 transition-colors duration-300 group"
          whileHover={{ backgroundColor: "rgba(239,68,68,0.07)" }}
        >
          <LogOut size={14} className="group-hover:rotate-12 transition-transform duration-300" />
          <span className="tracking-wide">Sign Out</span>
        </motion.button>
      </div>

      <div className="px-4 py-2.5" style={{ background: "linear-gradient(0deg, rgba(255,122,0,0.03) 0%, transparent 100%)" }}>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full status-dot-active" />
          <span className="text-[10px] text-muted-foreground/50 font-mono tracking-widest uppercase">Session Active</span>
          <span className="ml-auto text-[10px] text-muted-foreground/35 font-mono">{sessionTime}</span>
        </div>
        <div className="flex items-center gap-2 mt-1">
          <Lock size={9} className="text-muted-foreground/30" />
          <span className="text-[10px] text-muted-foreground/30 font-mono tracking-widest uppercase">Secure Channel</span>
          <Radio size={9} className="ml-auto text-muted-foreground/25" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex overflow-hidden relative">
      <div className="bg-orb bg-orb-1" />
      <div className="bg-orb bg-orb-2" />
      <div className="bg-orb bg-orb-3" />

      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            className="fixed inset-0 modal-backdrop z-40 lg:hidden"
            onClick={() => setIsMobileOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          />
        )}
      </AnimatePresence>

      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 sidebar-premium flex flex-col transform transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] lg:translate-x-0 lg:static",
        isMobileOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <SidebarContent />
      </aside>

      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto relative z-10">
        <header className="h-14 border-b border-white/[0.04] flex items-center justify-between px-5 lg:hidden sticky top-0 bg-background/85 backdrop-blur-xl z-30">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-primary/15 border border-primary/20 flex items-center justify-center">
              <img
                src={`${import.meta.env.BASE_URL}images/tradeo-logo.png`}
                alt="Tradeo"
                className="w-4 h-4"
                onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
              />
            </div>
            <span className="font-display font-bold text-white tracking-tight">Tradeo</span>
          </div>
          <button
            onClick={() => setIsMobileOpen(!isMobileOpen)}
            className="text-muted-foreground/60 hover:text-white transition-colors duration-200 p-1"
          >
            <AnimatePresence mode="wait">
              {isMobileOpen
                ? <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}><X size={20} /></motion.div>
                : <motion.div key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}><Menu size={20} /></motion.div>
              }
            </AnimatePresence>
          </button>
        </header>

        <div className="p-5 sm:p-7 lg:p-9 max-w-7xl mx-auto w-full">
          <motion.div
            key={location}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
