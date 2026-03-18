import { ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { LayoutDashboard, ArrowDownCircle, Settings, LogOut, Menu, X, MessageCircle, Bot, History, Bell, Shield, ClipboardList } from "lucide-react";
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
    { name: "Dashboard", href: "/dashboard", icon: <LayoutDashboard size={18} /> },
    { name: "My Bots", href: "/my-bots", icon: <Bot size={18} /> },
    { name: "Cash Out", href: "/cash-out", icon: <ArrowDownCircle size={18} /> },
    { name: "Withdrawal History", href: "/withdrawal-history", icon: <History size={18} /> },
    { name: "Bot Access History", href: "/bot-access-history", icon: <ClipboardList size={18} /> },
    { name: "Notifications", href: "/notifications", icon: <Bell size={18} />, badge: unreadNotifications > 0 ? unreadNotifications : undefined },
    { name: "Contact / Buy Bots", href: "/contact", icon: <MessageCircle size={18} /> },
    { name: "Settings", href: "/settings", icon: <Settings size={18} /> },
  ];

  const adminNavItems = [
    { name: "Admin Dashboard", href: "/admin", icon: <LayoutDashboard size={18} /> },
    { name: "Users", href: "/admin/users", icon: <Bot size={18} /> },
    { name: "Withdrawals", href: "/admin/withdrawals", icon: <ArrowDownCircle size={18} /> },
    { name: "Bot Requests", href: "/admin/bot-requests", icon: <ClipboardList size={18} /> },
    { name: "Deletion Requests", href: "/admin/deletions", icon: <History size={18} /> },
    { name: "Notifications Center", href: "/admin/notifications-center", icon: <Bell size={18} /> },
    { name: "Activity Log", href: "/admin/activity-log", icon: <History size={18} /> },
    { name: "Admin Settings", href: "/admin/settings", icon: <Settings size={18} /> },
  ];

  const navItems = isAdmin ? adminNavItems : userNavItems;

  const NavLink = ({ item }: { item: typeof navItems[0] }) => {
    const isActive = location === item.href || (item.href !== "/dashboard" && item.href !== "/admin" && location.startsWith(item.href));
    return (
      <Link href={item.href}>
        <div
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer relative",
            isActive
              ? "bg-primary/15 text-primary border border-primary/20"
              : "text-muted-foreground hover:text-white hover:bg-white/5"
          )}
          onClick={() => setIsMobileOpen(false)}
        >
          <span className={isActive ? "text-primary" : ""}>{item.icon}</span>
          <span>{item.name}</span>
          {"badge" in item && item.badge && (
            <span className="ml-auto bg-primary text-white text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
              {item.badge}
            </span>
          )}
        </div>
      </Link>
    );
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 flex items-center gap-3 border-b border-white/5">
        <img src={`${import.meta.env.BASE_URL}images/tradeo-logo.png`} alt="Tradeo" className="w-8 h-8" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
        <div>
          <span className="font-display font-bold text-white text-lg">Tradeo</span>
          {isAdmin && <p className="text-xs text-primary font-medium">Admin Panel</p>}
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {isAdmin && (
          <div className="flex items-center gap-2 px-3 mb-3">
            <Shield size={12} className="text-primary" />
            <span className="text-xs font-semibold text-primary uppercase tracking-wider">Admin</span>
          </div>
        )}
        {navItems.map(item => <NavLink key={item.href} item={item} />)}
        {isAdmin && (
          <>
            <div className="border-t border-white/5 my-3" />
            <Link href="/dashboard">
              <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-white hover:bg-white/5 transition-all cursor-pointer" onClick={() => setIsMobileOpen(false)}>
                <LayoutDashboard size={18} />
                <span>User View</span>
              </div>
            </Link>
          </>
        )}
      </nav>

      <div className="p-4 border-t border-white/5">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary text-xs font-bold flex-shrink-0">
            {user?.name ? getInitials(user.name) : "U"}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user?.name || "User"}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
        </div>
        <button onClick={logout} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-all">
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex overflow-hidden">
      {isMobileOpen && <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden" onClick={() => setIsMobileOpen(false)} />}
      <aside className={cn("fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-white/5 flex flex-col transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static", isMobileOpen ? "translate-x-0" : "-translate-x-full")}>
        <SidebarContent />
      </aside>
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        <header className="h-14 border-b border-white/5 flex items-center justify-between px-5 lg:hidden sticky top-0 bg-background/80 backdrop-blur-md z-30">
          <div className="flex items-center gap-2">
            <img src={`${import.meta.env.BASE_URL}images/tradeo-logo.png`} alt="Tradeo" className="w-6 h-6" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
            <span className="font-display font-bold text-white">Tradeo</span>
          </div>
          <button onClick={() => setIsMobileOpen(!isMobileOpen)} className="text-muted-foreground hover:text-white">
            {isMobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </header>
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
