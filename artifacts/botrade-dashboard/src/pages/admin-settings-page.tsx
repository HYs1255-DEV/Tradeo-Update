import { useState } from "react";
import { Save, RefreshCw, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const RL = ({ children }: { children: React.ReactNode }) => (
  <span className="text-[9px] font-mono tracking-[0.28em] text-white/20 uppercase select-none">{children}</span>
);
const Hr = () => <div className="w-full h-px bg-white/[0.055]" />;

function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={`relative w-10 h-5 transition-colors ${on ? "bg-white/20" : "bg-white/[0.05]"} border ${on ? "border-white/30" : "border-white/[0.07]"}`}
    >
      <div className={`absolute top-0.5 w-4 h-4 bg-white transition-all ${on ? "left-5" : "left-0.5"} opacity-${on ? "70" : "20"}`} />
    </button>
  );
}

function SectionLabel({ children }: { children: string }) {
  return (
    <div className="px-6 py-4 border-b border-white/[0.055]">
      <RL>{children}</RL>
    </div>
  );
}

function FieldInput({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div>
      <RL>{label}</RL>
      <input
        value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full mt-2 bg-transparent border-b border-white/[0.08] py-2 text-sm text-white placeholder:text-white/15 focus:outline-none focus:border-white/25 transition-colors"
      />
    </div>
  );
}

export default function AdminSettingsPage() {
  const { toast } = useToast();
  const [platform, setPlatform] = useState({ name: "Tradeo", tagline: "Premium Crypto Trading Bots", withdrawalLimit: "10000", maintenanceMode: false, registrationOpen: true });
  const [security, setSecurity] = useState({ requireKYC: true, twoFactorAdmin: true, sessionTimeout: "60", ipWhitelist: "" });
  const [notifs, setNotifs] = useState({ emailNotifs: true, botApprovalNotif: true, withdrawalNotif: true, deletionNotif: true });

  const save = (section: string) => toast({ title: "Settings Saved", description: `${section} settings have been updated.` });

  return (
    <div className="pb-16 max-w-3xl">
      {/* Header */}
      <div className="px-6 pt-8 pb-6">
        <RL>Admin Terminal</RL>
        <h1 className="text-2xl font-bold text-white mt-2 tracking-tight">Platform Settings</h1>
        <p className="text-[11px] text-white/25 mt-1">Configure platform-wide settings, security, and notifications.</p>
      </div>
      <Hr />

      {/* Platform Settings */}
      <SectionLabel>Platform Settings</SectionLabel>
      <div className="px-6 py-6 border-b border-white/[0.055] space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
          <FieldInput label="Platform Name" value={platform.name} onChange={v => setPlatform(p => ({ ...p, name: v }))} />
          <FieldInput label="Tagline" value={platform.tagline} onChange={v => setPlatform(p => ({ ...p, tagline: v }))} />
          <FieldInput label="Daily Withdrawal Limit ($)" value={platform.withdrawalLimit} onChange={v => setPlatform(p => ({ ...p, withdrawalLimit: v }))} />
        </div>
        <div className="space-y-3 pt-2">
          {[
            { label: "Maintenance Mode", key: "maintenanceMode" as const, desc: "Users will see a maintenance notice" },
            { label: "Open Registration", key: "registrationOpen" as const, desc: "Allow new users to sign up" },
          ].map(f => (
            <div key={f.label} className="flex items-center justify-between py-2 border-b border-white/[0.04]">
              <div>
                <p className="text-sm text-white/50">{f.label}</p>
                <p className="text-[10px] font-mono text-white/20 mt-0.5">{f.desc}</p>
              </div>
              <Toggle on={platform[f.key]} onToggle={() => setPlatform(p => ({ ...p, [f.key]: !p[f.key] }))} />
            </div>
          ))}
        </div>
        {platform.maintenanceMode && (
          <div className="flex items-center gap-2 border border-yellow-400/15 px-4 py-3">
            <AlertTriangle size={12} className="text-yellow-400/60" />
            <p className="text-[10px] font-mono text-yellow-400/60">Maintenance mode is ON — users see a maintenance notice.</p>
          </div>
        )}
        <button onClick={() => save("Platform")} className="flex items-center gap-2 px-4 py-2 border border-white/[0.08] text-xs font-mono text-white/30 hover:text-white/60 hover:border-white/20 transition-colors">
          <Save size={12} /> Save Platform Settings
        </button>
      </div>

      {/* Security Settings */}
      <SectionLabel>Security Settings</SectionLabel>
      <div className="px-6 py-6 border-b border-white/[0.055] space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
          <FieldInput label="Admin Session Timeout (minutes)" value={security.sessionTimeout} onChange={v => setSecurity(p => ({ ...p, sessionTimeout: v }))} />
          <FieldInput label="IP Whitelist (comma-separated)" value={security.ipWhitelist} onChange={v => setSecurity(p => ({ ...p, ipWhitelist: v }))} placeholder="Leave empty to allow all" />
        </div>
        <div className="space-y-3 pt-2">
          {[
            { label: "Require KYC for Withdrawals", key: "requireKYC" as const },
            { label: "Require 2FA for Admin Login", key: "twoFactorAdmin" as const },
          ].map(f => (
            <div key={f.label} className="flex items-center justify-between py-2 border-b border-white/[0.04]">
              <p className="text-sm text-white/50">{f.label}</p>
              <Toggle on={security[f.key]} onToggle={() => setSecurity(p => ({ ...p, [f.key]: !p[f.key] }))} />
            </div>
          ))}
        </div>
        <button onClick={() => save("Security")} className="flex items-center gap-2 px-4 py-2 border border-white/[0.08] text-xs font-mono text-white/30 hover:text-white/60 hover:border-white/20 transition-colors">
          <Save size={12} /> Save Security Settings
        </button>
      </div>

      {/* Notification Preferences */}
      <SectionLabel>Admin Notification Preferences</SectionLabel>
      <div className="px-6 py-6 border-b border-white/[0.055] space-y-5">
        <div className="space-y-3">
          {[
            { label: "Email notifications for new events", key: "emailNotifs" as const },
            { label: "Notify on bot access requests", key: "botApprovalNotif" as const },
            { label: "Notify on withdrawal requests", key: "withdrawalNotif" as const },
            { label: "Notify on account deletion requests", key: "deletionNotif" as const },
          ].map(f => (
            <div key={f.label} className="flex items-center justify-between py-2 border-b border-white/[0.04]">
              <p className="text-sm text-white/50">{f.label}</p>
              <Toggle on={notifs[f.key]} onToggle={() => setNotifs(p => ({ ...p, [f.key]: !p[f.key] }))} />
            </div>
          ))}
        </div>
        <button onClick={() => save("Notification")} className="flex items-center gap-2 px-4 py-2 border border-white/[0.08] text-xs font-mono text-white/30 hover:text-white/60 hover:border-white/20 transition-colors">
          <Save size={12} /> Save Notification Preferences
        </button>
      </div>

      {/* Danger Zone */}
      <SectionLabel>Danger Zone</SectionLabel>
      <div className="px-6 py-6 border-b border-white/[0.055]">
        <p className="text-[11px] text-white/25 mb-5">These actions are irreversible. Use with extreme caution.</p>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => toast({ title: "Cache Cleared", description: "Platform cache has been cleared." })}
            className="flex items-center gap-2 px-4 py-2 border border-white/[0.06] text-xs font-mono text-white/20 hover:text-white/50 hover:border-white/15 transition-colors"
          >
            <RefreshCw size={12} /> Clear Platform Cache
          </button>
          <button
            onClick={() => toast({ title: "Action Blocked", description: "This action requires additional confirmation in production.", variant: "destructive" })}
            className="flex items-center gap-2 px-4 py-2 border border-red-400/15 text-xs font-mono text-red-400/50 hover:text-red-400 hover:border-red-400/30 transition-colors"
          >
            <AlertTriangle size={12} /> Reset All Bot Assignments
          </button>
        </div>
      </div>
    </div>
  );
}
