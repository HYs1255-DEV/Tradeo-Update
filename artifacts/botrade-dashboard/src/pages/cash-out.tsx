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
  <p className="text-[9px] font-mono tracking-[0.28em] text-white/20 uppercase select-none">{children}</p>
);
const Hr = ({ className }: { className?: string }) => (
  <div className={cn("w-full h-px bg-white/[0.055]", className)} />
);
const rise = (d = 0) => ({
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as any, delay: d } },
});

const NETWORK_TIMES: Record<string, string> = { BTC: "~10–30 min", ETH: "~3–5 min", LTC: "~2 min", USDT: "~5 min" };

const CRYPTO_OPTIONS: SelectOption[] = [
  { value: "BTC", label: "Bitcoin", sublabel: "BTC · 0.03% fee", icon: <span className="font-bold text-orange-400 text-xs">₿</span> },
  { value: "ETH", label: "Ethereum", sublabel: "ETH · 0.2% fee", icon: <span className="font-bold text-violet-400 text-xs">Ξ</span> },
  { value: "LTC", label: "Litecoin", sublabel: "LTC · 0.1% fee", icon: <span className="font-bold text-gray-300 text-xs">Ł</span> },
  { value: "USDT", label: "Tether", sublabel: "TRC-20 · $2 flat", icon: <span className="font-bold text-emerald-400 text-xs">₮</span> },
];

const CRYPTO_COLOR: Record<string, string> = { BTC: "text-orange-400", ETH: "text-violet-400", LTC: "text-gray-300", USDT: "text-emerald-400" };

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
        setConfirmData(null);
        setIsSuccess(true);
        reset();
        toast({ title: `Withdrawal ${rec?.id ?? ""} Submitted` });
        setTimeout(() => setIsSuccess(false), 5000);
      },
    });
  };

  return (
    <motion.div initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }} className="pb-16">

      {/* Header */}
      <motion.div variants={rise(0)} className="mb-10">
        <RL>Withdrawal</RL>
        <h1 className="text-4xl font-bold text-white tracking-tight mt-1.5">Cash Out</h1>
      </motion.div>

      {/* Top stats strip */}
      <motion.div variants={rise(0.04)}>
        <Hr />
        <div className="grid grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Withdrawable",
              value: formatCurrency(stats?.availableBalance ?? 0),
              color: "text-primary",
              sub: (stats?.lockedBalance ?? 0) > 0 ? `${formatCurrency(stats?.lockedBalance ?? 0)} locked` : undefined,
            },
            { label: "In Processing", value: formatCurrency(pendingTotal), color: "text-white/80" },
            { label: "Total Sent", value: formatCurrency(totalWithdrawn), color: "text-white/80" },
            {
              label: "Last Status",
              value: lastWithdrawal?.status || "—",
              color: lastWithdrawal?.status === "Sent" ? "text-emerald-400" :
                     lastWithdrawal?.status === "Rejected" ? "text-red-400" :
                     lastWithdrawal?.status === "Submitted" ? "text-primary" : "text-yellow-400",
              sub: lastWithdrawal?.id,
            },
          ].map((m, i) => (
            <div key={m.label} className={cn("py-5 px-5", i > 0 && "border-l border-white/[0.055]")}>
              <RL>{m.label}</RL>
              <p className={cn("text-2xl font-mono font-bold tabular-nums mt-1.5", m.color)}>{m.value}</p>
              {m.sub && <p className="text-[9px] font-mono text-white/20 mt-0.5">{m.sub}</p>}
            </div>
          ))}
        </div>
        <Hr />
      </motion.div>

      {/* Main form + sidebar */}
      <motion.div variants={rise(0.08)} className="mt-10 flex gap-8 items-start">
        {/* Form */}
        <div className="flex-1 min-w-0">

          {/* Success overlay */}
          <AnimatePresence>
            {isSuccess && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center gap-4">
                  <div className="w-16 h-16 border border-primary/30 flex items-center justify-center">
                    <CheckCircle2 size={28} className="text-primary" />
                  </div>
                  <p className="text-xl font-bold text-white">Withdrawal Submitted</p>
                  <p className="text-xs text-white/30 font-mono">Pending manual review · 24h processing</p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-0">
            {/* Amount */}
            <div>
              <div className="py-4">
                <RL>Amount (USD)</RL>
                <div className="relative mt-3">
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 text-white/20 font-mono text-lg">$</span>
                  <input
                    type="number" {...register("amount")}
                    className={cn(
                      "w-full bg-transparent border-b pl-6 pr-4 py-2 text-white font-mono text-2xl font-bold focus:outline-none transition-colors",
                      errors.amount ? "border-red-500/50" : "border-white/[0.055] focus:border-primary/50"
                    )}
                    placeholder="500"
                  />
                </div>
                {errors.amount
                  ? <p className="text-red-400 text-[10px] font-mono mt-2">{errors.amount.message}</p>
                  : <p className="text-[10px] text-white/20 font-mono mt-2">Minimum withdrawal: $50</p>}
              </div>
              <Hr />
            </div>

            {/* Crypto */}
            <div>
              <div className="py-4">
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
              <Hr />
            </div>

            {/* Wallet */}
            <div>
              <div className="py-4">
                <RL>Wallet Address</RL>
                <input
                  type="text" {...register("wallet")}
                  placeholder="Paste your crypto wallet address..."
                  className={cn(
                    "w-full bg-transparent border-b py-2 text-white font-mono text-sm focus:outline-none transition-colors mt-3",
                    errors.wallet ? "border-red-500/50" : "border-white/[0.055] focus:border-primary/50"
                  )}
                />
                {errors.wallet
                  ? <p className="text-red-400 text-[10px] font-mono mt-2">{errors.wallet.message}</p>
                  : <p className="text-[10px] text-white/20 font-mono mt-2 flex items-center gap-1.5">
                      <AlertTriangle size={9} className="text-yellow-400/60" />
                      Double-check address — crypto transactions are irreversible
                    </p>}
              </div>
              <Hr />
            </div>

            {/* Fee preview */}
            <AnimatePresence>
              {Number(amountVal) >= 50 && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                  <div className="py-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <RL>Requested</RL>
                      <span className="text-white/60 font-mono text-sm">{formatCurrency(Number(amountVal) || 0)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <RL>Network Fee</RL>
                      <span className="text-white/30 font-mono text-sm">−{formatCurrency(fee)}</span>
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t border-white/[0.055]">
                      <RL>You Receive</RL>
                      <span className="text-primary font-mono font-bold text-lg tabular-nums">{formatCurrency(finalAmount)}</span>
                    </div>
                    <p className="text-[9px] font-mono text-white/20">
                      Est. {NETWORK_TIMES[methodVal] || "~10 min"} · Manual review 24h
                    </p>
                  </div>
                  <Hr />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Notes */}
            <div>
              <div className="py-4">
                <RL>Notes (Optional)</RL>
                <textarea
                  {...register("notes")}
                  rows={2}
                  placeholder="Any specific instructions..."
                  className="w-full bg-transparent border-b border-white/[0.055] py-2 text-white font-mono text-sm focus:outline-none focus:border-primary/50 transition-colors mt-3 resize-none"
                />
              </div>
              <Hr />
            </div>

            {/* Submit */}
            <div className="pt-6">
              <button type="submit"
                className="px-8 py-3 bg-primary hover:bg-primary/90 text-black font-mono font-bold text-sm transition-all">
                Review Withdrawal
              </button>
            </div>
          </form>
        </div>

        {/* Sidebar */}
        <div className="hidden lg:block w-[220px] shrink-0 border border-white/[0.07]">
          <div className="p-4 border-b border-white/[0.055]">
            <RL>Supported Networks</RL>
          </div>
          {[
            { label: "Bitcoin", sym: "BTC", time: "~10–30 min", fee: "0.03%" },
            { label: "Ethereum", sym: "ETH", time: "~3–5 min", fee: "0.2%" },
            { label: "Litecoin", sym: "LTC", time: "~2 min", fee: "0.1%" },
            { label: "USDT TRC-20", sym: "USDT", time: "~5 min", fee: "$2 flat" },
          ].map((n, i, arr) => (
            <div key={n.sym}>
              <div className="px-4 py-3 flex items-center justify-between">
                <div>
                  <p className={cn("text-[10px] font-mono font-bold", CRYPTO_COLOR[n.sym])}>{n.sym}</p>
                  <p className="text-[9px] text-white/20 font-mono">{n.label}</p>
                </div>
                <div className="text-right">
                  <p className="text-[9px] font-mono text-white/40">{n.time}</p>
                  <p className="text-[9px] font-mono text-white/20">fee: {n.fee}</p>
                </div>
              </div>
              {i < arr.length - 1 && <Hr />}
            </div>
          ))}

          <Hr />
          <div className="p-4 border-b border-white/[0.055]">
            <RL>Process</RL>
          </div>
          {["Submit request", "Team reviews 24h", "Funds sent to wallet", "TX hash provided"].map((step, i, arr) => (
            <div key={i}>
              <div className="px-4 py-3 flex items-start gap-3">
                <span className="text-[9px] font-mono text-primary/60 font-bold w-4 shrink-0">{i + 1}</span>
                <p className="text-[10px] text-white/25 leading-relaxed">{step}</p>
              </div>
              {i < arr.length - 1 && <Hr />}
            </div>
          ))}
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
              className="relative w-full max-w-md z-10 bg-[#07080D] border border-white/[0.08]"
            >
              <div className="p-6 space-y-5">
                <div className="flex items-start justify-between">
                  <div>
                    <RL>Confirm Withdrawal</RL>
                    <p className="text-white font-bold text-lg mt-1">Review Before Submitting</p>
                  </div>
                  <button onClick={() => setConfirmData(null)} disabled={requestCashOut.isPending}
                    className="text-white/30 hover:text-white transition-colors"><X size={16} /></button>
                </div>
                <Hr />
                {[
                  { label: "Amount", value: formatCurrency(confirmData.amount) },
                  { label: "Cryptocurrency", value: confirmData.method },
                  { label: "Wallet", value: `${confirmData.wallet.substring(0, 10)}...${confirmData.wallet.slice(-6)}`, mono: true },
                  { label: "Network Fee", value: `−${formatCurrency(calcNetworkFee(confirmData.amount, confirmData.method))}` },
                  { label: "You Receive", value: formatCurrency(Math.max(0, confirmData.amount - calcNetworkFee(confirmData.amount, confirmData.method))), highlight: true },
                ].map((row, i, arr) => (
                  <div key={row.label}>
                    <div className="flex items-center justify-between py-1">
                      <RL>{row.label}</RL>
                      <span className={cn("font-mono font-bold text-sm",
                        row.highlight ? "text-primary text-lg" : row.mono ? "text-white/40 text-xs" : "text-white/80"
                      )}>{row.value}</span>
                    </div>
                    {i < arr.length - 1 && <Hr />}
                  </div>
                ))}
                <div className="flex items-start gap-2.5 p-3 border border-yellow-500/20 bg-yellow-500/[0.03]">
                  <AlertTriangle size={12} className="text-yellow-400 mt-0.5 shrink-0" />
                  <p className="text-[10px] text-yellow-400/70 font-mono leading-relaxed">Verify wallet address — crypto transactions are irreversible.</p>
                </div>
                <Hr />
                <div className="flex gap-2">
                  <button onClick={() => setConfirmData(null)} disabled={requestCashOut.isPending}
                    className="flex-1 py-2.5 text-xs font-mono text-white/40 border border-white/[0.07] hover:border-white/20 hover:text-white transition-all disabled:opacity-30">
                    Cancel
                  </button>
                  <button onClick={confirmSubmit} disabled={requestCashOut.isPending}
                    className="flex-1 py-2.5 text-xs font-mono text-black bg-primary hover:bg-primary/90 disabled:opacity-50 transition-all font-bold flex items-center justify-center gap-2">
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
