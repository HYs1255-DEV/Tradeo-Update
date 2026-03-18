import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRequestCashOut, useDashboardStats, useWithdrawalRequests } from "@/hooks/use-dashboard-data";
import { CashOutSchema, type CashOutRequest, calcNetworkFee } from "@/lib/fake-data";
import { Card, Button, Badge, Input, Label, Textarea, Select } from "@/components/ui/core";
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

export default function CashOut() {
  const { data: stats } = useDashboardStats();
  const { data: requests } = useWithdrawalRequests();
  const requestCashOut = useRequestCashOut();
  const { toast } = useToast();

  const [isSuccess, setIsSuccess] = useState(false);
  const [confirmData, setConfirmData] = useState<CashOutRequest | null>(null);
  const [watchedMethod, setWatchedMethod] = useState<string>("BTC");
  const [watchedAmount, setWatchedAmount] = useState<number>(500);

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<CashOutRequest>({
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
    lastStatus === "Submitted" ? "text-blue-400" :
    "text-yellow-400";

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8 pb-12 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">Crypto Withdrawal</h1>
        <p className="text-muted-foreground mt-1">Withdraw your trading profits directly to your crypto wallet.</p>
      </div>

      {/* Summary Block */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 bg-gradient-to-br from-card to-primary/5 border-primary/20">
          <div className="flex items-center gap-2 mb-2">
            <Wallet size={14} className="text-primary" />
            <p className="text-xs text-muted-foreground">Available Balance</p>
          </div>
          <p className="text-xl font-display font-bold text-primary">{formatCurrency(stats?.balance || 0)}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock size={14} className="text-yellow-400" />
            <p className="text-xs text-muted-foreground">Pending Withdrawals</p>
          </div>
          <p className="text-xl font-display font-bold text-white">{formatCurrency(pendingTotal)}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 size={14} className="text-green-400" />
            <p className="text-xs text-muted-foreground">Total Withdrawn</p>
          </div>
          <p className="text-xl font-display font-bold text-white">{formatCurrency(totalWithdrawn)}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Info size={14} className="text-muted-foreground" />
            <p className="text-xs text-muted-foreground">Last Withdrawal</p>
          </div>
          <p className={cn("text-base font-bold", lastStatusColor)}>{lastStatus || "—"}</p>
          {lastWithdrawal && <p className="text-xs text-muted-foreground mt-0.5">{lastWithdrawal.id}</p>}
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Column */}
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
                  >
                    <CheckCircle2 className="w-8 h-8 text-primary" />
                  </motion.div>
                  <h3 className="text-xl font-bold text-white mb-2">Withdrawal Submitted</h3>
                  <p className="text-muted-foreground text-center max-w-xs">Your request has been received and is pending manual review by our team.</p>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center">
                <Bitcoin size={18} className="text-primary" />
              </div>
              <h2 className="text-xl font-display font-bold text-white">New Withdrawal Request</h2>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="amount">Amount (USD)</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-muted-foreground font-medium">$</span>
                    <Input
                      id="amount"
                      type="number"
                      className={cn("pl-7", errors.amount && "border-destructive focus-visible:ring-destructive")}
                      {...register("amount")}
                    />
                  </div>
                  {errors.amount && <p className="text-destructive text-sm mt-1.5">{errors.amount.message}</p>}
                </div>

                <div>
                  <Label htmlFor="method">Cryptocurrency</Label>
                  <Select
                    id="method"
                    {...register("method")}
                    className={cn(errors.method ? "border-destructive" : "")}
                  >
                    <option value="BTC">BTC — Bitcoin</option>
                    <option value="ETH">ETH — Ethereum</option>
                    <option value="LTC">LTC — Litecoin</option>
                    <option value="USDT">USDT — Tether (TRC-20)</option>
                  </Select>
                  {errors.method && <p className="text-destructive text-sm mt-1.5">{errors.method.message}</p>}
                </div>
              </div>

              <div>
                <Label htmlFor="wallet">Wallet Address</Label>
                <Input
                  id="wallet"
                  placeholder="Paste your crypto wallet address"
                  className={cn("font-mono text-sm", errors.wallet ? "border-destructive focus-visible:ring-destructive" : "")}
                  {...register("wallet")}
                />
                {errors.wallet
                  ? <p className="text-destructive text-sm mt-1.5">{errors.wallet.message}</p>
                  : <p className="text-xs text-muted-foreground mt-1.5 flex items-center gap-1.5">
                      <AlertTriangle size={11} className="shrink-0 text-yellow-500" />
                      Double-check the address — crypto transactions are irreversible.
                    </p>
                }
              </div>

              {/* Live fee preview */}
              {Number(amountVal) >= 50 && (
                <div className="bg-white/[0.03] border border-white/8 rounded-xl p-4 space-y-2 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Requested amount</span>
                    <span className="text-white font-medium">{formatCurrency(Number(amountVal) || 0)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Network fee</span>
                    <span className="text-white">−{formatCurrency(fee)}</span>
                  </div>
                  <div className="border-t border-white/5 pt-2 flex justify-between font-semibold">
                    <span className="text-white">You receive (est.)</span>
                    <span className="text-primary">{formatCurrency(finalAmount)}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground pt-1">
                    <Timer size={11} className="text-primary" />
                    Estimated processing: {NETWORK_TIMES[methodVal] || "~10 min"}
                  </div>
                </div>
              )}

              <div>
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Any specific instructions for the Tradeo team..."
                  {...register("notes")}
                />
              </div>

              {/* Trust signals */}
              <div className="flex flex-wrap gap-3 pt-1">
                {[
                  { icon: <Lock size={11} />, text: "Secured processing" },
                  { icon: <ShieldCheck size={11} />, text: "Manual review system" },
                  { icon: <AlertTriangle size={11} />, text: "Transactions are irreversible" },
                ].map(t => (
                  <div key={t.text} className="flex items-center gap-1.5 text-xs text-muted-foreground bg-white/[0.03] px-2.5 py-1.5 rounded-full border border-white/5">
                    <span className="text-primary">{t.icon}</span>
                    {t.text}
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <Button type="submit" className="w-full sm:w-auto">
                  Review Withdrawal
                </Button>
              </div>
            </form>
          </Card>

          {/* Withdrawal History redirect card */}
          <Link href="/withdrawal-history">
            <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.03] border border-white/8 hover:bg-white/[0.06] hover:border-primary/30 transition-all cursor-pointer group">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center"><Clock size={16} className="text-primary" /></div>
                <div>
                  <p className="text-sm font-semibold text-white">Withdrawal History</p>
                  <p className="text-xs text-muted-foreground">View all your past and pending crypto withdrawals</p>
                </div>
              </div>
              <ExternalLink size={15} className="text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />
            </div>
          </Link>
        </motion.div>

        {/* Info Column */}
        <motion.div variants={itemVariants} className="space-y-6">
          <Card className="p-6 bg-gradient-to-br from-card to-primary/5 border-primary/20">
            <div className="flex items-center gap-3 mb-2 text-muted-foreground">
              <Wallet size={18} className="text-primary" />
              <span className="font-medium text-sm">Available Balance</span>
            </div>
            <p className="text-3xl font-display font-bold text-primary tracking-tight">
              {formatCurrency(stats?.balance || 0)}
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <Bitcoin size={18} className="text-primary" />
              <span className="font-medium text-white">Supported Networks</span>
            </div>
            <ul className="space-y-3 text-sm">
              {[
                { label: "Bitcoin (BTC)", time: "~10–30 min", fee: "0.03%" },
                { label: "Ethereum (ETH)", time: "~3–5 min", fee: "0.2%" },
                { label: "Litecoin (LTC)", time: "~2 min", fee: "0.1%" },
                { label: "USDT (TRC-20)", time: "~5 min", fee: "$2 flat" },
              ].map(n => (
                <li key={n.label} className="flex justify-between items-center">
                  <div>
                    <span className="text-muted-foreground">{n.label}</span>
                    <span className="text-xs text-muted-foreground/60 block">Fee: {n.fee}</span>
                  </div>
                  <span className="text-white text-xs bg-white/5 px-2 py-1 rounded-md">{n.time}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 pt-4 border-t border-white/5">
              <p className="text-xs text-muted-foreground">Only on-chain crypto withdrawals are supported. No fiat payouts.</p>
            </div>
          </Card>

          <Card className="p-6 border-primary/10 bg-primary/[0.03]">
            <div className="flex items-center gap-3 mb-3">
              <ShieldCheck size={18} className="text-primary" />
              <span className="font-medium text-white">How it works</span>
            </div>
            <ol className="space-y-3 text-sm text-muted-foreground">
              {[
                "Submit your withdrawal request",
                "Our team reviews within 24h",
                "Funds are sent to your wallet",
                "Transaction hash provided",
              ].map((step, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-primary/15 text-primary text-xs flex items-center justify-center font-bold shrink-0 mt-0.5">{i + 1}</span>
                  {step}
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
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md z-10"
            >
              <Card className="p-6 sm:p-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-display font-bold text-white">Confirm Withdrawal</h3>
                  <button
                    onClick={() => !requestCashOut.isPending && setConfirmData(null)}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-white transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="space-y-3 mb-6">
                  {[
                    { label: "Amount", value: formatCurrency(confirmData.amount) },
                    { label: "Cryptocurrency", value: confirmData.method },
                    { label: "Wallet address", value: `${confirmData.wallet.substring(0, 10)}...${confirmData.wallet.slice(-6)}`, mono: true },
                    { label: "Network fee", value: `−${formatCurrency(calcNetworkFee(confirmData.amount, confirmData.method))}` },
                    { label: "You will receive", value: formatCurrency(Math.max(0, confirmData.amount - calcNetworkFee(confirmData.amount, confirmData.method))), highlight: true },
                  ].map(row => (
                    <div key={row.label} className={cn("flex justify-between py-2.5 border-b border-white/5 last:border-0", row.highlight && "border-t-2 border-primary/20 mt-2 pt-3")}>
                      <span className="text-sm text-muted-foreground">{row.label}</span>
                      <span className={cn("text-sm font-semibold", row.mono ? "font-mono text-xs" : "", row.highlight ? "text-primary text-base" : "text-white")}>
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-lg p-3 mb-6 flex gap-2 text-xs text-yellow-400">
                  <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                  <span>Crypto transactions are irreversible. Please verify the wallet address carefully before confirming.</span>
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
                    {requestCashOut.isPending ? "Submitting..." : "Confirm & Submit"}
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
