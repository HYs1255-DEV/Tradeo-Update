import { useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, Button, Input, Label } from "@/components/ui/core";
import { CheckCircle2, Lock, AlertCircle, Shield, Eye, EyeOff } from "lucide-react";

const resetSchema = z.object({
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain at least one uppercase letter")
    .regex(/[0-9]/, "Must contain at least one number"),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type ResetForm = z.infer<typeof resetSchema>;

export default function ResetPassword() {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const token = new URLSearchParams(search).get("token") || "";

  const [isPending, setIsPending] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<ResetForm>({
    resolver: zodResolver(resetSchema),
  });

  if (!token) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="p-8 max-w-sm w-full text-center">
          <AlertCircle className="w-10 h-10 text-destructive mx-auto mb-4" />
          <h2 className="text-lg font-bold text-white mb-2">Invalid Link</h2>
          <p className="text-sm text-muted-foreground mb-6">This password reset link is missing a token. Please request a new one.</p>
          <Link href="/forgot-password" className="text-primary hover:text-primary/80 text-sm font-medium transition-colors">
            Request new reset link
          </Link>
        </Card>
      </div>
    );
  }

  const onSubmit = async (data: ResetForm) => {
    setIsPending(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password: data.password }),
      });
      const result = await res.json();
      if (!res.ok) {
        setErrorMsg(result.error || "Password reset failed. Please try again.");
        return;
      }
      setIsSuccess(true);
      setTimeout(() => setLocation("/login"), 3000);
    } catch {
      setErrorMsg("Something went wrong. Please try again.");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      <div className="bg-orb bg-orb-1" />
      <div className="bg-orb bg-orb-2" />
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(255,122,0,0.05) 0%, transparent 60%)" }}
      />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
        className="w-full max-w-[400px] relative z-10"
      >
        <div className="text-center mb-10">
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
            className="w-14 h-14 mx-auto mb-7 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center"
            style={{ boxShadow: "0 0 30px rgba(255,122,0,0.12), 0 0 60px rgba(255,122,0,0.05)" }}
          >
            <img
              src={`${import.meta.env.BASE_URL}images/tradeo-logo.png`}
              alt="Tradeo"
              className="w-7 h-7"
              onError={(e) => {
                const el = e.target as HTMLImageElement;
                el.style.display = "none";
                el.parentElement!.innerHTML += '<span class="text-primary font-display font-bold text-lg">T</span>';
              }}
            />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.5 }}>
            <div className="flex items-center justify-center gap-2 mb-3">
              <div className="h-px flex-1 max-w-[60px]" style={{ background: "linear-gradient(90deg, transparent, rgba(255,122,0,0.3))" }} />
              <span className="text-[10px] font-mono tracking-[0.2em] text-primary/60 uppercase">Security</span>
              <div className="h-px flex-1 max-w-[60px]" style={{ background: "linear-gradient(270deg, transparent, rgba(255,122,0,0.3))" }} />
            </div>
            <h1 className="text-2xl font-display font-bold text-white tracking-tight mb-2">Set New Password</h1>
            <p className="text-sm text-muted-foreground/60 tracking-wide">Choose a strong password for your account</p>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.5 }}>
          <Card className="p-8">
            <AnimatePresence mode="wait">
              {isSuccess ? (
                <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center py-4 text-center gap-4">
                  <motion.div
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="w-14 h-14 rounded-full bg-green-500/15 border border-green-500/25 flex items-center justify-center"
                  >
                    <CheckCircle2 size={26} className="text-green-400" />
                  </motion.div>
                  <div>
                    <h3 className="text-base font-bold text-white mb-1">Password Updated</h3>
                    <p className="text-sm text-muted-foreground">Your password has been changed successfully. Redirecting you to login…</p>
                  </div>
                  <Link href="/login" className="text-primary hover:text-primary/80 text-sm font-medium transition-colors">
                    Back to Login
                  </Link>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                  <div>
                    <Label htmlFor="password">New Password</Label>
                    <div className="relative mt-1.5">
                      <Input
                        id="password"
                        type={showPw ? "text" : "password"}
                        placeholder="••••••••"
                        {...register("password")}
                        className={errors.password ? "border-destructive focus-visible:ring-destructive/40 pr-10" : "pr-10"}
                      />
                      <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition-colors">
                        {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                    {errors.password && <p className="text-destructive/80 text-xs mt-1.5">{errors.password.message}</p>}
                  </div>

                  <div>
                    <Label htmlFor="confirmPassword">Confirm New Password</Label>
                    <div className="relative mt-1.5">
                      <Input
                        id="confirmPassword"
                        type={showConfirm ? "text" : "password"}
                        placeholder="••••••••"
                        {...register("confirmPassword")}
                        className={errors.confirmPassword ? "border-destructive focus-visible:ring-destructive/40 pr-10" : "pr-10"}
                      />
                      <button type="button" onClick={() => setShowConfirm(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition-colors">
                        {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                    {errors.confirmPassword && <p className="text-destructive/80 text-xs mt-1.5">{errors.confirmPassword.message}</p>}
                  </div>

                  {errorMsg && (
                    <motion.div
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="p-3 bg-destructive/[0.08] border border-destructive/20 rounded-xl text-xs text-destructive/90 flex items-center gap-2"
                    >
                      <Lock size={12} className="shrink-0" />
                      {errorMsg}
                    </motion.div>
                  )}

                  <p className="text-xs text-muted-foreground/60">Min. 8 characters · 1 uppercase · 1 number</p>

                  <div className="pt-1">
                    <Button type="submit" className="w-full" disabled={isPending}>
                      {isPending ? (
                        <span className="flex items-center gap-2">
                          <span className="w-3.5 h-3.5 border-2 border-black/40 border-t-black rounded-full animate-spin" />
                          Updating password…
                        </span>
                      ) : "Set New Password"}
                    </Button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45, duration: 0.5 }} className="mt-8 text-center">
          <Link href="/login" className="text-xs text-primary/60 hover:text-primary transition-colors">
            ← Back to Login
          </Link>
          <div className="flex items-center justify-center gap-2 mt-4">
            <Shield size={10} className="text-muted-foreground/30" />
            <span className="text-[10px] text-muted-foreground/30 font-mono tracking-widest uppercase">Tradeo Private System — Restricted</span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
