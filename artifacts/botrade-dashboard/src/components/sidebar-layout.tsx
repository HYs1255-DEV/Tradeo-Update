import { ReactNode, useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { LayoutDashboard, ArrowDownCircle, ArrowUpCircle, Settings, LogOut, Menu, X, Bot, History, Bell, Shield, ClipboardList, Store, Lock, Radio, Zap, Wallet, Activity, Layers } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { cn } from "@/lib/utils";
import { useNotifications } from "@/hooks/use-dashboard-data";

const PARTICLES = [
  { top: "12%", left: "22%",   size: 2,   anim: "particle-float-1", dur: "9s",  delay: "0s",   color: "rgba(255,122,0,0.4)" },
  { top: "38%", left: "68%",   size: 1.5, anim: "particle-float-2", dur: "12s", delay: "2.5s", color: "rgba(255,122,0,0.28)" },
  { top: "65%", left: "42%",   size: 2,   anim: "particle-float-3", dur: "10s", delay: "5s",   color: "rgba(255,122,0,0.32)" },
  { top: "25%", left: "78%",   size: 1,   anim: "particle-float-1", dur: "14s", delay: "1.5s", color: "rgba(255,122,0,0.22)" },
  { top: "80%", left: "15%",   size: 1.5, anim: "particle-float-2", dur: "11s", delay: "7s",   color: "rgba(255,122,0,0.25)" },
  { top: "52%", left: "88%",   size: 1,   anim: "particle-float-3", dur: "13s", delay: "3s",   color: "rgba(255,122,0,0.2)" },
  { top: "88%", left: "60%",   size: 1.5, anim: "particle-float-1", dur: "15s", delay: "6s",   color: "rgba(255,122,0,0.18)" },
];

export function SidebarLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { data: notifications } = useNotifications();
  const orb1Ref = useRef<HTMLDivElement>(null);
  const orb2Ref = useRef<HTMLDivElement>(null);
  const orb3Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 32;
      const y = (e.clientY / window.innerHeight - 0.5) * 22;
      if (orb1Ref.current) orb1Ref.current.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
      if (orb2Ref.current) orb2Ref.current.style.transform = `translate(${-x * 0.2}px, ${-y * 0.2}px)`;
      if (orb3Ref.current) orb3Ref.current.style.transform = `translate(${x * 0.12}px, ${y * 0.12}px)`;
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const getInitials = (name: string) => name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();
  const unreadNotifications = notifications?.filter(n => !n.read).length ?? 0;
  const isAdmin = user?.role === "admin";

  const userNavItems = [
    { name: "Dashboard",           href: "/dashboard",           icon: <LayoutDashboard size={16} /> },
    { name: "My Bots",             href: "/my-bots",             icon: <Bot size={16} /> },
    { name: "Deposit",             href: "/deposit",             icon: <ArrowUpCircle size={16} /> },
    { name: "Cash Out",            href: "/cash-out",            icon: <ArrowDownCircle size={16} /> },
    { name: "Withdrawal History",  href: "/withdrawal-history",  icon: <History size={16} /> },
    { name: "Bot Access History",  href: "/bot-access-history",  icon: <ClipboardList size={16} /> },
    { name: "Notifications",       href: "/notifications",       icon: <Bell size={16} />, badge: unreadNotifications > 0 ? unreadNotifications : undefined },
    { name: "Bot Marketplace",     href: "/marketplace",         icon: <Store size={16} /> },
    { name: "Settings",            href: "/settings",            icon: <Settings size={16} /> },
  ];

  const adminNavItems = [
    { name: "Admin Dashboard",     href: "/admin",                       icon: <LayoutDashboard size={16} /> },
    { name: "Users",               href: "/admin/users",                 icon: <Bot size={16} /> },
    { name: "Deposit Requests",    href: "/admin/deposits",              icon: <ArrowUpCircle size={16} /> },
    { name: "Withdrawals",         href: "/admin/withdrawals",           icon: <ArrowDownCircle size={16} /> },
    { name: "Bot Requests",        href: "/admin/bot-requests",          icon: <ClipboardList size={16} /> },
    { name: "Bot Instances",       href: "/admin/bot-instances",         icon: <Layers size={16} /> },
    { name: "Market Control",      href: "/admin/market-control",        icon: <Activity size={16} /> },
    { name: "Deletion Requests",   href: "/admin/deletions",             icon: <History size={16} /> },
    { name: "Notifications Center",href: "/admin/notifications-center",  icon: <Bell size={16} /> },
    { name: "Activity Log",        href: "/admin/activity-log",          icon: <History size={16} /> },
    { name: "Finance Ledger",      href: "/admin/finance",               icon: <Wallet size={16} /> },
    { name: "Admin Settings",      href: "/admin/settings",              icon: <Settings size={16} /> },
  ];

  const navItems = isAdmin ? adminNavItems : userNavItems;

  const NavLink = ({ item }: { item: typeof navItems[0] }) => {
    const isActive = location === item.href || (item.href !== "/dashboard" && item.href !== "/admin" && location.startsWith(item.href));
    return (
      <Link href={item.href}>
        <motion.div
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium cursor-pointer relative overflow-hidden select-none",
            isActive ? "sidebar-link-active text-primary" : "text-muted-foreground"
          )}
          onClick={() => setIsMobileOpen(false)}
          whileHover={isActive ? {} : { backgroundColor: "rgba(255,255,255,0.04)", color: "rgba(255,255,255,0.75)" }}
          transition={{ duration: 0.2 }}
        >
          {isActive && (
            <motion.div
              className="sidebar-active-bar"
              layoutId="sidebar-active-bar"
              transition={{ type: "spring", stiffness: 400, damping: 32 }}
            />
          )}
          {isActive && (
            <>
              <div className="absolute inset-0 rounded-xl pointer-events-none"
                style={{ background: "radial-gradient(ellipse at 20% 50%, rgba(255,122,0,0.13) 0%, transparent 70%)" }}
              />
              <div className="absolute inset-0 rounded-xl pointer-events-none border border-primary/15" />
            </>
          )}
          <span className={cn(
            "transition-all duration-300 relative z-10",
            isActive ? "text-primary drop-shadow-[0_0_8px_rgba(255,122,0,0.75)]" : ""
          )}>
            {item.icon}
          </span>
          <span className="relative z-10 tracking-wide">{item.name}</span>
          {"badge" in item && item.badge && (
            <span className="ml-auto bg-primary text-black text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center shadow-[0_0_10px_rgba(255,122,0,0.55)] relative z-10">
              {item.badge}
            </span>
          )}
        </motion.div>
      </Link>
    );
  };

  const now = new Date();
  const sessionTime = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-5 flex items-center gap-3 relative">
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: "radial-gradient(ellipse at 30% 60%, rgba(255,122,0,0.08) 0%, transparent 70%)" }}
        />
        <div className="w-12 h-12 rounded-xl bg-primary/15 border border-primary/25 flex items-center justify-center flex-shrink-0 relative"
          style={{ boxShadow: "0 0 20px rgba(255,122,0,0.18), inset 0 1px 0 rgba(255,255,255,0.06)" }}>
          <img
            src={`${import.meta.env.BASE_URL}images/tradeo-logo.png`}
            alt="Tradeo"
            className="w-8 h-8 relative z-10"
            onError={(e) => {
              const el = e.target as HTMLImageElement;
              el.style.display = "none";
              el.parentElement!.innerHTML += '<span style="color:#FF7A00;font-size:13px;font-weight:800;font-family:monospace">T</span>';
            }}
          />
        </div>
        <div className="relative z-10">
          <span className="font-display font-bold text-white text-base tracking-tight">Tradeo</span>
          {isAdmin
            ? <p className="text-[9px] text-primary/80 font-mono tracking-[0.2em] uppercase mt-0.5">Admin Terminal</p>
            : <p className="text-[9px] text-muted-foreground/40 font-mono tracking-[0.2em] uppercase mt-0.5">Client Portal</p>
          }
        </div>
      </div>

      <div className="sep-animated mx-4 mb-1" />

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {isAdmin && (
          <div className="flex items-center gap-2 px-3 mb-4">
            <Shield size={11} className="text-primary/70" />
            <span className="text-[9px] font-mono text-primary/70 uppercase tracking-[0.18em]">Admin Access</span>
          </div>
        )}
        {navItems.map(item => <NavLink key={item.href} item={item} />)}
        {isAdmin && (
          <>
            <div className="sep-animated mx-3 my-3" />
            <Link href="/dashboard">
              <motion.div
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground cursor-pointer"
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

      {/* User area glass card */}
      <div className="p-4">
        <div className="sep-animated mb-3" />
        <div
          className="rounded-2xl border border-white/[0.06] p-3 mb-2"
          style={{ background: "rgba(255,255,255,0.025)", backdropFilter: "blur(12px)" }}
        >
          <div className="flex items-center gap-2.5 mb-2.5">
            <div className="w-8 h-8 rounded-full bg-primary/15 border border-primary/25 flex items-center justify-center text-primary text-xs font-bold flex-shrink-0"
              style={{ boxShadow: "0 0 14px rgba(255,122,0,0.18)" }}>
              {user?.name ? getInitials(user.name) : "U"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white/90 truncate tracking-tight">{user?.name || "User"}</p>
              <p className="text-[9px] font-mono text-muted-foreground/50 truncate">{user?.email}</p>
            </div>
          </div>
          <motion.button
            onClick={logout}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-[10px] font-mono text-muted-foreground/50 group tracking-wide"
            whileHover={{ backgroundColor: "rgba(239,68,68,0.08)", color: "rgba(248,113,113,1)" }}
            transition={{ duration: 0.2 }}
          >
            <LogOut size={11} className="group-hover:rotate-12 transition-transform duration-300 shrink-0" />
            <span>Sign Out</span>
          </motion.button>
        </div>

        {/* Status strip */}
        <div
          className="rounded-xl border border-white/[0.04] px-3 py-2.5 space-y-1.5"
          style={{ background: "rgba(255,122,0,0.025)" }}
        >
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full status-dot-active flex-shrink-0" />
            <span className="text-[9px] text-muted-foreground/40 font-mono tracking-[0.12em] uppercase flex-1">Session Active</span>
            <span className="text-[9px] text-muted-foreground/25 font-mono">{sessionTime}</span>
          </div>
          <div className="flex items-center gap-2">
            <Lock size={8} className="text-muted-foreground/20 flex-shrink-0" />
            <span className="text-[9px] text-muted-foreground/25 font-mono tracking-[0.12em] uppercase">Secure Channel</span>
          </div>
          <div className="flex items-center gap-2">
            <Zap size={8} className="text-success/35 flex-shrink-0" />
            <span className="text-[9px] text-muted-foreground/22 font-mono tracking-[0.12em] uppercase flex-1">Latency: 12ms</span>
            <span className="text-[9px] text-success/35 font-mono uppercase">OK</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex overflow-hidden relative">
      <div ref={orb1Ref} className="bg-orb bg-orb-1" style={{ transition: "transform 1.2s cubic-bezier(0.23,1,0.32,1)" }} />
      <div ref={orb2Ref} className="bg-orb bg-orb-2" style={{ transition: "transform 1.4s cubic-bezier(0.23,1,0.32,1)" }} />
      <div ref={orb3Ref} className="bg-orb bg-orb-3" style={{ transition: "transform 1.8s cubic-bezier(0.23,1,0.32,1)" }} />
      <div className="grid-overlay" />

      {PARTICLES.map((p, i) => (
        <div
          key={i}
          className="particle"
          style={{
            top: p.top, left: p.left,
            width: `${p.size}px`, height: `${p.size}px`,
            background: p.color,
            boxShadow: `0 0 ${p.size * 4}px ${p.color}`,
            animation: `${p.anim} ${p.dur} ${p.delay} ease-in-out infinite`,
            zIndex: 2,
          }}
        />
      ))}

      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            className="fixed inset-0 modal-backdrop z-40 lg:hidden"
            onClick={() => setIsMobileOpen(false)}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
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
        <header className="h-14 border-b border-white/[0.04] flex items-center justify-between px-5 lg:hidden sticky top-0 bg-background/88 backdrop-blur-xl z-30">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-primary/15 border border-primary/20 flex items-center justify-center">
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
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.52, ease: [0.23, 1, 0.32, 1] }}
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
