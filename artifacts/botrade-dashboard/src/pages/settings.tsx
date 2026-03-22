import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/auth-context";
import { Shield, Trash2, X, AlertCircle, ChevronRight, ChevronLeft, Eye, EyeOff, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useSubmitDeletionRequest, useUserDeletionRequests } from "@/hooks/use-dashboard-data";
import { cn } from "@/lib/utils";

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

/* ── Deletion Modal ── */
function DeletionModal({ onClose, onSuccess, userEmail }: { onClose: () => void; onSuccess: () => void; userEmail: string }) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [reason, setReason] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const submitDeletion = useSubmitDeletionRequest();

  const handlePasswordVerify = async () => {
    if (!password.trim()) { setPasswordError("Password is required."); return; }
    setIsVerifying(true);
    setPasswordError("");
    try {
      const res = await fetch("/api/auth/verify-password", {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json();
        setPasswordError(data.error || "Incorrect password.");
        return;
      }
      setStep(3);
    } catch {
      setPasswordError("Verification failed. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleSubmit = () => {
    if (reason.trim().length < 10 || confirmText !== "DELETE") return;
    submitDeletion.mutate(reason, { onSuccess });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose} className="absolute inset-0 bg-black/80 backdrop-blur-[2px]" />
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.22 }}
        className="relative w-full max-w-lg z-10 bg-[#07080D] border border-red-500/20"
      >
        <div className="p-6 space-y-5">
          <div className="flex items-start justify-between">
            <div>
              <RL>Account Deletion · Step {step} of 4</RL>
              <p className="text-white font-bold mt-1">Delete Account</p>
            </div>
            <button onClick={onClose} className="text-white/30 hover:text-white transition-colors"><X size={16} /></button>
          </div>
          <div className="flex gap-1">
            {[1, 2, 3, 4].map(s => (
              <div key={s} className={cn("flex-1 h-[2px] transition-all", step >= s ? "bg-red-500/60" : "bg-white/10")} />
            ))}
          </div>
          <Hr />

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="s1" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} className="space-y-4">
                <p className="text-white font-bold">Before you proceed</p>
                <div className="border border-white/[0.05]">
                  {[
                    "Account deletion is permanent and cannot be undone.",
                    "All active trading bots will be cancelled immediately.",
                    "Entire withdrawal history and activity log will be erased.",
                    "Pending withdrawals must be settled before deletion is approved.",
                    "Email and personal data permanently removed from our systems.",
                  ].map((w, i, arr) => (
                    <div key={i}>
                      <div className="flex items-start gap-3 px-4 py-3">
                        <div className="w-1 h-1 rounded-full bg-red-400/50 mt-1.5 shrink-0" />
                        <p className="text-[11px] text-white/35 leading-relaxed">{w}</p>
                      </div>
                      {i < arr.length - 1 && <Hr />}
                    </div>
                  ))}
                </div>
                <div className="flex items-start gap-2.5 p-3 border border-yellow-500/15 bg-yellow-500/[0.03]">
                  <AlertCircle size={11} className="text-yellow-400/70 mt-0.5 shrink-0" />
                  <p className="text-[10px] text-yellow-400/60 font-mono leading-relaxed">
                    Account remains active until admin approves. Typically 24–48 hours.
                  </p>
                </div>
                <Hr />
                <div className="flex gap-2">
                  <button onClick={onClose} className="flex-1 py-2.5 text-xs font-mono text-white/40 border border-white/[0.07] hover:border-white/20 hover:text-white transition-all">Cancel</button>
                  <button onClick={() => setStep(2)} className="flex-1 py-2.5 text-xs font-mono text-white bg-red-600/70 hover:bg-red-600 transition-all font-bold flex items-center justify-center gap-1">
                    I understand <ChevronRight size={12} />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="s2" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} className="space-y-4">
                <p className="text-white font-bold">Verify your identity</p>
                <div className="space-y-2">
                  <RL>Current Password</RL>
                  <div className="relative mt-2">
                    <input
                      type={showPassword ? "text" : "password"} value={password}
                      onChange={e => { setPassword(e.target.value); setPasswordError(""); }}
                      placeholder="••••••••"
                      className={cn(
                        "w-full bg-white/[0.03] border pr-10 pl-4 py-2.5 text-white font-mono text-sm focus:outline-none transition-colors",
                        passwordError ? "border-red-500/50" : "border-white/[0.07] focus:border-primary/50"
                      )}
                      onKeyDown={e => e.key === "Enter" && handlePasswordVerify()}
                    />
                    <button type="button" onClick={() => setShowPassword(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/20 hover:text-white transition-colors">
                      {showPassword ? <EyeOff size={13} /> : <Eye size={13} />}
                    </button>
                  </div>
                  {passwordError && <p className="text-red-400 text-[10px] font-mono flex items-center gap-1"><AlertCircle size={9} /> {passwordError}</p>}
                </div>
                <Hr />
                <div className="flex gap-2">
                  <button onClick={() => setStep(1)} className="flex-1 py-2.5 text-xs font-mono text-white/40 border border-white/[0.07] hover:border-white/20 hover:text-white transition-all flex items-center justify-center gap-1">
                    <ChevronLeft size={12} /> Back
                  </button>
                  <button onClick={handlePasswordVerify} disabled={isVerifying}
                    className="flex-1 py-2.5 text-xs font-mono text-white bg-red-600/70 hover:bg-red-600 disabled:opacity-50 transition-all font-bold flex items-center justify-center gap-2">
                    {isVerifying ? <><Loader2 size={11} className="animate-spin" /> Verifying...</> : <>Verify <ChevronRight size={12} /></>}
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="s3" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} className="space-y-4">
                <p className="text-white font-bold">Reason for leaving</p>
                <div className="space-y-2">
                  <RL>Your Reason (required)</RL>
                  <textarea
                    value={reason} onChange={e => setReason(e.target.value)}
                    placeholder={`"I no longer use the platform"`} rows={4}
                    className="w-full mt-2 bg-white/[0.03] border border-white/[0.07] px-4 py-3 text-white font-mono text-sm focus:outline-none focus:border-primary/50 resize-none transition-colors"
                  />
                  <p className="text-[9px] font-mono">
                    <span className={reason.length < 10 ? "text-white/20" : "text-emerald-400"}>{reason.length}</span>
                    <span className="text-white/20"> / 10 min</span>
                  </p>
                </div>
                <Hr />
                <div className="flex gap-2">
                  <button onClick={() => setStep(2)} className="flex-1 py-2.5 text-xs font-mono text-white/40 border border-white/[0.07] hover:border-white/20 hover:text-white transition-all flex items-center justify-center gap-1">
                    <ChevronLeft size={12} /> Back
                  </button>
                  <button disabled={reason.trim().length < 10} onClick={() => setStep(4)}
                    className="flex-1 py-2.5 text-xs font-mono text-white bg-red-600/70 hover:bg-red-600 disabled:opacity-30 transition-all font-bold flex items-center justify-center gap-1">
                    Continue <ChevronRight size={12} />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div key="s4" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} className="space-y-4">
                <p className="text-white font-bold">Final confirmation</p>
                <p className="text-[11px] text-white/30">Type <span className="font-mono text-red-400">DELETE</span> to confirm permanently.</p>
                <div className="border border-white/[0.05]">
                  {[
                    { label: "Account", value: userEmail },
                    { label: "Request Type", value: "Permanent Deletion", red: true },
                    { label: "Review Time", value: "24–48 hours" },
                  ].map((r, i, arr) => (
                    <div key={r.label}>
                      <div className="flex items-center justify-between px-4 py-3">
                        <RL>{r.label}</RL>
                        <span className={cn("text-xs font-mono font-bold", r.red ? "text-red-400" : "text-white/50")}>{r.value}</span>
                      </div>
                      {i < arr.length - 1 && <Hr />}
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  <RL>Type DELETE to confirm</RL>
                  <input
                    value={confirmText} onChange={e => setConfirmText(e.target.value)} placeholder="DELETE"
                    className={cn(
                      "w-full mt-2 bg-white/[0.03] border px-4 py-2.5 font-mono text-sm focus:outline-none transition-colors",
                      confirmText === "DELETE" ? "border-red-500/50 text-red-400" : "border-white/[0.07] text-white focus:border-primary/50"
                    )}
                  />
                </div>
                <Hr />
                <div className="flex gap-2">
                  <button onClick={() => setStep(3)} disabled={submitDeletion.isPending}
                    className="flex-1 py-2.5 text-xs font-mono text-white/40 border border-white/[0.07] hover:border-white/20 hover:text-white transition-all disabled:opacity-30 flex items-center justify-center gap-1">
                    <ChevronLeft size={12} /> Back
                  </button>
                  <button disabled={confirmText !== "DELETE" || submitDeletion.isPending} onClick={handleSubmit}
                    className="flex-1 py-2.5 text-xs font-mono text-white bg-red-600/70 hover:bg-red-600 disabled:opacity-30 transition-all font-bold flex items-center justify-center gap-2">
                    {submitDeletion.isPending ? <><Loader2 size={11} className="animate-spin" /> Submitting...</> : <><Trash2 size={11} /> Submit Request</>}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

/* ── Page ── */
export default function Settings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { data: userDeletionRequests } = useUserDeletionRequests();
  const pendingDeletion = (userDeletionRequests || []).find((r: any) => r.status === "Pending");

  const [showDeletionModal, setShowDeletionModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const initials = (user?.name || "U").split(" ").map((n: string) => n[0]).join("").substring(0, 2).toUpperCase();

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    if (!currentPassword || !newPassword || !confirmPassword) { setPasswordError("All fields are required."); return; }
    if (newPassword.length < 8) { setPasswordError("New password must be at least 8 characters."); return; }
    if (newPassword !== confirmPassword) { setPasswordError("Passwords do not match."); return; }
    setIsSavingPassword(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) { setPasswordError(data.error || "Failed to update password."); return; }
      setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
      toast({ title: "Password Updated" });
    } catch {
      setPasswordError("Something went wrong.");
    } finally {
      setIsSavingPassword(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!user?.email) return;
    await fetch("/api/auth/forgot-password", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: user.email }) });
    toast({ title: "Reset Link Sent" });
  };

  return (
    <motion.div
      initial="hidden" animate="show"
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
      className="max-w-2xl pb-16"
    >
      {/* Header */}
      <motion.div variants={rise(0)} className="mb-10">
        <RL>Account Configuration</RL>
        <h1 className="text-4xl font-bold text-white tracking-tight mt-1.5">Settings</h1>
      </motion.div>

      {/* Profile */}
      <motion.div variants={rise(0.04)}>
        <Hr />
        <div className="py-5 flex items-center gap-4">
          <div className="w-14 h-14 border border-primary/30 bg-primary/10 flex items-center justify-center shrink-0">
            <span className="text-primary font-bold text-xl font-mono">{initials}</span>
          </div>
          <div>
            <p className="text-white font-bold">{user?.name || "—"}</p>
            <p className="text-[10px] font-mono text-white/30 mt-0.5">{user?.email || "—"}</p>
          </div>
        </div>
        <Hr />
        <div className="grid grid-cols-2 gap-px bg-white/[0.055]">
          {[
            { label: "Full Name", value: user?.name || "—" },
            { label: "Email Address", value: user?.email || "—" },
          ].map(f => (
            <div key={f.label} className="bg-[#07080D] p-4">
              <RL>{f.label}</RL>
              <p className="text-white/50 font-mono text-xs mt-1.5">{f.value}</p>
              <p className="text-[9px] font-mono text-white/15 mt-1">Contact support to change</p>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 py-3">
          <Shield size={10} className="text-primary/30" />
          <p className="text-[9px] font-mono text-white/15">Name and email are tied to your account identity</p>
        </div>
        <Hr />
      </motion.div>

      {/* Security */}
      <motion.div variants={rise(0.08)} className="mt-8">
        <div className="mb-5">
          <RL>Security</RL>
          <p className="text-white font-bold mt-1.5">Change Password</p>
        </div>
        <form onSubmit={handlePasswordSave}>
          {[
            { id: "cur", label: "Current Password", value: currentPassword, setter: setCurrentPassword, show: showCurrent, toggle: () => setShowCurrent(v => !v) },
            { id: "new", label: "New Password", value: newPassword, setter: setNewPassword, show: showNew, toggle: () => setShowNew(v => !v) },
            { id: "conf", label: "Confirm New Password", value: confirmPassword, setter: setConfirmPassword, show: showNew, toggle: () => setShowNew(v => !v) },
          ].map((f, i, arr) => (
            <div key={f.id}>
              <div className="py-4">
                <RL>{f.label}</RL>
                <div className="relative mt-3">
                  <input
                    type={f.show ? "text" : "password"} value={f.value}
                    onChange={e => f.setter(e.target.value)} placeholder="••••••••"
                    className="w-full bg-transparent border-b border-white/[0.055] pr-8 py-2 text-white font-mono text-sm focus:outline-none focus:border-primary/50 transition-colors"
                  />
                  <button type="button" onClick={f.toggle}
                    className="absolute right-0 top-1/2 -translate-y-1/2 text-white/20 hover:text-white transition-colors">
                    {f.show ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>
                </div>
              </div>
              <Hr />
            </div>
          ))}

          {passwordError && (
            <div className="flex items-center gap-2 py-3">
              <AlertCircle size={11} className="text-red-400 shrink-0" />
              <p className="text-red-400 text-[10px] font-mono">{passwordError}</p>
            </div>
          )}

          <div className="flex items-center gap-4 pt-5">
            <button type="submit" disabled={isSavingPassword}
              className="px-6 py-2.5 bg-primary hover:bg-primary/90 text-black font-mono font-bold text-xs transition-all disabled:opacity-50 flex items-center gap-2">
              {isSavingPassword ? <><Loader2 size={11} className="animate-spin" /> Saving...</> : "Update Password"}
            </button>
            <button type="button" onClick={handlePasswordReset}
              className="text-xs font-mono text-primary/50 hover:text-primary transition-colors">
              Send reset email
            </button>
          </div>
        </form>
      </motion.div>

      {/* Danger Zone */}
      <motion.div variants={rise(0.12)} className="mt-12">
        <Hr />
        <div className="py-4">
          <p className="text-[9px] font-mono tracking-[0.28em] text-red-400/30 uppercase select-none">Danger Zone</p>
          <p className="text-white font-bold mt-1.5">Delete Account</p>
        </div>
        <Hr />

        {pendingDeletion ? (
          <div className="py-6">
            <div className="flex items-start gap-3 p-4 border border-yellow-500/20 bg-yellow-500/[0.03]">
              <Trash2 size={13} className="text-yellow-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-white">Deletion Request Pending</p>
                <p className="text-[11px] text-white/30 mt-1 leading-relaxed">Our team is reviewing. Account remains active in the meantime.</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-5 flex items-start justify-between gap-6">
            <p className="text-[11px] text-white/25 leading-relaxed max-w-sm">
              Permanently delete your account and all associated data. Irreversible. Requires admin approval (24–48h).
            </p>
            <button onClick={() => setShowDeletionModal(true)}
              className="shrink-0 px-4 py-2.5 text-xs font-mono text-red-400/70 border border-red-500/15 hover:border-red-500/35 hover:text-red-400 hover:bg-red-500/[0.03] transition-all flex items-center gap-2">
              <Trash2 size={11} /> Delete Account
            </button>
          </div>
        )}
        <Hr />
      </motion.div>

      <AnimatePresence>
        {showDeletionModal && (
          <DeletionModal
            onClose={() => setShowDeletionModal(false)}
            onSuccess={() => { setShowDeletionModal(false); toast({ title: "Deletion Request Submitted" }); }}
            userEmail={user?.email || ""}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
