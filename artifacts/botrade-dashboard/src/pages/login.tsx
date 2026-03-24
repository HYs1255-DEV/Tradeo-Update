import { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, Button, Input, Label } from "@/components/ui/core";
import { useAuth, AccountClosedError, EmailNotVerifiedError } from "@/context/auth-context";
import { Lock, Shield, Ban, Mail, RefreshCw } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function Login() {
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const [isPending, setIsPending] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [closedAccount, setClosedAccount] = useState<{ note: string } | null>(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [resendingVerification, setResendingVerification] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setIsPending(true);
    setErrorMsg("");
    setClosedAccount(null);
    setUnverifiedEmail(null);
    setResendSuccess(false);
    try {
      await login(data.email, data.password);
      setLocation("/dashboard");
    } catch (error) {
      if (error instanceof AccountClosedError) {
        setClosedAccount({ note: error.closedNote });
      } else if (error instanceof EmailNotVerifiedError) {
        setUnverifiedEmail(error.email);
      } else {
        setErrorMsg(error instanceof Error ? error.message : "Invalid credentials. Access denied.");
      }
    } finally {
      setIsPending(false);
    }
  };

  const handleResendVerification = async () => {
    if (!unverifiedEmail || resendingVerification) return;
    setResendingVerification(true);
    try {
      await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: unverifiedEmail }),
      });
      setResendSuccess(true);
    } catch {
    } finally {
      setResendingVerification(false);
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
            className="w-16 h-16 mx-auto mb-7 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center"
            style={{ boxShadow: "0 0 30px rgba(255,122,0,0.12), 0 0 60px rgba(255,122,0,0.05)" }}
          >
            <img
              src={`${import.meta.env.BASE_URL}images/tradeo-logo.png`}
              alt="Tradeo"
              className="w-10 h-10"
              onError={(e) => {
                const el = e.target as HTMLImageElement;
                el.style.display = "none";
                el.parentElement!.innerHTML += '<span class="text-primary font-display font-bold text-lg">T</span>';
              }}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
          >
            <div className="flex items-center justify-center gap-2 mb-3">
              <div className="h-px flex-1 max-w-[60px]" style={{ background: "linear-gradient(90deg, transparent, rgba(255,122,0,0.3))" }} />
              <span className="text-[10px] font-mono tracking-[0.2em] text-primary/60 uppercase">Private Terminal</span>
              <div className="h-px flex-1 max-w-[60px]" style={{ background: "linear-gradient(270deg, transparent, rgba(255,122,0,0.3))" }} />
            </div>
            <h1 className="text-2xl font-display font-bold text-white tracking-tight mb-2">Restricted Access</h1>
            <p className="text-sm text-muted-foreground/60 tracking-wide">Authorized personnel only</p>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
        >
          <Card className="p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <Label htmlFor="email">Client Email</Label>
                <Input
                  id="email"
                  placeholder="you@example.com"
                  {...register("email")}
                  className={errors.email ? "border-destructive focus-visible:ring-destructive/40" : ""}
                />
                {errors.email && <p className="text-destructive/80 text-xs mt-1.5 tracking-wide">{errors.email.message}</p>}
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label htmlFor="password" className="mb-0">Passphrase</Label>
                  <Link href="/forgot-password" className="text-xs text-primary/70 hover:text-primary transition-colors tracking-wide">
                    Forgot access?
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  {...register("password")}
                  className={errors.password ? "border-destructive focus-visible:ring-destructive/40" : ""}
                />
                {errors.password && <p className="text-destructive/80 text-xs mt-1.5 tracking-wide">{errors.password.message}</p>}
              </div>

              {closedAccount && (
                <motion.div
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="p-4 bg-red-500/[0.07] border border-red-500/25 rounded-xl space-y-2"
                  style={{ boxShadow: "0 0 20px rgba(239,68,68,0.08)" }}
                >
                  <div className="flex items-center gap-2 text-red-400 font-semibold text-sm">
                    <Ban size={14} className="shrink-0" />
                    This account has been closed by administration.
                  </div>
                  {closedAccount.note && (
                    <p className="text-xs text-muted-foreground pl-5 italic border-l border-red-500/20">
                      {closedAccount.note}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground pl-5">
                    You may{" "}
                    <Link href="/register" className="text-primary/80 hover:text-primary underline">
                      register a new account
                    </Link>{" "}
                    with the same email address.
                  </p>
                </motion.div>
              )}
              {unverifiedEmail && (
                <motion.div
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="p-4 bg-amber-500/[0.07] border border-amber-500/25 rounded-xl space-y-3"
                  style={{ boxShadow: "0 0 20px rgba(255,122,0,0.08)" }}
                >
                  <div className="flex items-center gap-2 text-amber-400 font-semibold text-sm">
                    <Mail size={14} className="shrink-0" />
                    Email verification required
                  </div>
                  <p className="text-xs text-muted-foreground/60 pl-5">
                    Please check your inbox at <span className="text-primary/80">{unverifiedEmail}</span> and click the verification link.
                  </p>
                  <div className="pl-5">
                    {resendSuccess ? (
                      <p className="text-xs text-emerald-400/80">Verification email sent! Check your inbox.</p>
                    ) : (
                      <button
                        type="button"
                        onClick={handleResendVerification}
                        disabled={resendingVerification}
                        className="text-xs text-primary/70 hover:text-primary transition-colors flex items-center gap-1.5"
                      >
                        <RefreshCw size={10} className={resendingVerification ? "animate-spin" : ""} />
                        {resendingVerification ? "Sending..." : "Resend verification email"}
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
              {errorMsg && (
                <motion.div
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="p-3 bg-destructive/[0.08] border border-destructive/20 rounded-xl text-xs text-destructive/90 flex items-center gap-2"
                  style={{ boxShadow: "0 0 16px rgba(239,68,68,0.08)" }}
                >
                  <Lock size={12} className="shrink-0" />
                  {errorMsg}
                </motion.div>
              )}

              <div className="pt-1">
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isPending}
                >
                  {isPending ? (
                    <span className="flex items-center gap-2">
                      <span className="w-3.5 h-3.5 border-2 border-black/40 border-t-black rounded-full animate-spin" />
                      Authenticating...
                    </span>
                  ) : "Access Terminal"}
                </Button>
              </div>
            </form>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45, duration: 0.5 }}
          className="mt-8 space-y-3"
        >
          <p className="text-center text-xs text-muted-foreground/50 tracking-wide">
            New client?{" "}
            <Link href="/register" className="text-primary/70 hover:text-primary font-medium transition-colors">
              Request access
            </Link>
          </p>
          <div className="flex items-center justify-center gap-2">
            <Shield size={10} className="text-muted-foreground/30" />
            <span className="text-[10px] text-muted-foreground/30 font-mono tracking-widest uppercase">Tradeo Private System — Restricted</span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
