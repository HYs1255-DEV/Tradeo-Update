import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRequestCashOut, useDashboardStats, useWithdrawalRequests } from "@/hooks/use-dashboard-data";
import { CashOutSchema, type CashOutRequest, calcNetworkFee } from "@/lib/fake-data";
import { CustomSelect, type SelectOption } from "@/components/ui/custom-select";
import { formatCurrency, cn } from "@/lib/utils";
import { AlertTriangle, CheckCircle2, Lock, Loader2, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const RL = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[9px] font-mono tracking-[0.28em] text-white/25 uppercase select-none">{children}</p>
);
const rise = (d = 0) => ({
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as any, delay: d } },
});

const NETWORK_TIMES: Record<string, string> = { BTC: "~10–30 min", ETH: "~3–5 min", LTC: "~2 min", USDT: "~5 min", SOL: "~1 min", BNB: "~3 min", USDC: "~5 min" };

const CRYPTO_LOGOS: Record<string, string> = {
  BTC: "/crypto-btc.png", ETH: "/crypto-eth.png", LTC: "/crypto-ltc.png",
  USDT: "/crypto-usdt.png", SOL: "/crypto-sol.png", BNB: "/crypto-bnb.png", USDC: "/crypto-usdc.png",
};

const CRYPTO_OPTIONS: SelectOption[] = [
  { value: "BTC", label: "Bitcoin", sublabel: "BTC · 0.03% fee", icon: <img src="/crypto-btc.png" alt="BTC" className="w-5 h-5 rounded-full" /> },
  { value: "ETH", label: "Ethereum", sublabel: "ERC-20 · 0.2% fee", icon: <img src="/crypto-eth.png" alt="ETH" className="w-5 h-5 rounded-full" /> },
  { value: "USDT", label: "Tether", sublabel: "ERC-20 · $2 flat", icon: <img src="/crypto-usdt.png" alt="USDT" className="w-5 h-5 rounded-full" /> },
  { value: "USDC", label: "USD Coin", sublabel: "ERC-20 · $2 flat", icon: <img src="/crypto-usdc.png" alt="USDC" className="w-5 h-5 rounded-full" /> },
  { value: "LTC", label: "Litecoin", sublabel: "LTC · 0.1% fee", icon: <img src="/crypto-ltc.png" alt="LTC" className="w-5 h-5 rounded-full" /> },
  { value: "SOL", label: "Solana", sublabel: "SOL · 0.1% fee", icon: <img src="/crypto-sol.png" alt="SOL" className="w-5 h-5 rounded-full" /> },
  { value: "BNB", label: "BNB", sublabel: "BEP-20 · 0.1% fee", icon: <img src="/crypto-bnb.png" alt="BNB" className="w-5 h-5 rounded-full" /> },
];

const CRYPTO_COLOR: Record<string, string> = { BTC: "text-orange-400", ETH: "text-violet-400", LTC: "text-blue-300", USDT: "text-emerald-400", SOL: "text-purple-400", BNB: "text-yellow-400", USDC: "text-blue-400" };

export default function CashOut() {
  const { data: stats } = useDashboardStats();
  const { data: requests } = useWithdrawalRequests();
  const requestCashOut = useRequestCashOut();
  const { toast } = useToast();

  const [isSuccess, setIsSuccess] = useState(false);
  const [confirmData, setConfirmData] = useState<CashOutRequest | null>(null);

  const { register, handleSubmit, reset, watch, control, formState: { errors } } = useForm<CashOutRequest>({
    resolver: zodResolver(CashOutSchema),
    defaultValues: { amount: 500, method: "BTC", wallet: "", notes: "" },
  });

  const methodVal = watch("method");
  const amountVal = watch("amount");
  const fee = calcNetworkFee(Number(amountVal) || 0, methodVal || "BTC");
  const finalAmount = Math.max(0, (Number(amountVal) || 0) - fee);

  const pendingTotal = requests?.filter(w => ["Submitted", "Under Review", "Approved"].includes(w.status)).reduce((s, w) => s + w.amount, 0) || 0;
  const totalWithdrawn = requests?.filter(w => w.status === "Sent").reduce((s, w) => s + w.amount, 0) || 0;
  const lastWithdrawal = requests?.[0];

  const onSubmit = (data: CashOutRequest) => setConfirmData(data);
  const confirmSubmit = () => {
    if (!confirmData) return;
    requestCashOut.mutate(confirmData, {
      onSuccess: (rec: any) => {
        setConfirmData(null); setIsSuccess(true); reset();
        toast({ title: `Withdrawal ${rec?.id ?? ""} Submitted` });
        setTimeout(() => setIsSuccess(false), 5000);
      },
    });
  };

  return (
    <motion.div initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }} className="pb-16">

      {/* Header */}
      <motion.div variants={rise(0)} className="mb-8">
        <RL>Withdrawal</RL>
        <h1 className="text-4xl font-bold text-white tracking-tight mt-1.5">Cash Out</h1>
      </motion.div>

      {/* Stats grid */}
      <motion.div variants={rise(0.04)} className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
        {[
          {
            label: "Withdrawable", color: "text-primary",
            value: formatCurrency(stats?.availableBalance ?? 0),
            sub: (stats?.lockedBalance ?? 0) > 0 ? `${formatCurrency(stats?.lockedBalance ?? 0)} locked` : undefined,
          },
          { label: "In Processing", color: "text-white/80", value: formatCurrency(pendingTotal) },
          { label: "Total Sent", color: "text-white/80", value: formatCurrency(totalWithdrawn) },
          {
            label: "Last Status",
            value: lastWithdrawal?.status || "—",
            color: lastWithdrawal?.status === "Sent" ? "text-emerald-400" :
                   lastWithdrawal?.status === "Rejected" ? "text-red-400" :
                   lastWithdrawal?.status === "Submitted" ? "text-primary" : "text-yellow-400",
            sub: lastWithdrawal?.id,
          },
        ].map((m) => (
          <div key={m.label} className="stat-card p-5">
            <RL>{m.label}</RL>
            <p className={cn("text-xl font-mono font-bold tabular-nums mt-2", m.color)}>{m.value}</p>
            {m.sub && <p className="text-[9px] font-mono text-white/20 mt-0.5">{m.sub}</p>}
          </div>
        ))}
      </motion.div>

      {/* Main form + sidebar */}
      <motion.div variants={rise(0.08)} className="flex gap-6 items-start">

        {/* Form card */}
        <div className="flex-1 min-w-0 glass-card p-7">

          {/* Success overlay */}
          <AnimatePresence>
            {isSuccess && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center gap-5">
                  <div className="w-16 h-16 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center"
                    style={{ boxShadow: "0 0 40px rgba(255,122,0,0.25)" }}>
                    <CheckCircle2 size={28} className="text-primary" />
                  </div>
                  <p className="text-xl font-bold text-white">Withdrawal Submitted</p>
                  <p className="text-xs text-white/30 font-mono">Pending manual review · 24h processing</p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Amount */}
            <div>
              <RL>Amount (USD)</RL>
              <div className="relative mt-3">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 font-mono text-lg pointer-events-none">$</span>
                <input
                  type="number" {...register("amount")}
                  className={cn("input-dark pl-9 text-xl font-bold font-mono", errors.amount && "border-red-500/50")}
                  placeholder="500"
                />
              </div>
              {errors.amount
                ? <p className="text-red-400 text-[10px] font-mono mt-2">{errors.amount.message}</p>
                : <p className="text-[10px] text-white/20 font-mono mt-2">Minimum withdrawal: $50</p>}
            </div>

            {/* Crypto */}
            <div>
              <RL>Cryptocurrency</RL>
              <div className="mt-3">
                <Controller name="method" control={control} render={({ field }) => (
                  <CustomSelect
                    id="method" options={CRYPTO_OPTIONS} value={field.value}
                    onChange={field.onChange} error={!!errors.method} placeholder="Select network..." />
                )} />
              </div>
              {errors.method && <p className="text-red-400 text-[10px] font-mono mt-2">{errors.method.message}</p>}
            </div>

            {/* Wallet */}
            <div>
              <RL>Wallet Address</RL>
              <input
                type="text" {...register("wallet")}
                placeholder="Paste your crypto wallet address..."
                className={cn("input-dark mt-3", errors.wallet && "border-red-500/50")}
              />
              {errors.wallet
                ? <p className="text-red-400 text-[10px] font-mono mt-2">{errors.wallet.message}</p>
                : <p className="text-[10px] text-white/20 font-mono mt-2 flex items-center gap-1.5">
                    <AlertTriangle size={9} className="text-yellow-400/60" />
                    Double-check address — crypto transactions are irreversible
                  </p>}
            </div>

            {/* Fee preview */}
            <AnimatePresence>
              {Number(amountVal) >= 50 && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                  <div className="stat-card p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <RL>Requested</RL>
                      <span className="text-white/60 font-mono text-sm">{formatCurrency(Number(amountVal) || 0)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <RL>Network Fee</RL>
                      <span className="text-white/30 font-mono text-sm">−{formatCurrency(fee)}</span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-white/[0.05]">
                      <RL>You Receive</RL>
                      <span className="text-primary font-mono font-bold text-xl tabular-nums">{formatCurrency(finalAmount)}</span>
                    </div>
                    <p className="text-[9px] font-mono text-white/20">
                      Est. {NETWORK_TIMES[methodVal] || "~10 min"} · Manual review 24h
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Notes */}
            <div>
              <RL>Notes (Optional)</RL>
              <textarea
                {...register("notes")}
                rows={2}
                placeholder="Any specific instructions..."
                className="input-dark mt-3 resize-none"
              />
            </div>

            {/* Submit */}
            <div className="pt-2">
              <button type="submit" className="btn-pill px-8 py-3 text-sm font-mono font-bold">
                Review Withdrawal
              </button>
            </div>
          </form>
        </div>

        {/* Info sidebar */}
        <div className="hidden lg:block w-[220px] shrink-0 space-y-3">
          <div className="glass-card p-5">
            <p className="text-[9px] font-mono tracking-[0.25em] text-white/30 uppercase mb-4">Supported Networks</p>
            <div className="space-y-4">
              {[
                { label: "Bitcoin", sym: "BTC", time: "~10–30 min", fee: "0.03%" },
                { label: "Ethereum", sym: "ETH", time: "~3–5 min", fee: "0.2%" },
                { label: "USDT ERC-20", sym: "USDT", time: "~5 min", fee: "$2 flat" },
                { label: "USDC ERC-20", sym: "USDC", time: "~5 min", fee: "$2 flat" },
                { label: "Litecoin", sym: "LTC", time: "~2 min", fee: "0.1%" },
                { label: "Solana", sym: "SOL", time: "~1 min", fee: "0.1%" },
                { label: "BNB", sym: "BNB", time: "~3 min", fee: "0.1%" },
              ].map((n, i, arr) => (
                <div key={n.sym}>
                  <div className="flex items-center gap-2.5">
                    <img src={CRYPTO_LOGOS[n.sym]} alt={n.sym} className="w-5 h-5 rounded-full shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className={cn("text-[10px] font-mono font-bold", CRYPTO_COLOR[n.sym])}>{n.sym}</p>
                        <p className="text-[9px] font-mono text-white/40">{n.time}</p>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-[9px] text-white/20 font-mono">{n.label}</p>
                        <p className="text-[9px] font-mono text-white/20">fee: {n.fee}</p>
                      </div>
                    </div>
                  </div>
                  {i < arr.length - 1 && <div className="h-px bg-white/[0.05] mt-4" />}
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-5">
            <p className="text-[9px] font-mono tracking-[0.25em] text-white/30 uppercase mb-4">Process</p>
            <div className="space-y-3">
              {["Submit request", "Team reviews 24h", "Funds sent to wallet", "TX hash provided"].map((step, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 text-[9px] font-mono text-primary/60 font-bold">
                    {i + 1}
                  </div>
                  <p className="text-[10px] text-white/30 leading-relaxed pt-0.5">{step}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {confirmData && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => !requestCashOut.isPending && setConfirmData(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-[2px]" />
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.22 }}
              className="relative w-full max-w-md z-10 glass-modal"
            >
              <div className="p-7 space-y-5">
                <div className="flex items-start justify-between">
                  <div>
                    <RL>Confirm Withdrawal</RL>
                    <p className="text-white font-bold text-lg mt-1">Review Before Submitting</p>
                  </div>
                  <button onClick={() => setConfirmData(null)} disabled={requestCashOut.isPending}
                    className="btn-glass w-8 h-8 flex items-center justify-center rounded-xl text-white/40 hover:text-white">
                    <X size={14} />
                  </button>
                </div>

                <div className="stat-card rounded-xl overflow-hidden">
                  {[
                    { label: "Amount", value: formatCurrency(confirmData.amount) },
                    { label: "Cryptocurrency", value: confirmData.method },
                    { label: "Wallet", value: `${confirmData.wallet.substring(0, 10)}...${confirmData.wallet.slice(-6)}`, mono: true },
                    { label: "Network Fee", value: `−${formatCurrency(calcNetworkFee(confirmData.amount, confirmData.method))}` },
                    { label: "You Receive", value: formatCurrency(Math.max(0, confirmData.amount - calcNetworkFee(confirmData.amount, confirmData.method))), highlight: true },
                  ].map((row, i, arr) => (
                    <div key={row.label}>
                      <div className="flex items-center justify-between px-5 py-3.5">
                        <RL>{row.label}</RL>
                        <span className={cn("font-mono font-bold text-sm",
                          row.highlight ? "text-primary text-xl" : row.mono ? "text-white/40 text-xs" : "text-white/80"
                        )}>{row.value}</span>
                      </div>
                      {i < arr.length - 1 && <div className="h-px bg-white/[0.05]" />}
                    </div>
                  ))}
                </div>

                <div className="flex items-start gap-2.5 p-3.5 rounded-xl border border-yellow-500/20 bg-yellow-500/[0.04]">
                  <AlertTriangle size={12} className="text-yellow-400 mt-0.5 shrink-0" />
                  <p className="text-[10px] text-yellow-400/70 font-mono leading-relaxed">Verify wallet address — crypto transactions are irreversible.</p>
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setConfirmData(null)} disabled={requestCashOut.isPending}
                    className="btn-glass flex-1 py-3 text-xs font-mono rounded-xl disabled:opacity-30">
                    Cancel
                  </button>
                  <button onClick={confirmSubmit} disabled={requestCashOut.isPending}
                    className="flex-1 py-3 text-xs font-mono btn-pill rounded-xl disabled:opacity-50 flex items-center justify-center gap-2">
                    {requestCashOut.isPending ? <><Loader2 size={13} className="animate-spin" /> Submitting...</> : "Confirm & Submit"}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
