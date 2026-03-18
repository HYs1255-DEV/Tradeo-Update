import { useState } from "react";
import { motion } from "framer-motion";
import { Card, Button, Input, Label, Badge } from "@/components/ui/core";
import { useAuth } from "@/context/auth-context";
import { Shield, User, Key, AlertTriangle, Lock, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useSubmitDeletionRequest } from "@/hooks/use-dashboard-data";

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

function LockedField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-1.5">
        <Label>{label}</Label>
        <span className="flex items-center gap-1 text-xs text-muted-foreground bg-white/5 px-2 py-0.5 rounded-full">
          <Lock size={10} />
          Locked
        </span>
      </div>
      <div className="flex items-center h-10 px-3 rounded-lg bg-white/[0.03] border border-white/[0.07] text-muted-foreground text-sm select-none cursor-not-allowed">
        {value}
      </div>
      <p className="text-xs text-muted-foreground mt-1.5">Contact support to update this field.</p>
    </div>
  );
}

export default function Settings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const submitDeletion = useSubmitDeletionRequest();
  const [deletionReason, setDeletionReason] = useState("");
  const [showDeletionForm, setShowDeletionForm] = useState(false);
  const [deletionSubmitted, setDeletionSubmitted] = useState(false);

  const getInitials = (name: string) => {
    return name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();
  };

  const handlePasswordSave = (e: React.FormEvent) => {
    e.preventDefault();
    toast({ title: "Password Updated", description: "Your password has been changed successfully." });
  };

  const handlePasswordReset = () => {
    toast({ title: "Reset Link Sent", description: "A password reset link has been emailed to you." });
  };

  const handleDeletionRequest = () => {
    if (!deletionReason.trim()) { toast({ title: "Reason required", description: "Please provide a reason for deleting your account.", variant: "destructive" }); return; }
    submitDeletion.mutate(deletionReason, {
      onSuccess: () => {
        setDeletionSubmitted(true);
        setShowDeletionForm(false);
        setDeletionReason("");
        toast({ title: "Deletion Request Submitted", description: "Our team will review your request and respond within 48 hours." });
      }
    });
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="max-w-4xl mx-auto space-y-8 pb-12"
    >
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your account and security preferences.</p>
      </div>

      {/* Profile Photo */}
      <motion.div variants={itemVariants}>
        <Card className="overflow-hidden">
          <div className="border-b border-white/5 p-6 flex items-center gap-3 bg-white/[0.02]">
            <User className="text-primary w-5 h-5" />
            <h2 className="text-lg font-bold text-white">Profile</h2>
          </div>
          <div className="p-6">
            <div className="flex flex-col sm:flex-row gap-8 items-start">
              {/* Avatar */}
              <div className="flex flex-col items-center gap-4 shrink-0">
                <div className="w-24 h-24 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-2xl border border-primary/30">
                  {getInitials(user?.name || "User")}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toast({ title: "Coming soon", description: "Photo uploads are disabled in this demo." })}
                >
                  Upload Photo
                </Button>
              </div>

              {/* Locked account info */}
              <div className="flex-1 w-full space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <LockedField label="Full Name" value={user?.name || "—"} />
                  <LockedField label="Email Address" value={user?.email || "—"} />
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <Shield size={14} className="text-primary shrink-0" />
                  <p className="text-xs text-muted-foreground">
                    Your name and email are tied to your account identity and cannot be changed from here.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Security / Password */}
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
                <Input id="currentPassword" type="password" placeholder="••••••••" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input id="newPassword" type="password" placeholder="••••••••" />
                </div>
                <div>
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <Input id="confirmPassword" type="password" placeholder="••••••••" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground">Use a strong password of at least 8 characters.</p>
              <div className="flex flex-wrap items-center gap-4">
                <Button type="submit">Update Password</Button>
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  className="text-sm text-primary hover:text-primary/80 transition-colors"
                >
                  Send password reset email
                </button>
              </div>
            </form>
          </div>
        </Card>
      </motion.div>

      {/* Danger Zone */}
      <motion.div variants={itemVariants}>
        <Card className="overflow-hidden border-destructive/20">
          <div className="border-b border-white/5 p-6 flex items-center gap-3 bg-destructive/5">
            <AlertTriangle className="text-destructive w-5 h-5" />
            <h2 className="text-lg font-bold text-white">Danger Zone</h2>
          </div>
          <div className="p-6 space-y-4">
            {deletionSubmitted ? (
              <div className="flex items-start gap-3 p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                <Trash2 size={18} className="text-yellow-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-white">Deletion Request Pending</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Our team is reviewing your request. You'll be notified within 48 hours. Your account remains active until then.</p>
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div>
                    <h3 className="font-medium text-white mb-1">Request Account Deletion</h3>
                    <p className="text-sm text-muted-foreground">Submit a request to permanently delete your account and all associated data.</p>
                    <p className="text-xs text-muted-foreground mt-1">This requires manual review and cannot be undone once approved by our team.</p>
                  </div>
                  {!showDeletionForm && (
                    <button onClick={() => setShowDeletionForm(true)} className="flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-sm font-medium transition-all whitespace-nowrap flex-shrink-0">
                      <Trash2 size={14} />Request Deletion
                    </button>
                  )}
                </div>
                {showDeletionForm && (
                  <div className="mt-2 p-4 rounded-lg bg-red-500/5 border border-red-500/20 space-y-3">
                    <p className="text-xs text-red-400 font-medium">Please confirm your reason for account deletion:</p>
                    <textarea
                      value={deletionReason}
                      onChange={e => setDeletionReason(e.target.value)}
                      placeholder="Tell us why you want to delete your account..."
                      rows={3}
                      className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 resize-none"
                    />
                    <div className="flex gap-2">
                      <button onClick={handleDeletionRequest} disabled={submitDeletion.isPending} className="flex items-center gap-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm font-medium transition-all disabled:opacity-50">
                        {submitDeletion.isPending ? <div className="w-3 h-3 border-2 border-red-400 border-t-transparent rounded-full animate-spin" /> : <Trash2 size={13} />}
                        Submit Deletion Request
                      </button>
                      <button onClick={() => setShowDeletionForm(false)} className="px-4 py-2 bg-white/5 hover:bg-white/10 text-muted-foreground rounded-lg text-sm transition-all">Cancel</button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
}
