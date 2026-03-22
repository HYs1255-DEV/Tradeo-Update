import { useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/core";
import { Settings, Shield, Bell, Database, Key, Save, RefreshCw, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const cv = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } };
const iv = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } } };

export default function AdminSettingsPage() {
  const { toast } = useToast();
  const [platform, setPlatform] = useState({ name: "Tradeo", tagline: "Premium Crypto Trading Bots", withdrawalLimit: "10000", maintenanceMode: false, registrationOpen: true });
  const [security, setSecurity] = useState({ requireKYC: true, twoFactorAdmin: true, sessionTimeout: "60", ipWhitelist: "" });
  const [notifications, setNotifications] = useState({ emailNotifs: true, botApprovalNotif: true, withdrawalNotif: true, deletionNotif: true });

  const save = (section: string) => toast({ title: "Settings Saved", description: `${section} settings have been updated.` });

  return (
    <motion.div variants={cv} initial="hidden" animate="show" className="space-y-8 pb-12 max-w-4xl mx-auto">
      <div>
        <p className="text-[10px] font-mono tracking-[0.2em] text-primary/50 uppercase mb-2">Admin Terminal</p>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">Platform Settings</h1>
        <p className="text-sm text-muted-foreground/60 mt-1">Configure platform-wide settings, security, and notifications.</p>
      </div>

      <motion.div variants={iv}>
        <Card className="p-6">
          <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2"><Database size={16} className="text-primary" />Platform Settings</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            {[
              { label: "Platform Name", value: platform.name, onChange: (v: string) => setPlatform(p => ({ ...p, name: v })) },
              { label: "Tagline", value: platform.tagline, onChange: (v: string) => setPlatform(p => ({ ...p, tagline: v })) },
              { label: "Daily Withdrawal Limit ($)", value: platform.withdrawalLimit, onChange: (v: string) => setPlatform(p => ({ ...p, withdrawalLimit: v })) },
            ].map(f => (
              <div key={f.label}>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{f.label}</label>
                <input value={f.value} onChange={e => f.onChange(e.target.value)} className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-primary/50" />
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-4 mb-5">
            {[
              { label: "Maintenance Mode", key: "maintenanceMode" as const },
              { label: "Open Registration", key: "registrationOpen" as const },
            ].map(f => (
              <label key={f.label} className="flex items-center gap-3 cursor-pointer">
                <div onClick={() => setPlatform(p => ({ ...p, [f.key]: !p[f.key] }))} className={`w-11 h-6 rounded-full transition-colors relative ${platform[f.key] ? "bg-primary" : "bg-white/10"}`}>
                  <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${platform[f.key] ? "left-5" : "left-0.5"}`} />
                </div>
                <span className="text-sm text-muted-foreground">{f.label}</span>
              </label>
            ))}
          </div>
          {platform.maintenanceMode && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-sm mb-4">
              <AlertTriangle size={15} />Maintenance mode is ON — users will see a maintenance notice.
            </div>
          )}
          <button onClick={() => save("Platform")} className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg text-sm font-medium transition-all"><Save size={14} />Save Platform Settings</button>
        </Card>
      </motion.div>

      <motion.div variants={iv}>
        <Card className="p-6">
          <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2"><Shield size={16} className="text-primary" />Security Settings</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Admin Session Timeout (minutes)</label>
              <input value={security.sessionTimeout} onChange={e => setSecurity(p => ({ ...p, sessionTimeout: e.target.value }))} className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-primary/50" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">IP Whitelist (comma-separated)</label>
              <input value={security.ipWhitelist} onChange={e => setSecurity(p => ({ ...p, ipWhitelist: e.target.value }))} placeholder="Leave empty to allow all" className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50" />
            </div>
          </div>
          <div className="flex flex-wrap gap-4 mb-5">
            {[
              { label: "Require KYC for Withdrawals", key: "requireKYC" as const },
              { label: "Require 2FA for Admin Login", key: "twoFactorAdmin" as const },
            ].map(f => (
              <label key={f.label} className="flex items-center gap-3 cursor-pointer">
                <div onClick={() => setSecurity(p => ({ ...p, [f.key]: !p[f.key] }))} className={`w-11 h-6 rounded-full transition-colors relative ${security[f.key] ? "bg-primary" : "bg-white/10"}`}>
                  <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${security[f.key] ? "left-5" : "left-0.5"}`} />
                </div>
                <span className="text-sm text-muted-foreground">{f.label}</span>
              </label>
            ))}
          </div>
          <button onClick={() => save("Security")} className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg text-sm font-medium transition-all"><Key size={14} />Save Security Settings</button>
        </Card>
      </motion.div>

      <motion.div variants={iv}>
        <Card className="p-6">
          <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2"><Bell size={16} className="text-primary" />Admin Notification Preferences</h2>
          <div className="space-y-3 mb-5">
            {[
              { label: "Email notifications for new events", key: "emailNotifs" as const },
              { label: "Notify on bot access requests", key: "botApprovalNotif" as const },
              { label: "Notify on withdrawal requests", key: "withdrawalNotif" as const },
              { label: "Notify on account deletion requests", key: "deletionNotif" as const },
            ].map(f => (
              <label key={f.label} className="flex items-center justify-between cursor-pointer py-2 border-b border-white/5 last:border-0">
                <span className="text-sm text-muted-foreground">{f.label}</span>
                <div onClick={() => setNotifications(p => ({ ...p, [f.key]: !p[f.key] }))} className={`w-11 h-6 rounded-full transition-colors relative flex-shrink-0 ${notifications[f.key] ? "bg-primary" : "bg-white/10"}`}>
                  <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${notifications[f.key] ? "left-5" : "left-0.5"}`} />
                </div>
              </label>
            ))}
          </div>
          <button onClick={() => save("Notification")} className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg text-sm font-medium transition-all"><Save size={14} />Save Notification Preferences</button>
        </Card>
      </motion.div>

      <motion.div variants={iv}>
        <Card className="p-6 border border-red-500/20">
          <h2 className="text-base font-semibold text-white mb-2 flex items-center gap-2"><AlertTriangle size={16} className="text-red-400" />Danger Zone</h2>
          <p className="text-sm text-muted-foreground mb-4">These actions are irreversible. Use with extreme caution.</p>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => toast({ title: "Cache Cleared", description: "Platform cache has been cleared." })} className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-white rounded-lg text-sm transition-all"><RefreshCw size={14} />Clear Platform Cache</button>
            <button onClick={() => toast({ title: "Action Blocked", description: "This action requires additional confirmation in production.", variant: "destructive" })} className="flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-sm transition-all"><AlertTriangle size={14} />Reset All Bot Assignments</button>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
