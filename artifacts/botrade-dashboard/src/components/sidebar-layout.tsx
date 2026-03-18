import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { LayoutDashboard, ArrowDownCircle, Settings, ShieldCheck, LogOut, Menu, X, MessageCircle, Bot, History, Bell } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { MOCK_NOTIFICATIONS } from "@/lib/fake-data";

export function SidebarLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const getInitials = (name: string) => {
    return name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();
  };

  const unreadNotifications = MOCK_NOTIFICATIONS.filter(n => !n.read).length;

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: <LayoutDashboard size={20} /> },
    { name: "My Bots", href: "/my-bots", icon: <Bot size={20} /> },
    { name: "Cash Out", href: "/cash-out", icon: <ArrowDownCircle size={20} /> },
    { name: "Withdrawal History", href: "/withdrawal-history", icon: <History size={20} /> },
    { name: "Notifications", href: "/notifications", icon: <Bell size={20} />, badge: unreadNotifications > 0 ? unreadNotifications : undefined },
    { name: "Contact / Buy Bots", href: "/contact", icon: <MessageCircle size={20} /> },
    { name: "Settings", href: "/settings", icon: <Settings size={20} /> },
  ];

  if (user?.role === "admin") {
    navItems.push({ name: "Admin Panel", href: "/admin", icon: <ShieldCheck size={20} /> });
  }

  const SidebarContent = () => (
    <>
      <div className="p-6 flex items-center gap-3">
        <img src={`${import.meta.env.BASE_URL}images/tradeo-logo.png`} alt="Tradeo" className="w-8 h-8" />
        <span className="text-xl font-display font-bold text-white tracking-tight">Tradeo</span>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.name} href={item.href} onClick={() => setIsMobileOpen(false)}>
              <span className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer",
                isActive 
                  ? "bg-primary/10 text-primary border-l-2 border-primary" 
                  : "text-muted-foreground hover:bg-white/5 hover:text-white border-l-2 border-transparent"
              )}>
                <span className={isActive ? "text-primary" : "text-muted-foreground"}>
                  {item.icon}
                </span>
                {item.name}
                {item.badge && (
                  <span className="ml-auto bg-primary text-primary-foreground text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 mt-auto">
        <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-sm border border-primary/30">
              {getInitials(user?.name || "User")}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
          </div>
          <button 
            onClick={logout}
            className="flex items-center justify-center gap-2 w-full py-2 text-sm text-muted-foreground hover:text-white hover:bg-white/5 rounded-lg transition-colors"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-white/5 flex flex-col transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static",
        isMobileOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <SidebarContent />
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-6 lg:hidden sticky top-0 bg-background/80 backdrop-blur-md z-30">
          <div className="flex items-center gap-3">
            <img src={`${import.meta.env.BASE_URL}images/tradeo-logo.png`} alt="Tradeo" className="w-6 h-6" />
            <span className="font-display font-bold text-white">Tradeo</span>
          </div>
          <button 
            onClick={() => setIsMobileOpen(!isMobileOpen)}
            className="text-muted-foreground hover:text-white"
          >
            {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </header>

        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
