import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, Button, Input, Label } from "@/components/ui/core";
import { useAuth } from "@/context/auth-context";
import { Shield, User, Key, AlertTriangle, Lock, Trash2, X, CheckCircle2, AlertCircle, ChevronRight, ChevronLeft, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useSubmitDeletionRequest, useUserDeletionRequests } from "@/hooks/use-dashboard-data";
import { cn } from "@/lib/utils";

const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
const itemVariants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } } };

function LockedField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-1.5">
        <Label>{label}</Label>
        <span className="flex items-center gap-1 text-xs text-muted-foreground bg-white/5 px-2 py-0.5 rounded-full">
          <Lock size={10} /> Locked
        </span>
      </div>
      <div className="flex items-center h-10 px-3 rounded-lg bg-white/[0.03] border border-white/[0.07] text-muted-foreground text-sm select-none cursor-not-allowed">
        {value}
      </div>
      <p className="text-xs text-muted-foreground mt-1.5">Contact support to update this field.</p>
    </div>
  );
}

function DeletionModal({ onClose, onSuccess, userEmail }: { onClose: () => void; onSuccess: () => void; userEmail: string }) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [reason, setReason] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const submitDeletion = useSubmitDeletionRequest();

  const WARNINGS = [
    { icon: "🔒", text: "Account deletion is permanent and cannot be undone." },
    { icon: "🤖", text: "All active trading bots will be cancelled immediately." },
    { icon: "📊", text: "Your entire withdrawal history and activity log will be erased." },
    { icon: "💰", text: "Any pending withdrawals must be settled before deletion is approved." },
    { icon: "📧", text: "Your email and personal data will be permanently removed from our systems." },
  ];

  const handlePasswordVerify = async () => {
    if (!password.trim()) { setPasswordError("Password is required."); return; }
    setIsVerifying(true);
    setPasswordError("");
    try {
      const res = await fetch("/api/auth/verify-password", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json();
        setPasswordError(data.error || "Incorrect password. Please try again.");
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
    if (!reason.trim() || reason.length < 10) return;
    if (confirmText !== "DELETE") return;
    submitDeletion.mutate(reason, {
      onSuccess: () => { onSuccess(); }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-lg z-10"
      >
        <Card className="p-6 sm:p-8 border-red-500/20">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-red-500/15 border border-red-500/25 rounded-xl flex items-center justify-center">
                <Trash2 size={16} className="text-red-400" />
              </div>
              <div>
                <h2 className="text-lg font-display font-bold text-white">Delete Account</h2>
                <p className="text-xs text-muted-foreground">Step {step} of 4</p>
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-white transition-colors">
              <X size={18} />
            </button>
          </div>

          {/* Step dots */}
          <div className="flex items-center gap-2 mb-8">
            {[1, 2, 3, 4].map(s => (
              <div key={s} className={cn(
                "h-1 rounded-full flex-1 transition-all duration-300",
                step >= s ? "bg-red-500/60" : "bg-white/10"
              )} />
            ))}
          </div>

          <AnimatePresence mode="wait">
            {/* Step 1: Warnings */}
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
                <div>
                  <h3 className="text-base font-bold text-white mb-1">Before you proceed</h3>
                  <p className="text-sm text-muted-foreground">Deleting your account is a permanent action. Please read the following carefully:</p>
                </div>

                <div className="space-y-2.5">
                  {WARNINGS.map((w, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 bg-red-500/5 border border-red-500/15 rounded-lg">
                      <span className="text-base shrink-0 mt-0.5">{w.icon}</span>
                      <p className="text-sm text-muted-foreground">{w.text}</p>
                    </div>
                  ))}
                </div>

                <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3 flex gap-3">
                  <AlertCircle size={16} className="text-yellow-400 shrink-0 mt-0.5" />
                  <p className="text-xs text-yellow-400">Your account will remain active until an admin approves your deletion request. This process typically takes 24–48 hours.</p>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
                  <Button className="flex-1 bg-red-600 hover:bg-red-700 border-red-600" onClick={() => setStep(2)}>
                    I understand, continue <ChevronRight size={16} className="ml-1" />
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Step 2: Password */}
            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
                <div>
                  <h3 className="text-base font-bold text-white mb-1">Verify your identity</h3>
                  <p className="text-sm text-muted-foreground">Enter your current password to confirm it's really you making this request.</p>
                </div>

                <div>
                  <Label htmlFor="del-password">Current Password</Label>
                  <div className="relative mt-1.5">
                    <input
                      id="del-password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={e => { setPassword(e.target.value); setPasswordError(""); }}
                      placeholder="••••••••"
                      className={cn(
                        "w-full px-3 py-2.5 pr-10 bg-white/[0.04] border rounded-lg text-sm text-white placeholder:text-muted-foreground focus:outline-none transition-colors",
                        passwordError ? "border-red-500/50 focus:border-red-500/70" : "border-white/10 focus:border-primary/50"
                      )}
                      onKeyDown={e => e.key === "Enter" && handlePasswordVerify()}
                    />
                    <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition-colors">
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {passwordError && <p className="text-xs text-red-400 mt-1.5 flex items-center gap-1"><AlertCircle size={11} /> {passwordError}</p>}
                </div>

                <div className="flex gap-3 pt-2">
                  <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>
                    <ChevronLeft size={16} className="mr-1" /> Back
                  </Button>
                  <Button className="flex-1 bg-red-600 hover:bg-red-700 border-red-600" onClick={handlePasswordVerify} disabled={isVerifying}>
                    {isVerifying ? <><div className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin mr-2" />Verifying...</> : <>Verify & Continue <ChevronRight size={16} className="ml-1" /></>}
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Step 3: Reason */}
            {step === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
                <div>
                  <h3 className="text-base font-bold text-white mb-1">Reason for leaving</h3>
                  <p className="text-sm text-muted-foreground">Help us understand why you're leaving. This is required and will be reviewed by our team.</p>
                </div>

                <div>
                  <Label htmlFor="del-reason">Reason for leaving <span className="text-red-400">*</span></Label>
                  <textarea
                    id="del-reason"
                    value={reason}
                    onChange={e => setReason(e.target.value)}
                    placeholder={`"I no longer use the platform"`}
                    rows={4}
                    className="w-full mt-1.5 px-3 py-2.5 bg-white/[0.04] border border-white/10 rounded-lg text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 resize-none transition-colors"
                  />
                  <p className="text-xs text-muted-foreground mt-1.5">
                    <span className={reason.length < 10 ? "text-muted-foreground" : "text-green-400"}>{reason.length}</span> / 10 characters minimum
                  </p>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button variant="outline" className="flex-1" onClick={() => setStep(2)}>
                    <ChevronLeft size={16} className="mr-1" /> Back
                  </Button>
                  <Button
                    className="flex-1 bg-red-600 hover:bg-red-700 border-red-600"
                    disabled={reason.trim().length < 10}
                    onClick={() => setStep(4)}
                  >
                    Continue <ChevronRight size={16} className="ml-1" />
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Step 4: Final confirmation */}
            {step === 4 && (
              <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
                <div>
                  <h3 className="text-base font-bold text-white mb-1">Final confirmation</h3>
                  <p className="text-sm text-muted-foreground">This is your last chance to change your mind. Type <span className="font-mono font-bold text-red-400 bg-red-500/10 px-1.5 py-0.5 rounded">DELETE</span> in the field below to confirm.</p>
                </div>

                <div className="bg-white/[0.02] border border-white/8 rounded-xl p-4 space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Account</span><span className="text-white font-medium">{userEmail}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Request type</span><span className="text-red-400 font-medium">Permanent Deletion</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Review time</span><span className="text-white font-medium">24–48 hours</span></div>
                  <div className="flex justify-between items-start gap-4 pt-1"><span className="text-muted-foreground shrink-0">Reason</span><span className="text-white italic text-right">"{reason}"</span></div>
                </div>

                <div>
                  <Label htmlFor="confirm-delete">Type DELETE to confirm <span className="text-red-400">*</span></Label>
                  <input
                    id="confirm-delete"
                    value={confirmText}
                    onChange={e => setConfirmText(e.target.value)}
                    placeholder="DELETE"
                    className={cn(
                      "w-full mt-1.5 px-3 py-2.5 bg-white/[0.04] border rounded-lg text-sm font-mono placeholder:text-muted-foreground focus:outline-none transition-colors",
                      confirmText === "DELETE" ? "border-red-500/50 text-red-400 focus:border-red-500" : "border-white/10 text-white focus:border-primary/50"
                    )}
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <Button variant="outline" className="flex-1" onClick={() => setStep(3)} disabled={submitDeletion.isPending}>
                    <ChevronLeft size={16} className="mr-1" /> Back
                  </Button>
                  <Button
                    className="flex-1 bg-red-600 hover:bg-red-700 border-red-600 disabled:opacity-40"
                    disabled={confirmText !== "DELETE" || submitDeletion.isPending}
                    onClick={handleSubmit}
                  >
                    {submitDeletion.isPending
                      ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" /> Submitting...</>
                      : <><Trash2 size={15} className="mr-1.5" /> Submit Deletion Request</>
                    }
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </motion.div>
    </div>
  );
}

export default function Settings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { data: userDeletionRequests } = useUserDeletionRequests();
  const pendingDeletion = (userDeletionRequests || []).find(r => r.status === "Pending");

  const [showDeletionModal, setShowDeletionModal] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const getInitials = (name: string) => name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("All fields are required.");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }
    setIsSavingPassword(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPasswordError(data.error || "Failed to update password.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast({ title: "Password Updated", description: "Your password has been changed successfully." });
    } catch {
      setPasswordError("Something went wrong. Please try again.");
    } finally {
      setIsSavingPassword(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!user?.email) return;
    await fetch("/api/auth/forgot-password", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: user.email }),
    });
    toast({ title: "Reset Link Sent", description: "A password reset link has been sent to your email (or logged to console)." });
  };

  const handleDeletionSuccess = () => {
    setShowDeletionModal(false);
    toast({ title: "Deletion Request Submitted", description: "Our team will review your request within 48 hours." });
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="max-w-4xl mx-auto space-y-8 pb-12">
      <div>
        <p className="text-[10px] font-mono tracking-[0.2em] text-primary/50 uppercase mb-2">Account Configuration</p>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground/60 mt-1">Manage your profile, security, and account preferences.</p>
      </div>

      {/* Profile */}
      <motion.div variants={itemVariants}>
        <Card className="overflow-hidden">
          <div className="border-b border-white/5 p-6 flex items-center gap-3 bg-white/[0.02]">
            <User className="text-primary w-5 h-5" />
            <h2 className="text-lg font-bold text-white">Profile</h2>
          </div>
          <div className="p-6">
            <div className="flex flex-col sm:flex-row gap-8 items-start">
              <div className="flex flex-col items-center gap-4 shrink-0">
                <div className="w-24 h-24 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-2xl border border-primary/30">
                  {getInitials(user?.name || "User")}
                </div>
                <Button variant="outline" size="sm" onClick={() => toast({ title: "Coming soon", description: "Photo uploads are disabled in this demo." })}>
                  Upload Photo
                </Button>
              </div>
              <div className="flex-1 w-full space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <LockedField label="Full Name" value={user?.name || "—"} />
                  <LockedField label="Email Address" value={user?.email || "—"} />
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <Shield size={14} className="text-primary shrink-0" />
                  <p className="text-xs text-muted-foreground">Your name and email are tied to your account identity and cannot be changed from here.</p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Security */}
      <motion.div variants={itemVariants}>
        <Card className="overflow-hidden">
          <div className="border-b border-white/5 p-6 flex items-center gap-3 bg-white/[0.02]">
            <Key className="text-primary w-5 h-5" />
            <h2 className="text-lg font-bold text-white">Security</h2>
          </div>
          <div className="p-6 space-y-8">
            <form className="space-y-5 max-w-xl" onSubmit={handlePasswordSave}>
              <div>
                <Label htmlFor="currentPassword">Current Password</Label>
                <Input
                  id="currentPassword"
                  type="password"
                  placeholder="••••••••"
                  value={currentPassword}
                  onChange={e => setCurrentPassword(e.target.value)}
                  className="mt-1.5"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    className="mt-1.5"
                  />
                </div>
              </div>
              {passwordError && (
                <div className="flex items-center gap-2 text-sm text-red-400">
                  <AlertCircle size={14} className="shrink-0" />
                  {passwordError}
                </div>
              )}
              <p className="text-sm text-muted-foreground">Use a strong password of at least 8 characters.</p>
              <div className="flex flex-wrap items-center gap-4">
                <Button type="submit" disabled={isSavingPassword}>
                  {isSavingPassword ? <><div className="w-3.5 h-3.5 border-2 border-black/40 border-t-black rounded-full animate-spin mr-2" />Saving...</> : "Update Password"}
                </Button>
                <button type="button" onClick={handlePasswordReset} className="text-sm text-primary hover:text-primary/80 transition-colors">
                  Send password reset email
                </button>
              </div>
            </form>
          </div>
        </Card>
      </motion.div>

      {/* Danger Zone */}
      <motion.div variants={itemVariants}>
        <Card className="overflow-hidden border-red-500/15">
          <div className="border-b border-white/5 p-6 flex items-center gap-3 bg-red-500/[0.04]">
            <AlertTriangle className="text-red-400 w-5 h-5" />
            <h2 className="text-lg font-bold text-white">Danger Zone</h2>
          </div>
          <div className="p-6">
            {pendingDeletion ? (
              <div className="flex items-start gap-4 p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
                <div className="w-10 h-10 bg-yellow-500/15 rounded-full flex items-center justify-center shrink-0">
                  <Trash2 size={18} className="text-yellow-400" />
                </div>
                <div>
                  <p className="font-semibold text-white mb-1">Deletion Request Pending Review</p>
                  <p className="text-sm text-muted-foreground">Our team is reviewing your request. You'll receive a notification within 48 hours. Your account remains fully active in the meantime.</p>
                  <p className="text-xs text-muted-foreground mt-1">Submitted: {pendingDeletion.requestDate}</p>
                  <div className="flex gap-2 mt-3 flex-wrap">
                    {["Under review by admin", "48h response time", "Account still active"].map(t => (
                      <span key={t} className="text-xs text-muted-foreground bg-white/5 border border-white/8 px-2.5 py-1 rounded-full flex items-center gap-1">
                        <CheckCircle2 size={9} className="text-yellow-400" /> {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <h3 className="font-semibold text-white mb-1">Request Account Deletion</h3>
                  <p className="text-sm text-muted-foreground max-w-lg">Permanently delete your account and all associated data. This action requires manual review and is irreversible once approved.</p>
                  <div className="flex gap-3 mt-3 flex-wrap">
                    {["Requires admin approval", "Irreversible", "24–48h review"].map(t => (
                      <span key={t} className="text-xs text-muted-foreground flex items-center gap-1">
                        <Shield size={10} className="text-red-400" /> {t}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  onClick={() => setShowDeletionModal(true)}
                  className="flex items-center gap-2 px-5 py-2.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 hover:border-red-500/35 text-red-400 rounded-lg text-sm font-medium transition-all whitespace-nowrap flex-shrink-0"
                >
                  <Trash2 size={14} /> Request Deletion
                </button>
              </div>
            )}
          </div>
        </Card>
      </motion.div>

      <AnimatePresence>
        {showDeletionModal && (
          <DeletionModal
            onClose={() => setShowDeletionModal(false)}
            onSuccess={handleDeletionSuccess}
            userEmail={user?.email || ""}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
