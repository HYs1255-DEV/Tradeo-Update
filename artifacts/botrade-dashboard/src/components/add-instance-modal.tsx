import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, Button } from "@/components/ui/core";
import { formatCurrency, cn } from "@/lib/utils";
import {
  X,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Lock,
  DollarSign,
  Shield,
  TrendingUp,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { useDashboardStats } from "@/hooks/use-dashboard-data";

export type AddInstanceConfig = {
  botName: string;
  pair: string;
  strategyType: string;
  riskLevel: "Low" | "Medium" | "High";
  minDeposit?: number;
};

const RISK_COLOR: Record<string, string> = {
  Low: "text-green-400",
  Medium: "text-yellow-400",
  High: "text-red-400",
};
const RISK_BG: Record<string, string> = {
  Low: "bg-green-500/10 border-green-500/20",
  Medium: "bg-yellow-500/10 border-yellow-500/20",
  High: "bg-red-500/10 border-red-500/20",
};

type Step = 1 | 2 | 3;
type Phase = "form" | "processing" | "success";

const STEP_LABELS = ["Allocation", "Review", "Security"];

function StepIndicator({ step }: { step: Step }) {
  return (
    <div className="flex items-center gap-2 mb-6">
      {STEP_LABELS.map((label, i) => {
        const n = (i + 1) as Step;
        const done = step > n;
        const active = step === n;
        return (
          <div key={label} className="flex items-center gap-2 flex-1 min-w-0">
            <div className={cn(
              "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 border transition-all",
              active ? "bg-primary border-primary text-black" :
              done ? "bg-primary/20 border-primary/40 text-primary" :
              "bg-white/[0.04] border-white/10 text-muted-foreground"
            )}>
              {done ? <CheckCircle2 size={12} /> : n}
            </div>
            <span className={cn("text-xs font-medium truncate", active ? "text-white" : "text-muted-foreground")}>
              {label}
            </span>
            {i < 2 && <div className={cn("h-px flex-1 mx-1 transition-colors", done ? "bg-primary/30" : "bg-white/[0.06]")} />}
          </div>
        );
      })}
    </div>
  );
}

export function AddInstanceModal({
  config,
  onConfirm,
  onClose,
}: {
  config: AddInstanceConfig;
  onConfirm: (amount: number) => void;
  onClose: () => void;
}) {
  const [step, setStep] = useState<Step>(1);
  const [phase, setPhase] = useState<Phase>("form");
  const [amount, setAmount] = useState("");
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const { data: stats } = useDashboardStats();
  const availableBalance = stats?.balance ?? 0;
  const parsed = parseFloat(amount);
  const minDeposit = config.minDeposit ?? 100;
  const amountValid = !isNaN(parsed) && parsed >= minDeposit && parsed <= availableBalance;
  const remainingBalance = amountValid ? availableBalance - parsed : availableBalance;

  const handleConfirm = async () => {
    if (password.length < 4) {
      setPasswordError("Please enter your password.");
      return;
    }
    setPasswordError("");
    setPhase("processing");
    // Simulate secure processing
    await new Promise(r => setTimeout(r, 1800));
    setPhase("success");
  };

  const handleDone = () => {
    onConfirm(parsed);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => phase === "form" && onClose()}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 16 }}
        transition={{ type: "spring", stiffness: 380, damping: 30 }}
        className="relative w-full max-w-md z-10"
      >
        <Card className="p-6">
          {/* Processing overlay */}
          <AnimatePresence>
            {phase === "processing" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 rounded-2xl flex flex-col items-center justify-center gap-4 bg-[hsl(var(--card))] z-10"
              >
                <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <Loader2 size={24} className="text-primary animate-spin" />
                </div>
                <div className="text-center">
                  <p className="text-white font-semibold">Processing allocation</p>
                  <p className="text-xs text-muted-foreground mt-1">Securing your capital deployment…</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Success screen */}
          {phase === "success" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center py-6 text-center gap-4"
            >
              <motion.div
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.1 }}
                className="w-16 h-16 rounded-full bg-green-500/15 border border-green-500/30 flex items-center justify-center"
              >
                <CheckCircle2 size={28} className="text-green-400" />
              </motion.div>
              <div>
                <h3 className="text-lg font-bold text-white">Instance Created</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  <span className="text-white font-medium">{formatCurrency(parsed)}</span> has been allocated to{" "}
                  <span className="text-white font-medium">{config.botName}</span>.
                </p>
              </div>
              <div className="w-full bg-white/[0.02] border border-white/[0.06] rounded-xl p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Strategy</span>
                  <span className="text-white font-medium">{config.botName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Capital allocated</span>
                  <span className="text-green-400 font-medium">{formatCurrency(parsed)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Remaining balance</span>
                  <span className="text-white font-medium">{formatCurrency(remainingBalance)}</span>
                </div>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {["Capital secured", "Instance active", "Monitoring live"].map(t => (
                  <span key={t} className="text-xs text-muted-foreground bg-white/[0.03] border border-white/[0.06] px-2.5 py-1 rounded-full flex items-center gap-1">
                    <CheckCircle2 size={9} className="text-green-400" /> {t}
                  </span>
                ))}
              </div>
              <Button className="w-full mt-2" onClick={handleDone}>
                Done
              </Button>
            </motion.div>
          )}

          {/* Form steps */}
          {phase === "form" && (
            <>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-base font-bold text-white">New Instance</h2>
                  <p className="text-xs text-muted-foreground">{config.botName} · {config.pair}</p>
                </div>
                <button onClick={onClose} className="p-1.5 rounded-full text-muted-foreground hover:text-white hover:bg-white/5 transition-colors">
                  <X size={16} />
                </button>
              </div>

              <StepIndicator step={step} />

              <AnimatePresence mode="wait">
                {/* ── Step 1: Allocation ─────────────────────────────────────── */}
                {step === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-4"
                  >
                    {/* Available balance */}
                    <div className="bg-white/[0.02] border border-white/[0.06] rounded-xl p-4 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <DollarSign size={14} />
                        Available balance
                      </div>
                      <span className="font-bold text-white">{formatCurrency(availableBalance)}</span>
                    </div>

                    {/* Amount input */}
                    <div className="space-y-1.5">
                      <label className="text-xs text-muted-foreground">Capital to allocate</label>
                      <div className="relative">
                        <DollarSign size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <input
                          type="number"
                          value={amount}
                          onChange={e => setAmount(e.target.value)}
                          min={minDeposit}
                          max={availableBalance}
                          className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl pl-8 pr-4 py-3 text-white text-sm focus:outline-none focus:border-primary/40 focus:bg-white/[0.05] transition-all placeholder:text-muted-foreground"
                          placeholder={`Min. ${formatCurrency(minDeposit)}`}
                        />
                      </div>
                      {amount && !amountValid && (
                        <p className="text-xs text-red-400 flex items-center gap-1">
                          <AlertTriangle size={10} />
                          {parsed < minDeposit
                            ? `Minimum allocation is ${formatCurrency(minDeposit)}`
                            : "Amount exceeds available balance"}
                        </p>
                      )}
                    </div>

                    {/* Remaining balance preview */}
                    {amountValid && (
                      <motion.div
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white/[0.02] border border-white/[0.06] rounded-xl p-3 flex items-center justify-between text-sm"
                      >
                        <span className="text-muted-foreground">Remaining balance</span>
                        <span className="font-bold text-white">{formatCurrency(remainingBalance)}</span>
                      </motion.div>
                    )}

                    <Button className="w-full" disabled={!amountValid} onClick={() => setStep(2)}>
                      Continue <ChevronRight size={15} className="ml-1" />
                    </Button>
                  </motion.div>
                )}

                {/* ── Step 2: Review ─────────────────────────────────────────── */}
                {step === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-4"
                  >
                    <div className="bg-white/[0.02] border border-white/[0.06] rounded-xl p-4 space-y-3 text-sm">
                      {[
                        { label: "Strategy", value: config.botName },
                        { label: "Pair", value: config.pair },
                        { label: "Strategy type", value: config.strategyType },
                        {
                          label: "Risk level",
                          value: (
                            <span className={cn("font-semibold", RISK_COLOR[config.riskLevel])}>
                              {config.riskLevel}
                            </span>
                          ),
                        },
                        {
                          label: "Capital allocated",
                          value: <span className="text-green-400 font-bold">{formatCurrency(parsed)}</span>,
                        },
                        {
                          label: "Resulting balance",
                          value: <span className="font-bold text-white">{formatCurrency(remainingBalance)}</span>,
                        },
                      ].map((r, i) => (
                        <div key={i} className="flex justify-between items-center py-1.5 border-b border-white/[0.04] last:border-0">
                          <span className="text-muted-foreground">{r.label}</span>
                          <span className="text-white font-medium">{r.value}</span>
                        </div>
                      ))}
                    </div>

                    <div className={cn("rounded-xl p-3 flex gap-2 border text-xs", RISK_BG[config.riskLevel])}>
                      <Shield size={13} className={cn("shrink-0 mt-0.5", RISK_COLOR[config.riskLevel])} />
                      <p className={cn(RISK_COLOR[config.riskLevel], "opacity-90 leading-relaxed")}>
                        {config.riskLevel === "High"
                          ? "This is a high-risk strategy. Capital can fluctuate significantly. Only allocate what you can afford to lose."
                          : config.riskLevel === "Medium"
                          ? "This strategy carries moderate risk. Review performance history before proceeding."
                          : "This is a low-risk strategy with stable, consistent returns over time."}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <Button variant="outline" className="flex-1" size="sm" onClick={() => setStep(1)}>
                        <ChevronLeft size={14} className="mr-1" /> Back
                      </Button>
                      <Button className="flex-1" size="sm" onClick={() => setStep(3)}>
                        Continue <ChevronRight size={14} className="ml-1" />
                      </Button>
                    </div>
                  </motion.div>
                )}

                {/* ── Step 3: Security ───────────────────────────────────────── */}
                {step === 3 && (
                  <motion.div
                    key="step3"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-4"
                  >
                    {/* Security header */}
                    <div className="flex flex-col items-center gap-2 py-2">
                      <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center">
                        <Lock size={16} className="text-muted-foreground" />
                      </div>
                      <p className="text-sm text-center text-muted-foreground leading-relaxed">
                        Please confirm your identity to execute this capital allocation
                      </p>
                    </div>

                    {/* Summary */}
                    <div className="bg-white/[0.02] border border-white/[0.06] rounded-xl p-3 flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Allocating</span>
                      <span className="font-bold text-white">
                        {formatCurrency(parsed)} → {config.botName}
                      </span>
                    </div>

                    {/* Password input */}
                    <div className="space-y-1.5">
                      <label className="text-xs text-muted-foreground">Passphrase</label>
                      <div className="relative">
                        <Lock size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <input
                          type="password"
                          value={password}
                          onChange={e => { setPassword(e.target.value); setPasswordError(""); }}
                          className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl pl-8 pr-4 py-3 text-white text-sm focus:outline-none focus:border-white/[0.2] transition-all placeholder:text-muted-foreground tracking-widest"
                          placeholder="••••••••"
                        />
                      </div>
                      {passwordError && (
                        <p className="text-xs text-red-400 flex items-center gap-1">
                          <AlertTriangle size={10} /> {passwordError}
                        </p>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <Button variant="outline" className="flex-1" size="sm" onClick={() => setStep(2)}>
                        <ChevronLeft size={14} className="mr-1" /> Back
                      </Button>
                      <Button className="flex-1" size="sm" onClick={handleConfirm} disabled={password.length < 4}>
                        <Lock size={13} className="mr-1.5" /> Confirm Allocation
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
