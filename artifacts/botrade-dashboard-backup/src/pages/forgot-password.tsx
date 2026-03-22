import { useState } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, Button, Input, Label } from "@/components/ui/core";
import { CheckCircle2, Shield, Mail } from "lucide-react";

const forgotSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

type ForgotForm = z.infer<typeof forgotSchema>;

export default function ForgotPassword() {
  const [isPending, setIsPending] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<ForgotForm>({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async (data: ForgotForm) => {
    setIsPending(true);
    try {
      await fetch("/api/auth/forgot-password", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.email }),
      });
      setIsSuccess(true);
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

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
          >
            <div className="flex items-center justify-center gap-2 mb-3">
              <div className="h-px flex-1 max-w-[60px]" style={{ background: "linear-gradient(90deg, transparent, rgba(255,122,0,0.3))" }} />
              <span className="text-[10px] font-mono tracking-[0.2em] text-primary/60 uppercase">Account Recovery</span>
              <div className="h-px flex-1 max-w-[60px]" style={{ background: "linear-gradient(270deg, transparent, rgba(255,122,0,0.3))" }} />
            </div>
            <h1 className="text-2xl font-display font-bold text-white tracking-tight mb-2">Recover Access</h1>
            <p className="text-sm text-muted-foreground/60 tracking-wide">Enter your registered client email</p>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
        >
          <Card className="p-8">
            <AnimatePresence mode="wait">
              {isSuccess ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center py-4 text-center gap-4"
                >
                  <motion.div
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="w-14 h-14 rounded-full bg-green-500/15 border border-green-500/25 flex items-center justify-center"
                    style={{ boxShadow: "0 0 24px rgba(16,185,129,0.15)" }}
                  >
                    <CheckCircle2 size={26} className="text-green-400" />
                  </motion.div>
                  <div>
                    <h3 className="text-base font-bold text-white mb-1">Recovery Link Sent</h3>
                    <p className="text-sm text-muted-foreground/70 leading-relaxed">
                      If an account exists for that email, a recovery link has been dispatched. Check your inbox.
                    </p>
                  </div>
                  <Link href="/login" className="text-primary/70 hover:text-primary text-sm font-medium transition-colors">
                    Return to sign in
                  </Link>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                  <div>
                    <Label htmlFor="email">Client Email</Label>
                    <div className="relative mt-1.5">
                      <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/40 pointer-events-none" />
                      <Input
                        id="email"
                        placeholder="you@example.com"
                        {...register("email")}
                        className={`pl-9 ${errors.email ? "border-destructive focus-visible:ring-destructive/40" : ""}`}
                      />
                    </div>
                    {errors.email && <p className="text-destructive/80 text-xs mt-1.5 tracking-wide">{errors.email.message}</p>}
                  </div>

                  <div className="pt-1">
                    <Button type="submit" className="w-full" disabled={isPending}>
                      {isPending ? (
                        <span className="flex items-center gap-2">
                          <span className="w-3.5 h-3.5 border-2 border-black/40 border-t-black rounded-full animate-spin" />
                          Sending recovery link…
                        </span>
                      ) : "Send Recovery Link"}
                    </Button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45, duration: 0.5 }}
          className="mt-8 space-y-3"
        >
          <p className="text-center text-xs text-muted-foreground/50 tracking-wide">
            <Link href="/login" className="text-primary/70 hover:text-primary font-medium transition-colors">
              ← Return to sign in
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
