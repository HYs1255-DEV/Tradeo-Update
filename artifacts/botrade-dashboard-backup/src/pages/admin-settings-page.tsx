import { useState } from "react";
import { Save, RefreshCw, AlertTriangle, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const RL = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[9px] font-mono tracking-[0.28em] text-white/25 uppercase select-none">{children}</p>
);
const rise = (d = 0) => ({
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] as any, delay: d } },
});

function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={cn(
        "relative w-11 h-6 rounded-full transition-all border",
        on ? "bg-primary/25 border-primary/40" : "bg-white/[0.04] border-white/[0.08]"
      )}
    >
      <div className={cn(
        "absolute top-0.5 w-5 h-5 rounded-full transition-all",
        on ? "left-5 bg-primary shadow-[0_0_8px_rgba(255,122,0,0.5)]" : "left-0.5 bg-white/20"
      )} />
    </button>
  );
}

export default function AdminSettingsPage() {
  const { toast } = useToast();
  const [platform, setPlatform] = useState({ name: "Tradeo", tagline: "Premium Crypto Trading Bots", withdrawalLimit: "10000", maintenanceMode: false, registrationOpen: true });
  const [security, setSecurity] = useState({ requireKYC: true, twoFactorAdmin: true, sessionTimeout: "60", ipWhitelist: "" });
  const [notifs, setNotifs] = useState({ emailNotifs: true, botApprovalNotif: true, withdrawalNotif: true, deletionNotif: true });

  const save = (section: string) => toast({ title: "Settings Saved", description: `${section} settings have been updated.` });

  return (
    <motion.div initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }} className="pb-16 max-w-3xl">
      {/* Header */}
      <motion.div variants={rise(0)} className="flex items-end justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Shield size={11} className="text-primary/70" />
            <RL>Admin Terminal</RL>
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight">Platform Settings</h1>
        </div>
      </motion.div>

      {/* Platform Settings */}
      <motion.div variants={rise(0.05)} className="glass-card overflow-hidden mb-5">
        <div className="px-5 py-4 border-b border-white/[0.055]">
          <RL>Platform Settings</RL>
        </div>
        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: "Platform Name", value: platform.name, onChange: (v: string) => setPlatform(p => ({ ...p, name: v })) },
              { label: "Tagline", value: platform.tagline, onChange: (v: string) => setPlatform(p => ({ ...p, tagline: v })) },
              { label: "Daily Withdrawal Limit ($)", value: platform.withdrawalLimit, onChange: (v: string) => setPlatform(p => ({ ...p, withdrawalLimit: v })) },
            ].map(f => (
              <div key={f.label}>
                <RL>{f.label}</RL>
                <input
                  value={f.value} onChange={e => f.onChange(e.target.value)}
                  className="input-dark mt-2"
                />
              </div>
            ))}
          </div>
          <div className="space-y-2 pt-1">
            {[
              { label: "Maintenance Mode", key: "maintenanceMode" as const, desc: "Users will see a maintenance notice" },
              { label: "Open Registration", key: "registrationOpen" as const, desc: "Allow new users to sign up" },
            ].map(f => (
              <div key={f.label} className="flex items-center justify-between px-4 py-3.5 rounded-xl border border-white/[0.05] hover:bg-white/[0.02] transition-colors">
                <div>
                  <p className="text-sm text-white/60">{f.label}</p>
                  <p className="text-[10px] font-mono text-white/20 mt-0.5">{f.desc}</p>
                </div>
                <Toggle on={platform[f.key]} onToggle={() => setPlatform(p => ({ ...p, [f.key]: !p[f.key] }))} />
              </div>
            ))}
          </div>
          {platform.maintenanceMode && (
            <div className="flex items-center gap-2.5 p-3.5 rounded-xl border border-yellow-400/20 bg-yellow-400/[0.04]">
              <AlertTriangle size={12} className="text-yellow-400/70 shrink-0" />
              <p className="text-[10px] font-mono text-yellow-400/60">Maintenance mode is ON — users see a maintenance notice.</p>
            </div>
          )}
          <button onClick={() => save("Platform")} className="btn-glass flex items-center gap-2 px-4 py-2.5 text-xs font-mono rounded-xl">
            <Save size={12} /> Save Platform Settings
          </button>
        </div>
      </motion.div>

      {/* Security Settings */}
      <motion.div variants={rise(0.08)} className="glass-card overflow-hidden mb-5">
        <div className="px-5 py-4 border-b border-white/[0.055]">
          <RL>Security Settings</RL>
        </div>
        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: "Session Timeout (minutes)", value: security.sessionTimeout, onChange: (v: string) => setSecurity(p => ({ ...p, sessionTimeout: v })) },
              { label: "IP Whitelist (comma-separated)", value: security.ipWhitelist, onChange: (v: string) => setSecurity(p => ({ ...p, ipWhitelist: v })), placeholder: "Leave empty to allow all" },
            ].map(f => (
              <div key={f.label}>
                <RL>{f.label}</RL>
                <input
                  value={f.value} onChange={e => f.onChange(e.target.value)}
                  placeholder={f.placeholder}
                  className="input-dark mt-2"
                />
              </div>
            ))}
          </div>
          <div className="space-y-2 pt-1">
            {[
              { label: "Require KYC for Withdrawals", key: "requireKYC" as const },
              { label: "Require 2FA for Admin Login", key: "twoFactorAdmin" as const },
            ].map(f => (
              <div key={f.label} className="flex items-center justify-between px-4 py-3.5 rounded-xl border border-white/[0.05] hover:bg-white/[0.02] transition-colors">
                <p className="text-sm text-white/60">{f.label}</p>
                <Toggle on={security[f.key]} onToggle={() => setSecurity(p => ({ ...p, [f.key]: !p[f.key] }))} />
              </div>
            ))}
          </div>
          <button onClick={() => save("Security")} className="btn-glass flex items-center gap-2 px-4 py-2.5 text-xs font-mono rounded-xl">
            <Save size={12} /> Save Security Settings
          </button>
        </div>
      </motion.div>

      {/* Notification Preferences */}
      <motion.div variants={rise(0.1)} className="glass-card overflow-hidden mb-5">
        <div className="px-5 py-4 border-b border-white/[0.055]">
          <RL>Admin Notification Preferences</RL>
        </div>
        <div className="p-6 space-y-2">
          {[
            { label: "Email notifications for new events", key: "emailNotifs" as const },
            { label: "Notify on bot access requests", key: "botApprovalNotif" as const },
            { label: "Notify on withdrawal requests", key: "withdrawalNotif" as const },
            { label: "Notify on account deletion requests", key: "deletionNotif" as const },
          ].map(f => (
            <div key={f.label} className="flex items-center justify-between px-4 py-3.5 rounded-xl border border-white/[0.05] hover:bg-white/[0.02] transition-colors">
              <p className="text-sm text-white/60">{f.label}</p>
              <Toggle on={notifs[f.key]} onToggle={() => setNotifs(p => ({ ...p, [f.key]: !p[f.key] }))} />
            </div>
          ))}
          <div className="pt-3">
            <button onClick={() => save("Notification")} className="btn-glass flex items-center gap-2 px-4 py-2.5 text-xs font-mono rounded-xl">
              <Save size={12} /> Save Notification Preferences
            </button>
          </div>
        </div>
      </motion.div>

      {/* Danger Zone */}
      <motion.div variants={rise(0.12)} className="glass-card overflow-hidden" style={{ borderColor: "rgba(239,68,68,0.12)" }}>
        <div className="px-5 py-4 border-b border-red-500/[0.1]">
          <RL>Danger Zone</RL>
        </div>
        <div className="p-6">
          <p className="text-[11px] text-white/25 mb-5">These actions are irreversible. Use with extreme caution.</p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => toast({ title: "Cache Cleared", description: "Platform cache has been cleared." })}
              className="btn-glass flex items-center gap-2 px-4 py-2.5 text-xs font-mono rounded-xl"
            >
              <RefreshCw size={12} /> Clear Platform Cache
            </button>
            <button
              onClick={() => toast({ title: "Action Blocked", description: "This action requires additional confirmation in production.", variant: "destructive" })}
              className="btn-danger-premium flex items-center gap-2 px-4 py-2.5 text-xs font-mono rounded-xl"
            >
              <AlertTriangle size={12} /> Reset All Bot Assignments
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
