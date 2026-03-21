import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAvailableBots, useBotPortfolio, useBotAccessRequests, usePaymentRequests, useSubmitBotRequest, useSubmitInstanceRequest, useDashboardStats } from "@/hooks/use-dashboard-data";
import { Card, Button, Badge } from "@/components/ui/core";
import { formatCurrency, cn } from "@/lib/utils";
import {
  Store, Star, Lock, TrendingUp, Zap, Shield, Clock, CheckCircle2, Bot,
  X, ChevronRight, ChevronLeft, Copy, Check, CreditCard, Info, AlertTriangle,
  DollarSign, Layers, Loader2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { AvailableBot, PaymentRequest } from "@/lib/fake-data";

const cv = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } };
const iv = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } } };

const RISK_COLOR: Record<string, string> = { Low: "text-green-400", Medium: "text-yellow-400", High: "text-red-400" };
const RISK_BG: Record<string, string> = { Low: "bg-green-500/10 border-green-500/20", Medium: "bg-yellow-500/10 border-yellow-500/20", High: "bg-red-500/10 border-red-500/20" };
const BOT_META: Record<string, { popular?: boolean; recommended?: boolean; vipOnly?: boolean }> = {
  "Alpha Scalper": { popular: true },
  "Momentum Pro": { recommended: true },
  "Grid Master": {},
  "Night Owl": { vipOnly: true },
  "Quantum Pulse": { vipOnly: true },
  "Apex Trend": {},
  "VoltaEdge": { popular: true },
  "TitanFlow": { recommended: true },
  "NovaGrid X": {},
};

// ─── Payment Instructions Modal ──────────────────────────────────────────────

function PaymentModal({ payment, onClose }: { payment: PaymentRequest; onClose: () => void }) {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ type: "spring", stiffness: 360, damping: 28 }}
        className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto z-10"
      >
        <Card className="p-6 flex flex-col gap-5">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                <CreditCard size={18} className="text-primary" />
              </div>
              <div>
                <h2 className="font-bold text-white">Payment Instructions</h2>
                <p className="text-xs text-muted-foreground">{payment.botName} · ${payment.monthlyPrice}/mo</p>
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-full text-muted-foreground hover:text-white hover:bg-white/5 transition-colors">
              <X size={18} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-3">
              <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wider mb-0.5">Request ID</p>
              <p className="font-bold text-white font-mono text-xs">{payment.id}</p>
            </div>
            <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-3">
              <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wider mb-0.5">Valid Until</p>
              <p className="font-bold text-white text-xs">{payment.expiryDate}</p>
            </div>
          </div>

          <div className="bg-yellow-500/[0.06] border border-yellow-500/20 rounded-xl p-3 flex gap-2">
            <AlertTriangle size={13} className="text-yellow-400 shrink-0 mt-0.5" />
            <p className="text-xs text-yellow-400/90 leading-relaxed">{payment.adminNote}</p>
          </div>

          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Payment Methods</p>
            <div className="flex flex-col gap-2">
              {payment.paymentOptions.map((opt) => (
                <div key={opt.method} className="bg-white/[0.02] border border-white/[0.06] rounded-xl p-3.5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-white">{opt.method}</span>
                    <span className="text-[10px] text-muted-foreground bg-white/[0.04] border border-white/[0.06] px-2 py-0.5 rounded-full">{opt.network}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground font-mono flex-1 truncate">{opt.address}</span>
                    <button
                      onClick={() => copy(opt.address, opt.method)}
                      className={cn(
                        "shrink-0 p-1.5 rounded-lg border text-xs transition-all",
                        copied === opt.method
                          ? "bg-green-500/15 border-green-500/30 text-green-400"
                          : "bg-white/[0.04] border-white/[0.08] text-muted-foreground hover:text-white hover:bg-white/[0.08]"
                      )}
                    >
                      {copied === opt.method ? <Check size={11} /> : <Copy size={11} />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-primary/[0.05] border border-primary/20 rounded-xl p-3 flex gap-2">
            <Info size={13} className="text-primary shrink-0 mt-0.5" />
            <p className="text-xs text-primary/90 leading-relaxed">
              After payment, notify our team via the Contact page or wait for our admin to confirm receipt. Your bot will be activated within 24h of payment confirmation.
            </p>
          </div>

          <Button className="w-full" onClick={onClose}>Close</Button>
        </Card>
      </motion.div>
    </div>
  );
}

// ─── Request Access Modal ─────────────────────────────────────────────────────

function RequestAccessModal({ bot, onClose }: { bot: AvailableBot; onClose: () => void }) {
  const submitRequest = useSubmitBotRequest();
  const { toast } = useToast();
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const handleConfirm = () => {
    submitRequest.mutate({ botName: bot.name }, {
      onSuccess: () => {
        setStep(3);
        toast({ title: "Request Submitted", description: `Your access request for ${bot.name} is pending review.` });
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => !submitRequest.isPending && step !== 3 && onClose()} className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ type: "spring", stiffness: 360, damping: 28 }}
        className="relative w-full max-w-md z-10"
      >
        <Card className="p-6 flex flex-col gap-5">
          {step !== 3 && (
            <div className="flex items-center gap-2">
              {[{ n: 1, label: "Details" }, { n: 2, label: "Confirm" }].map((s, i) => (
                <div key={s.n} className="flex items-center gap-2 flex-1 min-w-0">
                  <div className={cn("w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 border transition-all",
                    step === s.n ? "bg-primary border-primary text-black" : step > s.n ? "bg-primary/20 border-primary/40 text-primary" : "bg-white/[0.04] border-white/10 text-muted-foreground"
                  )}>
                    {step > s.n ? <CheckCircle2 size={12} /> : s.n}
                  </div>
                  <span className={cn("text-xs font-medium truncate", step === s.n ? "text-white" : "text-muted-foreground")}>{s.label}</span>
                  {i < 1 && <div className={cn("h-px flex-1 mx-1", step > s.n ? "bg-primary/30" : "bg-white/[0.06]")} />}
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">
              {step === 3 ? "Request Submitted" : step === 2 ? "Confirm Request" : "Request Bot Access"}
            </h2>
            <button onClick={onClose} className="p-1.5 rounded-full text-muted-foreground hover:text-white hover:bg-white/5 transition-colors">
              <X size={16} />
            </button>
          </div>

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="s1" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} className="space-y-4">
                <div className="bg-white/[0.02] border border-white/[0.06] rounded-xl p-4 space-y-3 text-sm">
                  {[
                    { label: "Bot", value: bot.name },
                    { label: "Pair", value: bot.pair },
                    { label: "Strategy", value: bot.strategy },
                    { label: "Risk Level", value: <span className={cn("font-semibold", RISK_COLOR[bot.riskLevel])}>{bot.riskLevel}</span> },
                    { label: "Avg. Monthly Return", value: <span className="text-green-400 font-semibold">{bot.avgMonthlyReturn}</span> },
                    { label: "Monthly Subscription", value: <span className="text-primary font-bold">${bot.monthlyPrice}/mo</span> },
                  ].map((r, i) => (
                    <div key={i} className="flex justify-between items-center py-1.5 border-b border-white/[0.04] last:border-0">
                      <span className="text-muted-foreground">{r.label}</span>
                      <span className="text-white font-medium">{r.value}</span>
                    </div>
                  ))}
                </div>
                <div className="bg-primary/[0.05] border border-primary/20 rounded-xl p-3 flex gap-2">
                  <Info size={13} className="text-primary shrink-0 mt-0.5" />
                  <p className="text-xs text-primary/90 leading-relaxed">After submission, our team will review your request manually. If approved, you will receive payment instructions and your bot will be activated upon payment confirmation.</p>
                </div>
                <Button className="w-full" onClick={() => setStep(2)}>
                  Continue <ChevronRight size={15} className="ml-1" />
                </Button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="s2" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} className="space-y-4">
                <div className="bg-white/[0.02] border border-white/[0.06] rounded-xl p-4 text-sm flex items-center justify-between">
                  <span className="text-muted-foreground">Requesting access to</span>
                  <span className="text-white font-bold">{bot.name}</span>
                </div>
                <div className="bg-white/[0.02] border border-white/[0.06] rounded-xl p-4 text-sm flex items-center justify-between">
                  <span className="text-muted-foreground">Monthly subscription</span>
                  <span className="text-primary font-bold">${bot.monthlyPrice}/mo</span>
                </div>
                <p className="text-xs text-muted-foreground text-center">No payment is required now. Payment instructions will be sent after admin approval.</p>
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1" onClick={() => setStep(1)} disabled={submitRequest.isPending}>
                    <ChevronLeft size={14} className="mr-1" /> Back
                  </Button>
                  <Button className="flex-1" onClick={handleConfirm} disabled={submitRequest.isPending}>
                    {submitRequest.isPending ? <><Loader2 size={14} className="mr-1.5 animate-spin" /> Submitting...</> : "Submit Request"}
                  </Button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="s3" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center py-4 text-center gap-4">
                <motion.div initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 300, damping: 22, delay: 0.1 }}
                  className="w-16 h-16 rounded-full bg-primary/15 border border-primary/25 flex items-center justify-center">
                  <CheckCircle2 size={28} className="text-primary" />
                </motion.div>
                <div>
                  <h3 className="text-base font-bold text-white">Request Submitted</h3>
                  <p className="text-sm text-muted-foreground mt-1">Your access request for <span className="text-white font-semibold">{bot.name}</span> is now pending review.</p>
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  {["Manual review", "Within 24h", "Notification sent"].map(t => (
                    <span key={t} className="text-xs text-muted-foreground bg-white/[0.04] border border-white/[0.06] px-2.5 py-1 rounded-full flex items-center gap-1">
                      <Shield size={9} className="text-primary" /> {t}
                    </span>
                  ))}
                </div>
                <Button className="w-full mt-2" onClick={onClose}>Done</Button>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </motion.div>
    </div>
  );
}

// ─── New Instance Request Modal ───────────────────────────────────────────────

function NewInstanceModal({ bot, existingCount, onClose }: { bot: AvailableBot; existingCount: number; onClose: () => void }) {
  const submitInstance = useSubmitInstanceRequest();
  const { data: stats } = useDashboardStats();
  const { toast } = useToast();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [amount, setAmount] = useState("");
  const [password, setPassword] = useState("");
  const [pwError, setPwError] = useState("");
  const [phase, setPhase] = useState<"form" | "processing" | "done">("form");

  const availableBalance = stats?.balance ?? 0;
  const parsed = parseFloat(amount);
  const minDeposit = bot.minDeposit;
  const amountValid = !isNaN(parsed) && parsed >= minDeposit && parsed <= availableBalance;

  const handleConfirm = async () => {
    if (password.length < 4) { setPwError("Please enter your current password."); return; }
    setPwError("");
    setPhase("processing");
    await submitInstance.mutateAsync({ botName: bot.name, capitalAmount: parsed });
    setPhase("done");
    toast({ title: "Request Submitted", description: `New instance request for ${bot.name} is pending admin review.` });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => phase === "form" && onClose()} className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ type: "spring", stiffness: 360, damping: 28 }}
        className="relative w-full max-w-md z-10"
      >
        <Card className="p-6">
          {/* Processing overlay */}
          <AnimatePresence>
            {phase === "processing" && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="absolute inset-0 rounded-2xl flex flex-col items-center justify-center gap-5 bg-[hsl(var(--card))] z-10">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
                  className="w-14 h-14 rounded-full border-4 border-white/[0.08] border-t-primary"
                />
                <div className="text-center">
                  <p className="text-white font-semibold text-base">Processing request</p>
                  <p className="text-sm text-muted-foreground mt-1">Securing your allocation request…</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {phase === "done" && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center py-6 text-center gap-4">
              <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.1 }}
                className="w-16 h-16 rounded-full bg-primary/15 border border-primary/25 flex items-center justify-center">
                <CheckCircle2 size={28} className="text-primary" />
              </motion.div>
              <div>
                <h3 className="text-base font-bold text-white">Request Submitted</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Your new instance request for <span className="text-white font-semibold">{bot.name}</span> ({formatCurrency(parsed)}) is pending admin review.
                </p>
              </div>
              <div className="w-full bg-white/[0.02] border border-white/[0.06] rounded-xl p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <span className="text-yellow-400 font-medium flex items-center gap-1"><Clock size={11} /> Pending Review</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Capital requested</span>
                  <span className="text-white font-medium">{formatCurrency(parsed)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">You will be notified</span>
                  <span className="text-white font-medium">Within 24h</span>
                </div>
              </div>
              <Button className="w-full mt-2" onClick={onClose}>Done</Button>
            </motion.div>
          )}

          {phase === "form" && (
            <>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-base font-bold text-white">Request New Instance</h2>
                  <p className="text-xs text-muted-foreground">{bot.name} · {bot.pair} · {existingCount} existing instance{existingCount !== 1 ? "s" : ""}</p>
                </div>
                <button onClick={onClose} className="p-1.5 rounded-full text-muted-foreground hover:text-white hover:bg-white/5 transition-colors"><X size={16} /></button>
              </div>

              {/* Step indicators */}
              <div className="flex items-center gap-2 mb-5">
                {[{ n: 1, label: "Allocation" }, { n: 2, label: "Review" }, { n: 3, label: "Security" }].map((s, i) => (
                  <div key={s.n} className="flex items-center gap-2 flex-1 min-w-0">
                    <div className={cn("w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 border transition-all",
                      step === s.n ? "bg-primary border-primary text-black" : step > s.n ? "bg-primary/20 border-primary/40 text-primary" : "bg-white/[0.04] border-white/10 text-muted-foreground"
                    )}>
                      {step > s.n ? <CheckCircle2 size={12} /> : s.n}
                    </div>
                    <span className={cn("text-xs font-medium truncate", step === s.n ? "text-white" : "text-muted-foreground")}>{s.label}</span>
                    {i < 2 && <div className={cn("h-px flex-1 mx-1", step > s.n ? "bg-primary/30" : "bg-white/[0.06]")} />}
                  </div>
                ))}
              </div>

              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.div key="s1" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.16 }} className="space-y-4">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-white/[0.02] border border-white/[0.06] rounded-xl p-3">
                        <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wider mb-0.5">Available Balance</p>
                        <p className="font-bold text-white">{formatCurrency(availableBalance)}</p>
                      </div>
                      <div className="bg-white/[0.02] border border-white/[0.06] rounded-xl p-3">
                        <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wider mb-0.5">Existing Instances</p>
                        <p className="font-bold text-white flex items-center gap-1"><Layers size={12} className="text-blue-400" />{existingCount}</p>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-muted-foreground">Capital to allocate</label>
                      <div className="relative">
                        <DollarSign size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <input type="number" value={amount} onChange={e => setAmount(e.target.value)} min={minDeposit} max={availableBalance}
                          className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl pl-8 pr-4 py-3 text-white text-sm focus:outline-none focus:border-primary/40 transition-all placeholder:text-muted-foreground"
                          placeholder={`Min. ${formatCurrency(minDeposit)}`} />
                      </div>
                      {amount && !amountValid && (
                        <p className="text-xs text-red-400 flex items-center gap-1">
                          <AlertTriangle size={10} />
                          {parsed < minDeposit ? `Minimum allocation is ${formatCurrency(minDeposit)}` : "Amount exceeds available balance"}
                        </p>
                      )}
                    </div>
                    <Button className="w-full" disabled={!amountValid} onClick={() => setStep(2)}>
                      Continue <ChevronRight size={14} className="ml-1" />
                    </Button>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div key="s2" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.16 }} className="space-y-4">
                    <div className="bg-white/[0.02] border border-white/[0.06] rounded-xl p-4 space-y-3 text-sm">
                      {[
                        { label: "Bot", value: bot.name },
                        { label: "Pair", value: bot.pair },
                        { label: "Current instances", value: <span className="flex items-center gap-1"><Layers size={11} className="text-blue-400" />{existingCount}</span> },
                        { label: "Capital requested", value: <span className="text-green-400 font-bold">{formatCurrency(parsed)}</span> },
                        { label: "Risk level", value: <span className={cn("font-semibold", RISK_COLOR[bot.riskLevel])}>{bot.riskLevel}</span> },
                      ].map((r, i) => (
                        <div key={i} className="flex justify-between items-center py-1.5 border-b border-white/[0.04] last:border-0">
                          <span className="text-muted-foreground">{r.label}</span>
                          <span className="text-white font-medium">{r.value}</span>
                        </div>
                      ))}
                    </div>
                    <div className="bg-primary/[0.05] border border-primary/20 rounded-xl p-3 flex gap-2">
                      <Info size={13} className="text-primary shrink-0 mt-0.5" />
                      <p className="text-xs text-primary/90 leading-relaxed">This request will be reviewed by our admin team. You will be notified once approved or rejected.</p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" className="flex-1" size="sm" onClick={() => setStep(1)}><ChevronLeft size={14} className="mr-1" /> Back</Button>
                      <Button className="flex-1" size="sm" onClick={() => setStep(3)}>Continue <ChevronRight size={14} className="ml-1" /></Button>
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div key="s3" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.16 }} className="space-y-4">
                    <div className="flex flex-col items-center gap-2 py-2">
                      <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center">
                        <Lock size={16} className="text-muted-foreground" />
                      </div>
                      <p className="text-sm text-center text-muted-foreground leading-relaxed">
                        Please confirm your identity to create a new capital allocation request.
                      </p>
                    </div>
                    <div className="bg-white/[0.02] border border-white/[0.06] rounded-xl p-3 flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Requesting</span>
                      <span className="font-bold text-white">{formatCurrency(parsed)} → {bot.name}</span>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-muted-foreground">Current password</label>
                      <div className="relative">
                        <Lock size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <input type="password" value={password} onChange={e => { setPassword(e.target.value); setPwError(""); }}
                          className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl pl-8 pr-4 py-3 text-white text-sm focus:outline-none focus:border-white/[0.2] transition-all placeholder:text-muted-foreground tracking-widest"
                          placeholder="••••••••" />
                      </div>
                      {pwError && <p className="text-xs text-red-400 flex items-center gap-1"><AlertTriangle size={10} /> {pwError}</p>}
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" className="flex-1" size="sm" onClick={() => setStep(2)}><ChevronLeft size={14} className="mr-1" /> Back</Button>
                      <Button className="flex-1" size="sm" onClick={handleConfirm} disabled={password.length < 4 || submitInstance.isPending}>
                        <Lock size={13} className="mr-1.5" /> Confirm Request
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </Card>
      </motion.div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function Marketplace() {
  const { data: availableBots, isLoading } = useAvailableBots();
  const { data: portfolio } = useBotPortfolio();
  const { data: accessRequests } = useBotAccessRequests();
  const { data: paymentRequests } = usePaymentRequests();
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [requestModal, setRequestModal] = useState<AvailableBot | null>(null);
  const [instanceModal, setInstanceModal] = useState<AvailableBot | null>(null);
  const [paymentModal, setPaymentModal] = useState<PaymentRequest | null>(null);

  const portfolioNames = new Set(portfolio?.map(g => g.name) || []);

  const pendingAccessBots = new Set(
    (accessRequests || []).filter(r => r.status === "Pending" && (r.requestType === "access" || !r.requestType)).map(r => r.botName)
  );
  const awaitingPaymentFromRequests = new Set(
    (accessRequests || []).filter(r => r.status === "AwaitingPayment" && (r.requestType === "access" || !r.requestType)).map(r => r.botName)
  );
  const awaitingPaymentBots = new Map<string, PaymentRequest>(
    (paymentRequests || []).filter(p => p.status === "AwaitingPayment").map(p => [p.botName, p])
  );

  const categories = ["All", ...Array.from(new Set(availableBots?.map(b => b.category) || []))];
  const filtered = availableBots?.filter(b => categoryFilter === "All" || b.category === categoryFilter);

  const ownedCount = portfolioNames.size;
  const pendingCount = pendingAccessBots.size;

  if (isLoading) return (
    <div className="flex items-center justify-center h-[60vh]">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <motion.div variants={cv} initial="hidden" animate="show" className="space-y-8 pb-12 max-w-6xl mx-auto">
      {/* Header */}
      <motion.div variants={iv}>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight flex items-center gap-3">
              <Store className="text-primary w-7 h-7" /> Bot Marketplace
            </h1>
            <p className="text-muted-foreground mt-1">Browse and request access to our professional trading bots.</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground bg-white/[0.03] border border-white/8 rounded-lg px-3 py-2 w-fit">
            <Shield size={12} className="text-primary" />
            <span>Manual review · Managed access · 24h response</span>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div variants={iv} className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Available Bots", value: availableBots?.length || 0 },
          { label: "Owned", value: ownedCount, color: "text-green-400" },
          { label: "Pending Access", value: pendingCount, color: "text-yellow-400" },
          { label: "Avg Win Rate", value: `${Math.round((availableBots?.reduce((a, b) => a + b.winRate, 0) || 0) / (availableBots?.length || 1))}%`, color: "text-primary" },
        ].map(s => (
          <Card key={s.label} className="p-4">
            <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
            <p className={cn("text-2xl font-display font-bold", s.color || "text-white")}>{s.value}</p>
          </Card>
        ))}
      </motion.div>

      {/* Category filters */}
      <motion.div variants={iv} className="flex gap-2 flex-wrap">
        {categories.map(cat => (
          <button key={cat} onClick={() => setCategoryFilter(cat)} className={cn(
            "px-3 py-1.5 rounded-lg text-sm font-medium transition-all border",
            categoryFilter === cat ? "bg-primary/15 text-primary border-primary/30" : "text-muted-foreground border-white/8 hover:text-white hover:border-white/15"
          )}>
            {cat}
          </button>
        ))}
      </motion.div>

      {/* Bot grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered?.map(bot => {
          const meta = BOT_META[bot.name] || {};
          const owned = portfolioNames.has(bot.name);
          const pending = !owned && pendingAccessBots.has(bot.name);
          const awaitingPayment = !owned && (awaitingPaymentBots.has(bot.name) || awaitingPaymentFromRequests.has(bot.name));
          const ownedGroup = portfolio?.find(g => g.name === bot.name);
          const instanceCount = ownedGroup?.instances.length || 0;
          const activeInstances = ownedGroup?.instances.filter(i => i.status === "Active").length || 0;
          const pausedInstances = instanceCount - activeInstances;

          return (
            <motion.div key={bot.id} variants={iv}>
              <Card className={cn(
                "p-5 flex flex-col h-full transition-all relative overflow-hidden",
                owned ? "border-green-500/20 hover:border-green-500/30" :
                awaitingPayment ? "border-primary/25 hover:border-primary/40" :
                meta.popular ? "border-primary/20 hover:border-primary/35" : "hover:border-white/12"
              )}>
                {/* Top badges */}
                <div className="absolute top-3 right-3 flex flex-col gap-1.5 items-end">
                  {owned && (
                    <span className="text-xs bg-green-500/15 text-green-400 border border-green-500/25 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <CheckCircle2 size={9} /> Owned
                    </span>
                  )}
                  {awaitingPayment && !owned && (
                    <span className="text-xs bg-primary/15 text-primary border border-primary/25 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <CreditCard size={9} /> Awaiting Payment
                    </span>
                  )}
                  {pending && !owned && !awaitingPayment && (
                    <span className="text-xs bg-yellow-500/15 text-yellow-400 border border-yellow-500/25 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Clock size={9} /> Pending Approval
                    </span>
                  )}
                  {!owned && !pending && !awaitingPayment && meta.popular && (
                    <span className="text-xs bg-primary/20 text-primary border border-primary/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Star size={9} fill="currentColor" /> Most Popular
                    </span>
                  )}
                  {!owned && !pending && !awaitingPayment && meta.recommended && (
                    <span className="text-xs bg-green-500/15 text-green-400 border border-green-500/25 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <CheckCircle2 size={9} /> Recommended
                    </span>
                  )}
                  {meta.vipOnly && (
                    <span className="text-xs bg-yellow-500/10 text-yellow-400 border border-yellow-500/25 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Lock size={9} /> VIP Only
                    </span>
                  )}
                </div>

                {/* Bot header */}
                <div className="flex items-start gap-3 mb-4 pr-24">
                  <div className={cn("w-10 h-10 rounded-xl border flex items-center justify-center shrink-0",
                    owned ? "bg-green-500/10 border-green-500/20" : "bg-primary/10 border-primary/20"
                  )}>
                    <Bot size={18} className={owned ? "text-green-400" : "text-primary"} />
                  </div>
                  <div>
                    <h3 className="font-bold text-white">{bot.name}</h3>
                    <p className="text-xs text-muted-foreground">{bot.pair} · {bot.category}</p>
                  </div>
                </div>

                {/* Owned instance summary */}
                {owned && instanceCount > 0 && (
                  <div className="mb-3 bg-green-500/[0.05] border border-green-500/15 rounded-xl p-3">
                    <p className="text-xs text-green-400 font-semibold mb-0.5">{instanceCount} instance{instanceCount !== 1 ? "s" : ""} total</p>
                    <p className="text-[11px] text-muted-foreground">
                      {activeInstances} active · {pausedInstances} paused
                    </p>
                  </div>
                )}

                {/* Awaiting payment summary */}
                {awaitingPayment && (
                  <div className="mb-3 bg-primary/[0.05] border border-primary/15 rounded-xl p-3">
                    <p className="text-xs text-primary font-semibold mb-0.5">Payment required</p>
                    <p className="text-[11px] text-muted-foreground">
                      ${bot.monthlyPrice}/mo · View instructions below
                    </p>
                  </div>
                )}

                {/* Stats grid */}
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {[
                    { icon: <TrendingUp size={11} className="text-primary" />, label: "Strategy", value: bot.strategy },
                    { icon: <Zap size={11} className="text-yellow-400" />, label: "Avg Return", value: bot.avgMonthlyReturn },
                    { icon: <Shield size={11} className="text-green-400" />, label: "Win Rate", value: `${bot.winRate}%` },
                    { icon: <Clock size={11} className="text-blue-400" />, label: "Min Deposit", value: formatCurrency(bot.minDeposit) },
                  ].map(r => (
                    <div key={r.label} className="bg-white/[0.03] border border-white/5 rounded-lg p-2.5">
                      <div className="flex items-center gap-1 mb-1">{r.icon}<span className="text-[10px] text-muted-foreground">{r.label}</span></div>
                      <p className="text-xs font-semibold text-white truncate">{r.value}</p>
                    </div>
                  ))}
                </div>

                {/* Risk + price row */}
                <div className="flex items-center justify-between mb-4">
                  <span className={cn("text-xs font-semibold px-2.5 py-1 rounded-full border", RISK_COLOR[bot.riskLevel], RISK_BG[bot.riskLevel])}>
                    {bot.riskLevel} Risk
                  </span>
                  <div className="text-right">
                    <span className="text-lg font-display font-bold text-white">${bot.monthlyPrice}</span>
                    <span className="text-xs text-muted-foreground">/mo</span>
                  </div>
                </div>

                {/* CTA */}
                <div className="mt-auto">
                  {owned ? (
                    <Button className="w-full" size="sm" onClick={() => setInstanceModal(bot)}>
                      <Layers size={13} className="mr-1.5" /> Request New Instance
                    </Button>
                  ) : awaitingPayment ? (
                    <Button className="w-full" size="sm" onClick={() => setPaymentModal(awaitingPaymentBots.get(bot.name)!)}>
                      <CreditCard size={13} className="mr-1.5" /> View Payment Instructions
                    </Button>
                  ) : pending ? (
                    <Button className="w-full" size="sm" variant="outline" disabled>
                      <Clock size={13} className="mr-1.5" /> Pending Approval
                    </Button>
                  ) : (
                    <Button className="w-full" size="sm" variant={meta.popular ? "default" : "outline"} onClick={() => setRequestModal(bot)}>
                      Request Access
                    </Button>
                  )}
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {requestModal && <RequestAccessModal bot={requestModal} onClose={() => setRequestModal(null)} />}
        {instanceModal && (
          <NewInstanceModal
            bot={instanceModal}
            existingCount={portfolio?.find(g => g.name === instanceModal.name)?.instances.length || 0}
            onClose={() => setInstanceModal(null)}
          />
        )}
        {paymentModal && <PaymentModal payment={paymentModal} onClose={() => setPaymentModal(null)} />}
      </AnimatePresence>
    </motion.div>
  );
}
