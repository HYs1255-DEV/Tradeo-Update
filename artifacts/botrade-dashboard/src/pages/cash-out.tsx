import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRequestCashOut, useDashboardStats, useWithdrawalRequests } from "@/hooks/use-dashboard-data";
import { CashOutSchema, type CashOutRequest, calcNetworkFee } from "@/lib/fake-data";
import { Card, Button, Badge, Input, Label, Textarea } from "@/components/ui/core";
import { CustomSelect, type SelectOption } from "@/components/ui/custom-select";
import { formatCurrency, cn } from "@/lib/utils";
import { Wallet, Clock, CheckCircle2, Bitcoin, Info, ShieldCheck, ExternalLink, AlertTriangle, X, Lock, Timer } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

const NETWORK_TIMES: Record<string, string> = { BTC: "~10–30 min", ETH: "~3–5 min", LTC: "~2 min", USDT: "~5 min" };

const CRYPTO_OPTIONS: SelectOption[] = [
  {
    value: "BTC",
    label: "Bitcoin",
    sublabel: "BTC · Network fee 0.03%",
    icon: <span className="font-bold text-[13px] text-orange-400" style={{ fontFamily: "serif" }}>₿</span>,
  },
  {
    value: "ETH",
    label: "Ethereum",
    sublabel: "ETH · Network fee 0.2%",
    icon: <span className="font-bold text-[13px] text-violet-400" style={{ fontFamily: "serif" }}>Ξ</span>,
  },
  {
    value: "LTC",
    label: "Litecoin",
    sublabel: "LTC · Network fee 0.1%",
    icon: <span className="font-bold text-[13px] text-gray-300" style={{ fontFamily: "serif" }}>Ł</span>,
  },
  {
    value: "USDT",
    label: "Tether",
    sublabel: "USDT · TRC-20 · $2 flat fee",
    icon: <span className="font-bold text-[13px] text-emerald-400" style={{ fontFamily: "serif" }}>₮</span>,
  },
];

export default function CashOut() {
  const { data: stats } = useDashboardStats();
  const { data: requests } = useWithdrawalRequests();
  const requestCashOut = useRequestCashOut();
  const { toast } = useToast();

  const [isSuccess, setIsSuccess] = useState(false);
  const [confirmData, setConfirmData] = useState<CashOutRequest | null>(null);

  const { register, handleSubmit, reset, watch, control, formState: { errors } } = useForm<CashOutRequest>({
    resolver: zodResolver(CashOutSchema),
    defaultValues: { amount: 500, method: "BTC", wallet: "", notes: "" }
  });

  const methodVal = watch("method");
  const amountVal = watch("amount");

  const fee = calcNetworkFee(Number(amountVal) || 0, methodVal || "BTC");
  const finalAmount = Math.max(0, (Number(amountVal) || 0) - fee);

  const pendingTotal = requests?.filter(w => ["Submitted", "Under Review", "Approved"].includes(w.status)).reduce((s, w) => s + w.amount, 0) || 0;
  const totalWithdrawn = requests?.filter(w => w.status === "Sent").reduce((s, w) => s + w.amount, 0) || 0;
  const lastWithdrawal = requests?.[0];

  const onSubmit = (data: CashOutRequest) => {
    setConfirmData(data);
  };

  const confirmSubmit = () => {
    if (!confirmData) return;
    requestCashOut.mutate(confirmData, {
      onSuccess: (rec) => {
        setConfirmData(null);
        setIsSuccess(true);
        reset();
        toast({
          title: `Withdrawal ${rec.id} Submitted`,
          description: `Your $${rec.amount.toLocaleString()} ${rec.method} withdrawal is now under processing.`,
        });
        setTimeout(() => setIsSuccess(false), 4000);
      }
    });
  };

  const lastStatus = lastWithdrawal?.status;
  const lastStatusColor =
    lastStatus === "Sent" ? "text-green-400" :
    lastStatus === "Approved" ? "text-emerald-400" :
    lastStatus === "Rejected" ? "text-red-400" :
    lastStatus === "Submitted" ? "text-primary" :
    "text-yellow-400";

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8 pb-12 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">Crypto Withdrawal</h1>
        <p className="text-[10px] text-muted-foreground/40 mt-1 tracking-widest uppercase font-medium">Withdraw trading profits to your wallet</p>
      </div>

      <motion.div variants={itemVariants} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4" style={{ background: "linear-gradient(135deg, rgba(255,122,0,0.07) 0%, rgba(15,19,32,0.95) 100%)", borderColor: "rgba(255,122,0,0.2)" }}>
          <div className="flex items-center gap-2 mb-2">
            <Wallet size={14} className="text-primary" />
            <p className="text-[10px] text-muted-foreground/60 uppercase tracking-widest font-semibold">Withdrawable</p>
          </div>
          <p className="text-xl font-display font-bold text-primary value-glow-primary">{formatCurrency(stats?.availableBalance ?? 0)}</p>
          {(stats?.lockedBalance ?? 0) > 0 && (
            <p className="text-[10px] text-yellow-500/60 mt-1 flex items-center gap-1 font-mono">
              <Lock size={9} />{formatCurrency(stats?.lockedBalance ?? 0)} locked
            </p>
          )}
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock size={14} className="text-yellow-400" />
            <p className="text-[10px] text-muted-foreground/60 uppercase tracking-widest font-semibold">In Processing</p>
          </div>
          <p className="text-xl font-display font-bold text-white">{formatCurrency(pendingTotal)}</p>
          <p className="text-[10px] text-muted-foreground/40 mt-1">Pending review</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 size={14} className="text-green-400" />
            <p className="text-[10px] text-muted-foreground/60 uppercase tracking-widest font-semibold">Total Sent</p>
          </div>
          <p className="text-xl font-display font-bold text-white">{formatCurrency(totalWithdrawn)}</p>
          <p className="text-[10px] text-muted-foreground/40 mt-1">All time</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Info size={14} className="text-muted-foreground/40" />
            <p className="text-[10px] text-muted-foreground/60 uppercase tracking-widest font-semibold">Last Status</p>
          </div>
          <p className={cn("text-base font-bold", lastStatusColor)}>{lastStatus || "—"}</p>
          {lastWithdrawal && <p className="text-[10px] text-muted-foreground/40 mt-0.5 font-mono">{lastWithdrawal.id}</p>}
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div variants={itemVariants} className="lg:col-span-2 space-y-6">
          <Card className="p-6 sm:p-8 relative overflow-hidden">
            <AnimatePresence>
              {isSuccess && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-10 bg-card/95 backdrop-blur-sm flex flex-col items-center justify-center"
                >
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mb-4"
                    style={{ boxShadow: "0 0 40px rgba(255,122,0,0.25)" }}
                  >
                    <CheckCircle2 className="w-8 h-8 text-primary" />
                  </motion.div>
                  <h3 className="text-xl font-bold text-white mb-2">Withdrawal Submitted</h3>
                  <p className="text-muted-foreground text-center max-w-xs text-sm">
                    Your request has been received and is pending manual review by our team.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-center gap-3 mb-7">
              <div className="w-9 h-9 bg-primary/10 rounded-xl border border-primary/18 flex items-center justify-center"
                style={{ boxShadow: "0 0 16px rgba(255,122,0,0.12)" }}>
                <Bitcoin size={17} className="text-primary" />
              </div>
              <div>
                <h2 className="text-lg font-display font-bold text-white tracking-tight">New Withdrawal Request</h2>
                <p className="text-[10px] text-muted-foreground/40 mt-0.5 tracking-widest uppercase">Manual review · 24h processing</p>
              </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Premium Amount Input */}
                <div>
                  <Label htmlFor="amount">Amount (USD)</Label>
                  <div className="amount-input-wrapper mt-1.5">
                    <span className="amount-prefix">$</span>
                    <Input
                      id="amount"
                      type="number"
                      placeholder="500"
                      className={cn(errors.amount && "border-destructive")}
                      {...register("amount")}
                    />
                  </div>
                  {errors.amount
                    ? <p className="text-destructive text-xs mt-1.5">{errors.amount.message}</p>
                    : <p className="text-[10px] text-muted-foreground/35 mt-1.5 tracking-wide">Minimum withdrawal: $50</p>
                  }
                </div>

                {/* Custom Crypto Dropdown */}
                <div>
                  <Label htmlFor="method">Cryptocurrency</Label>
                  <div className="mt-1.5">
                    <Controller
                      name="method"
                      control={control}
                      render={({ field }) => (
                        <CustomSelect
                          id="method"
                          options={CRYPTO_OPTIONS}
                          value={field.value}
                          onChange={field.onChange}
                          error={!!errors.method}
                          placeholder="Select network..."
                        />
                      )}
                    />
                  </div>
                  {errors.method && <p className="text-destructive text-xs mt-1.5">{errors.method.message}</p>}
                </div>
              </div>

              {/* Wallet Address */}
              <div>
                <Label htmlFor="wallet">Wallet Address</Label>
                <Input
                  id="wallet"
                  placeholder="Paste your crypto wallet address here"
                  className={cn("font-mono text-sm mt-1.5", errors.wallet ? "border-destructive" : "")}
                  {...register("wallet")}
                />
                {errors.wallet
                  ? <p className="text-destructive text-xs mt-1.5">{errors.wallet.message}</p>
                  : <p className="text-[10px] text-muted-foreground/35 mt-1.5 flex items-center gap-1.5 tracking-wide">
                      <AlertTriangle size={10} className="shrink-0 text-yellow-500/70" />
                      Double-check the address — crypto transactions are irreversible.
                    </p>
                }
              </div>

              {/* Live Fee Preview */}
              <AnimatePresence>
                {Number(amountVal) >= 50 && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                    className="rounded-xl border border-white/[0.06] overflow-hidden"
                    style={{ background: "linear-gradient(135deg, rgba(255,122,0,0.03) 0%, rgba(15,19,32,0.9) 100%)" }}
                  >
                    <div className="px-5 py-4 space-y-2.5 text-sm">
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground/60 text-xs uppercase tracking-widest font-semibold">Requested</span>
                        <span className="text-white/80 font-mono text-[13px]">{formatCurrency(Number(amountVal) || 0)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground/60 text-xs uppercase tracking-widest font-semibold">Network fee</span>
                        <span className="text-muted-foreground/70 font-mono text-[13px]">−{formatCurrency(fee)}</span>
                      </div>
                      <div className="h-px bg-white/[0.04]" />
                      <div className="flex justify-between items-center">
                        <span className="text-white/80 text-xs uppercase tracking-widest font-bold">You receive</span>
                        <span className="text-primary font-bold font-mono text-base value-glow-primary">{formatCurrency(finalAmount)}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground/40 pt-0.5 font-mono tracking-wide">
                        <Timer size={10} className="text-primary/60" />
                        Est. processing: {NETWORK_TIMES[methodVal] || "~10 min"}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Notes */}
              <div>
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Any specific instructions for the Tradeo team..."
                  className="mt-1.5"
                  {...register("notes")}
                />
              </div>

              {/* Trust Signals */}
              <div className="flex flex-wrap gap-2.5 pt-1">
                {[
                  { icon: <Lock size={10} />, text: "Secured processing" },
                  { icon: <ShieldCheck size={10} />, text: "Manual review" },
                  { icon: <AlertTriangle size={10} />, text: "Irreversible" },
                ].map(t => (
                  <div key={t.text} className="flex items-center gap-1.5 text-[10px] text-muted-foreground/45 bg-white/[0.025] px-3 py-1.5 rounded-full border border-white/[0.04] font-medium tracking-wide uppercase">
                    <span className="text-primary/70">{t.icon}</span>
                    {t.text}
                  </div>
                ))}
              </div>

              <div className="pt-1">
                <Button type="submit" className="w-full sm:w-auto px-8">
                  Review Withdrawal
                </Button>
              </div>
            </form>
          </Card>

          <Link href="/withdrawal-history">
            <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.025] border border-white/[0.05] hover:bg-white/[0.05] hover:border-primary/25 transition-all cursor-pointer group">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/15 flex items-center justify-center">
                  <Clock size={15} className="text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white/90 tracking-tight">Withdrawal History</p>
                  <p className="text-[11px] text-muted-foreground/45">View all past and pending crypto withdrawals</p>
                </div>
              </div>
              <ExternalLink size={14} className="text-muted-foreground/30 group-hover:text-primary transition-colors flex-shrink-0" />
            </div>
          </Link>
        </motion.div>

        <motion.div variants={itemVariants} className="space-y-6">
          <Card className="p-6" style={{ background: "linear-gradient(135deg, rgba(255,122,0,0.06) 0%, rgba(15,19,32,0.95) 100%)", borderColor: "rgba(255,122,0,0.18)" }}>
            <div className="flex items-center gap-3 mb-2 text-muted-foreground">
              <Wallet size={16} className="text-primary" />
              <span className="font-semibold text-xs uppercase tracking-widest text-muted-foreground/50">Withdrawable Balance</span>
            </div>
            <p className="text-3xl font-display font-bold text-primary tracking-tight value-glow-primary">
              {formatCurrency(stats?.availableBalance ?? 0)}
            </p>
            {(stats?.lockedBalance ?? 0) > 0 && (
              <div className="mt-3 pt-3 border-t border-white/[0.04]">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-muted-foreground/45 flex items-center gap-1.5">
                    <Lock size={10} className="text-yellow-500/60" />
                    Locked in processing
                  </span>
                  <span className="text-yellow-400/70 font-mono font-semibold">{formatCurrency(stats?.lockedBalance ?? 0)}</span>
                </div>
                <div className="flex items-center justify-between text-[11px] mt-1.5">
                  <span className="text-muted-foreground/45">Total wallet</span>
                  <span className="text-white/60 font-mono font-semibold">{formatCurrency((stats?.availableBalance ?? 0) + (stats?.lockedBalance ?? 0))}</span>
                </div>
              </div>
            )}
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <Bitcoin size={16} className="text-primary" />
              <span className="font-semibold text-sm text-white/90">Supported Networks</span>
            </div>
            <ul className="space-y-3 text-sm">
              {[
                { label: "Bitcoin", sym: "BTC", time: "~10–30 min", fee: "0.03%", color: "text-orange-400" },
                { label: "Ethereum", sym: "ETH", time: "~3–5 min", fee: "0.2%", color: "text-violet-400" },
                { label: "Litecoin", sym: "LTC", time: "~2 min", fee: "0.1%", color: "text-gray-300" },
                { label: "USDT (TRC-20)", sym: "₮", time: "~5 min", fee: "$2 flat", color: "text-emerald-400" },
              ].map(n => (
                <li key={n.label} className="flex items-center justify-between py-1.5 border-b border-white/[0.03] last:border-0">
                  <div className="flex items-center gap-2">
                    <span className={cn("text-xs font-bold w-5 text-center", n.color)}>{n.sym}</span>
                    <div>
                      <span className="text-white/70 text-[12px]">{n.label}</span>
                      <span className="text-[10px] text-muted-foreground/35 block">Fee: {n.fee}</span>
                    </div>
                  </div>
                  <span className="text-white/50 text-[10px] bg-white/[0.04] border border-white/[0.06] px-2 py-1 rounded-lg font-mono">{n.time}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 pt-3 border-t border-white/[0.04]">
              <p className="text-[10px] text-muted-foreground/35 tracking-wide">On-chain crypto only. No fiat payouts.</p>
            </div>
          </Card>

          <Card className="p-6" style={{ borderColor: "rgba(255,122,0,0.1)", background: "rgba(255,122,0,0.02)" }}>
            <div className="flex items-center gap-3 mb-4">
              <ShieldCheck size={16} className="text-primary" />
              <span className="font-semibold text-sm text-white/90">How it works</span>
            </div>
            <ol className="space-y-3 text-sm text-muted-foreground/60">
              {[
                "Submit your withdrawal request",
                "Our team reviews within 24h",
                "Funds sent to your wallet",
                "Transaction hash provided",
              ].map((step, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-primary/15 text-primary text-[10px] flex items-center justify-center font-bold shrink-0 mt-0.5 border border-primary/20">
                    {i + 1}
                  </span>
                  <span className="leading-5">{step}</span>
                </li>
              ))}
            </ol>
          </Card>
        </motion.div>
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {confirmData && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !requestCashOut.isPending && setConfirmData(null)}
              className="absolute inset-0 modal-backdrop"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
              className="relative w-full max-w-md z-10"
            >
              <Card className="p-6 sm:p-8">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-display font-bold text-white">Confirm Withdrawal</h3>
                    <p className="text-[10px] text-muted-foreground/40 mt-0.5 uppercase tracking-widest">Review before submitting</p>
                  </div>
                  <button
                    onClick={() => !requestCashOut.isPending && setConfirmData(null)}
                    className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-muted-foreground/50 hover:text-white transition-colors"
                  >
                    <X size={17} />
                  </button>
                </div>

                <div className="space-y-2.5 mb-6">
                  {[
                    { label: "Amount", value: formatCurrency(confirmData.amount) },
                    { label: "Cryptocurrency", value: confirmData.method },
                    { label: "Wallet address", value: `${confirmData.wallet.substring(0, 10)}...${confirmData.wallet.slice(-6)}`, mono: true },
                    { label: "Network fee", value: `−${formatCurrency(calcNetworkFee(confirmData.amount, confirmData.method))}` },
                    { label: "You will receive", value: formatCurrency(Math.max(0, confirmData.amount - calcNetworkFee(confirmData.amount, confirmData.method))), highlight: true },
                  ].map(row => (
                    <div key={row.label} className={cn("flex justify-between py-2.5 border-b border-white/[0.04] last:border-0 items-center", row.highlight && "!border-t border-t-primary/20 pt-3")}>
                      <span className="text-sm text-muted-foreground/55">{row.label}</span>
                      <span className={cn(
                        "text-sm font-semibold",
                        row.mono ? "font-mono text-xs text-muted-foreground/70" : "text-white",
                        row.highlight ? "text-primary text-base value-glow-primary" : ""
                      )}>
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-yellow-500/15 bg-yellow-500/[0.04] p-3 mb-6 flex gap-2.5 text-xs text-yellow-400/80">
                  <AlertTriangle size={13} className="shrink-0 mt-0.5" />
                  <span>Crypto transactions are irreversible. Verify the wallet address before confirming.</span>
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setConfirmData(null)}
                    disabled={requestCashOut.isPending}
                  >
                    Cancel
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={confirmSubmit}
                    disabled={requestCashOut.isPending}
                  >
                    {requestCashOut.isPending
                      ? <><div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin mr-2" /> Submitting...</>
                      : "Confirm & Submit"
                    }
                  </Button>
                </div>
              </Card>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
