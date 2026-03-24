import { useState, useEffect } from "react";
import { Link, useSearch, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/core";
import { CheckCircle, XCircle, Loader2, Shield } from "lucide-react";
import { useAuth } from "@/context/auth-context";

type Status = "verifying" | "success" | "error";

export default function VerifyEmail() {
  const search = useSearch();
  const [, setLocation] = useLocation();
  const { refreshUser } = useAuth();
  const [status, setStatus] = useState<Status>("verifying");
  const [errorMsg, setErrorMsg] = useState("");

  const token = new URLSearchParams(search).get("token");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setErrorMsg("No verification token found in the link.");
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const res = await fetch("/api/auth/verify-email", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        const data = await res.json();
        if (cancelled) return;
        if (res.ok && data.success) {
          setStatus("success");
          await refreshUser();
          setTimeout(() => {
            setLocation("/dashboard");
          }, 2500);
        } else {
          setStatus("error");
          setErrorMsg(data.error || "Verification failed.");
        }
      } catch {
        if (!cancelled) {
          setStatus("error");
          setErrorMsg("Unable to reach the server. Please try again.");
        }
      }
    })();

    return () => { cancelled = true; };
  }, [token]);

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
        <Card className="p-8 text-center">
          {status === "verifying" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center"
                style={{ boxShadow: "0 0 30px rgba(255,122,0,0.12)" }}
              >
                <Loader2 size={28} className="text-primary animate-spin" />
              </div>
              <h2 className="text-xl font-display font-bold text-white">Verifying Your Email</h2>
              <p className="text-sm text-muted-foreground/60">Please wait while we confirm your address...</p>
            </motion.div>
          )}

          {status === "success" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="space-y-4"
            >
              <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center"
                style={{ boxShadow: "0 0 30px rgba(16,185,129,0.12)" }}
              >
                <CheckCircle size={28} className="text-emerald-400" />
              </div>
              <h2 className="text-xl font-display font-bold text-white">Email Verified</h2>
              <p className="text-sm text-muted-foreground/60">Your account is now active. Redirecting to your dashboard...</p>
              <div className="pt-2">
                <div className="w-24 h-1 mx-auto rounded-full bg-emerald-500/20 overflow-hidden">
                  <motion.div
                    className="h-full bg-emerald-500/60 rounded-full"
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 2.5 }}
                  />
                </div>
              </div>
            </motion.div>
          )}

          {status === "error" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="space-y-4"
            >
              <div className="w-16 h-16 mx-auto rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center"
                style={{ boxShadow: "0 0 30px rgba(239,68,68,0.12)" }}
              >
                <XCircle size={28} className="text-red-400" />
              </div>
              <h2 className="text-xl font-display font-bold text-white">Verification Failed</h2>
              <p className="text-sm text-muted-foreground/60">{errorMsg}</p>
              <div className="pt-4 space-y-2">
                <Link href="/login" className="block text-sm text-primary/70 hover:text-primary font-medium transition-colors">
                  Sign in to resend verification
                </Link>
                <Link href="/register" className="block text-xs text-muted-foreground/40 hover:text-muted-foreground/60 transition-colors">
                  Create a new account
                </Link>
              </div>
            </motion.div>
          )}
        </Card>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45, duration: 0.5 }}
          className="mt-8"
        >
          <div className="flex items-center justify-center gap-2">
            <Shield size={10} className="text-muted-foreground/30" />
            <span className="text-[10px] text-muted-foreground/30 font-mono tracking-widest uppercase">Tradeo Private System</span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
