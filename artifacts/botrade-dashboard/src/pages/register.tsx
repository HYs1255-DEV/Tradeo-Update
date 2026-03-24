import { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, Button, Input, Label } from "@/components/ui/core";
import { useAuth, NeedsVerificationError } from "@/context/auth-context";
import { Lock, Shield, Eye, EyeOff, Mail, CheckCircle } from "lucide-react";

const registerSchema = z.object({
  name: z.string().min(2, "Full name is required"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string()
    .min(8, "Passphrase must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain at least one uppercase letter")
    .regex(/[0-9]/, "Must contain at least one number"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passphrases don't match",
  path: ["confirmPassword"],
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function Register() {
  const { register: registerUser } = useAuth();
  const [, setLocation] = useLocation();
  const [isPending, setIsPending] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [verificationSent, setVerificationSent] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setIsPending(true);
    setErrorMsg("");
    try {
      await registerUser(data.name, data.email, data.password);
      setLocation("/dashboard");
    } catch (error) {
      if (error instanceof NeedsVerificationError) {
        setVerificationSent(error.email);
        return;
      }
      setErrorMsg(error instanceof Error ? error.message : "Registration failed. Please try again.");
    } finally {
      setIsPending(false);
    }
  };

  if (verificationSent) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
        <div className="bg-orb bg-orb-1" />
        <div className="bg-orb bg-orb-2" />
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
          className="w-full max-w-[420px] relative z-10"
        >
          <Card className="p-8 text-center">
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center"
              style={{ boxShadow: "0 0 30px rgba(255,122,0,0.12)" }}
            >
              <Mail size={28} className="text-primary" />
            </motion.div>
            <h2 className="text-xl font-display font-bold text-white mb-3">Verify Your Email</h2>
            <p className="text-sm text-muted-foreground/60 leading-relaxed mb-2">
              We sent a verification link to
            </p>
            <p className="text-sm text-primary font-medium mb-6">{verificationSent}</p>
            <p className="text-xs text-muted-foreground/40 leading-relaxed mb-6">
              Click the link in the email to activate your account. The link expires in 24 hours.
            </p>
            <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground/30">
              <CheckCircle size={12} />
              <span>Check your inbox and spam folder</span>
            </div>
            <div className="mt-6 pt-6 border-t border-white/5">
              <Link href="/login" className="text-xs text-primary/70 hover:text-primary font-medium transition-colors">
                Go to Sign In
              </Link>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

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
        className="w-full max-w-[420px] relative z-10"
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
              <span className="text-[10px] font-mono tracking-[0.2em] text-primary/60 uppercase">New Client</span>
              <div className="h-px flex-1 max-w-[60px]" style={{ background: "linear-gradient(270deg, transparent, rgba(255,122,0,0.3))" }} />
            </div>
            <h1 className="text-2xl font-display font-bold text-white tracking-tight mb-2">Open Your Account</h1>
            <p className="text-sm text-muted-foreground/60 tracking-wide">Join the Tradeo private network</p>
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
                <Label htmlFor="name">Full Legal Name</Label>
                <Input
                  id="name"
                  placeholder="Alex Morgan"
                  {...register("name")}
                  className={errors.name ? "border-destructive focus-visible:ring-destructive/40" : ""}
                />
                {errors.name && <p className="text-destructive/80 text-xs mt-1.5 tracking-wide">{errors.name.message}</p>}
              </div>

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
                <Label htmlFor="password">Passphrase</Label>
                <div className="relative mt-1.5">
                  <Input
                    id="password"
                    type={showPw ? "text" : "password"}
                    placeholder="••••••••"
                    {...register("password")}
                    className={errors.password ? "border-destructive focus-visible:ring-destructive/40 pr-10" : "pr-10"}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition-colors"
                  >
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {errors.password && <p className="text-destructive/80 text-xs mt-1.5 tracking-wide">{errors.password.message}</p>}
              </div>

              <div>
                <Label htmlFor="confirmPassword">Confirm Passphrase</Label>
                <div className="relative mt-1.5">
                  <Input
                    id="confirmPassword"
                    type={showConfirm ? "text" : "password"}
                    placeholder="••••••••"
                    {...register("confirmPassword")}
                    className={errors.confirmPassword ? "border-destructive focus-visible:ring-destructive/40 pr-10" : "pr-10"}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition-colors"
                  >
                    {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="text-destructive/80 text-xs mt-1.5 tracking-wide">{errors.confirmPassword.message}</p>}
              </div>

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

              <p className="text-xs text-muted-foreground/50">Min. 8 characters · 1 uppercase · 1 number</p>

              <div className="pt-1">
                <Button type="submit" className="w-full" disabled={isPending}>
                  {isPending ? (
                    <span className="flex items-center gap-2">
                      <span className="w-3.5 h-3.5 border-2 border-black/40 border-t-black rounded-full animate-spin" />
                      Creating account…
                    </span>
                  ) : "Create Client Account"}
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
            Already a client?{" "}
            <Link href="/login" className="text-primary/70 hover:text-primary font-medium transition-colors">
              Sign in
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
