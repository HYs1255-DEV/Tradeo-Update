import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDeposits, useRequestDeposit, useDashboardStats } from "@/hooks/use-dashboard-data";
import { CustomSelect, type SelectOption } from "@/components/ui/custom-select";
import { formatCurrency, cn } from "@/lib/utils";
import { CheckCircle2, Copy, Check, Loader2, X, AlertTriangle, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const RL = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[9px] font-mono tracking-[0.28em] text-white/25 uppercase select-none">{children}</p>
);
const rise = (d = 0) => ({
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as any, delay: d } },
});

const CRYPTO_LOGOS: Record<string, string> = {
  BTC: "/crypto-btc.png", ETH: "/crypto-eth.png", LTC: "/crypto-ltc.png",
  USDT: "/crypto-usdt.png", SOL: "/crypto-sol.png", BNB: "/crypto-bnb.png", USDC: "/crypto-usdc.png",
};

const CRYPTO_OPTIONS: SelectOption[] = [
  { value: "BTC", label: "Bitcoin", sublabel: "BTC", icon: <img src="/crypto-btc.png" alt="BTC" className="w-5 h-5 rounded-full" /> },
  { value: "ETH", label: "Ethereum", sublabel: "ERC-20", icon: <img src="/crypto-eth.png" alt="ETH" className="w-5 h-5 rounded-full" /> },
  { value: "USDT", label: "Tether", sublabel: "ERC-20", icon: <img src="/crypto-usdt.png" alt="USDT" className="w-5 h-5 rounded-full" /> },
  { value: "USDC", label: "USD Coin", sublabel: "ERC-20", icon: <img src="/crypto-usdc.png" alt="USDC" className="w-5 h-5 rounded-full" /> },
  { value: "LTC", label: "Litecoin", sublabel: "LTC", icon: <img src="/crypto-ltc.png" alt="LTC" className="w-5 h-5 rounded-full" /> },
  { value: "SOL", label: "Solana", sublabel: "SOL", icon: <img src="/crypto-sol.png" alt="SOL" className="w-5 h-5 rounded-full" /> },
  { value: "BNB", label: "BNB", sublabel: "BEP-20", icon: <img src="/crypto-bnb.png" alt="BNB" className="w-5 h-5 rounded-full" /> },
];

const STATUS_STYLE: Record<string, string> = {
  Pending: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
  Approved: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
  Rejected: "text-red-400 bg-red-400/10 border-red-400/20",
};

export default function Deposit() {
  const { data: stats } = useDashboardStats();
  const { data } = useDeposits();
  const requestDeposit = useRequestDeposit();
  const { toast } = useToast();

  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("BTC");
  const [txHash, setTxHash] = useState("");
  const [step, setStep] = useState<"form" | "address" | "success">("form");
  const [copied, setCopied] = useState("");

  const deposits = data?.deposits ?? [];
  const addresses = data?.paymentAddresses ?? [];

  const parsed = parseFloat(amount);
  const valid = !isNaN(parsed) && parsed >= 50;

  const selectedAddress = addresses.find((a: any) => a.method === method);

  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(""), 2000);
  };

  const handleNext = () => {
    if (!valid) return;
    setStep("address");
  };

  const handleSubmit = () => {
    requestDeposit.mutate({ amount: parsed, method, txHash: txHash || undefined }, {
      onSuccess: () => {
        setStep("success");
        toast({ title: "Deposit request submitted" });
      },
      onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
    });
  };

  const handleReset = () => {
    setAmount("");
    setMethod("BTC");
    setTxHash("");
    setStep("form");
  };

  const pendingDeposits = deposits.filter((d: any) => d.status === "Pending");
  const totalDeposited = deposits.filter((d: any) => d.status === "Approved").reduce((s: number, d: any) => s + d.amount, 0);

  return (
    <motion.div initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }} className="pb-16">

      <motion.div variants={rise(0)} className="mb-8">
        <RL>Fund Account</RL>
        <h1 className="text-4xl font-bold text-white tracking-tight mt-1.5">Deposit</h1>
      </motion.div>

      <motion.div variants={rise(0.04)} className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
        {[
          { label: "Current Balance", color: "text-primary", value: formatCurrency(stats?.availableBalance ?? 0) },
          { label: "Locked", color: "text-white/80", value: formatCurrency(stats?.lockedBalance ?? 0) },
          { label: "Pending Deposits", color: "text-yellow-400", value: String(pendingDeposits.length) },
          { label: "Total Deposited", color: "text-emerald-400", value: formatCurrency(totalDeposited) },
        ].map(m => (
          <div key={m.label} className="stat-card p-5">
            <RL>{m.label}</RL>
            <p className={cn("text-xl font-mono font-bold tabular-nums mt-2", m.color)}>{m.value}</p>
          </div>
        ))}
      </motion.div>

      <motion.div variants={rise(0.08)} className="flex gap-6 items-start">

        <div className="flex-1 min-w-0 glass-card p-7">
          <AnimatePresence mode="wait">

            {step === "success" && (
              <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-5 py-8 text-center">
                <div className="w-16 h-16 rounded-2xl bg-emerald-400/10 border border-emerald-400/25 flex items-center justify-center"
                  style={{ boxShadow: "0 0 40px rgba(52,211,153,0.12)" }}>
                  <CheckCircle2 size={28} className="text-emerald-400" />
                </div>
                <div>
                  <p className="text-white font-bold text-lg tracking-tight">Deposit Request Submitted</p>
                  <p className="text-[10px] font-mono text-white/30 mt-1">{formatCurrency(parsed)} via {method}</p>
                </div>
                <p className="text-[11px] text-white/25 leading-relaxed max-w-xs font-mono">
                  Your deposit is pending admin review. Funds will be credited to your balance once confirmed.
                </p>
                <button onClick={handleReset} className="btn-pill w-full max-w-xs py-3 text-sm font-mono font-bold mt-2">New Deposit</button>
              </motion.div>
            )}

            {step === "address" && (
              <motion.div key="address" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                className="space-y-5">
                <div className="flex items-start justify-between">
                  <div>
                    <RL>Step 2 of 2</RL>
                    <p className="text-white font-bold text-lg mt-1">Send Payment</p>
                  </div>
                  <button onClick={() => setStep("form")} className="btn-glass w-8 h-8 flex items-center justify-center rounded-xl text-white/40 hover:text-white">
                    <X size={14} />
                  </button>
                </div>

                <div className="stat-card p-5 space-y-1">
                  <div className="flex items-center justify-between">
                    <RL>Amount</RL>
                    <span className="text-xl font-mono font-bold text-primary">{formatCurrency(parsed)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <RL>Cryptocurrency</RL>
                    <div className="flex items-center gap-2">
                      {CRYPTO_LOGOS[method] && <img src={CRYPTO_LOGOS[method]} alt={method} className="w-4 h-4 rounded-full" />}
                      <span className="text-sm font-mono font-bold text-white/70">{method}</span>
                    </div>
                  </div>
                </div>

                {selectedAddress && (
                  <div className="glass-card rounded-xl p-5 space-y-3">
                    <div className="flex items-center gap-2.5">
                      <img src={selectedAddress.logo} alt={method} className="w-6 h-6 rounded-full" />
                      <p className="text-sm font-bold text-white font-mono">{selectedAddress.network}</p>
                    </div>
                    <div className="relative">
                      <p className="text-[11px] text-white/40 font-mono break-all pr-10 leading-relaxed">{selectedAddress.address}</p>
                      <button onClick={() => copy(selectedAddress.address, "addr")}
                        className="absolute right-0 top-0 btn-glass w-8 h-8 flex items-center justify-center rounded-lg">
                        {copied === "addr" ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} className="text-white/30" />}
                      </button>
                    </div>
                  </div>
                )}

                <div>
                  <RL>Transaction Hash (Optional)</RL>
                  <input type="text" value={txHash} onChange={e => setTxHash(e.target.value)}
                    placeholder="Paste your TX hash for faster processing..."
                    className="input-dark mt-2.5" />
                  <p className="text-[9px] text-white/20 font-mono mt-1.5">Providing the TX hash helps us verify your payment faster</p>
                </div>

                <div className="flex items-start gap-2.5 p-3.5 rounded-xl border border-yellow-500/20 bg-yellow-500/[0.04]">
                  <AlertTriangle size={12} className="text-yellow-400 mt-0.5 shrink-0" />
                  <p className="text-[10px] text-yellow-400/70 font-mono leading-relaxed">
                    Send the exact amount to the address above. After sending, click "Confirm Deposit" below.
                  </p>
                </div>

                <div className="flex gap-3 pt-2">
                  <button onClick={() => setStep("form")} className="btn-glass flex-1 py-3 text-xs font-mono rounded-xl">
                    Back
                  </button>
                  <button onClick={handleSubmit} disabled={requestDeposit.isPending}
                    className="flex-1 py-3 text-xs font-mono btn-pill rounded-xl disabled:opacity-50 flex items-center justify-center gap-2">
                    {requestDeposit.isPending ? <><Loader2 size={13} className="animate-spin" /> Submitting...</> : "Confirm Deposit"}
                  </button>
                </div>
              </motion.div>
            )}

            {step === "form" && (
              <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="space-y-6">
                <div>
                  <RL>Step 1 of 2</RL>
                  <p className="text-white font-bold text-lg mt-1">Choose Amount & Method</p>
                </div>

                <div>
                  <RL>Amount (USD)</RL>
                  <div className="relative mt-3">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 font-mono text-lg pointer-events-none">$</span>
                    <input type="number" value={amount} onChange={e => setAmount(e.target.value)}
                      className={cn("input-dark pl-9 text-xl font-bold font-mono", amount && !valid && "border-red-500/50")}
                      placeholder="500" min={50} />
                  </div>
                  {amount && !valid
                    ? <p className="text-red-400 text-[10px] font-mono mt-2">Minimum deposit: $50</p>
                    : <p className="text-[10px] text-white/20 font-mono mt-2">Minimum deposit: $50</p>}
                </div>

                <div>
                  <RL>Cryptocurrency</RL>
                  <div className="mt-3">
                    <CustomSelect id="deposit-method" options={CRYPTO_OPTIONS} value={method}
                      onChange={(v) => setMethod(v)} placeholder="Select crypto..." />
                  </div>
                </div>

                <div className="pt-2">
                  <button onClick={handleNext} disabled={!valid}
                    className="btn-pill w-full py-3 text-sm font-mono font-bold disabled:opacity-40">
                    Continue to Payment
                  </button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        <div className="hidden lg:block w-[260px] shrink-0 space-y-3">

          <div className="glass-card p-5">
            <p className="text-[9px] font-mono tracking-[0.25em] text-white/30 uppercase mb-4">How It Works</p>
            <div className="space-y-3">
              {["Choose amount & crypto", "Send to provided address", "Submit deposit request", "Admin verifies & credits"].map((s, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 text-[9px] font-mono text-primary/60 font-bold">
                    {i + 1}
                  </div>
                  <p className="text-[10px] text-white/30 leading-relaxed pt-0.5">{s}</p>
                </div>
              ))}
            </div>
          </div>

          {deposits.length > 0 && (
            <div className="glass-card p-5">
              <p className="text-[9px] font-mono tracking-[0.25em] text-white/30 uppercase mb-4">Recent Deposits</p>
              <div className="space-y-3">
                {deposits.slice(0, 5).map((d: any) => (
                  <div key={d.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {CRYPTO_LOGOS[d.method] && <img src={CRYPTO_LOGOS[d.method]} alt={d.method} className="w-4 h-4 rounded-full" />}
                      <div>
                        <p className="text-[10px] font-mono font-bold text-white/70">{formatCurrency(d.amount)}</p>
                        <p className="text-[9px] font-mono text-white/20">{d.date}</p>
                      </div>
                    </div>
                    <span className={cn("text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border",
                      STATUS_STYLE[d.status] ?? "text-white/40 bg-white/5 border-white/10")}>
                      {d.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="glass-card p-5">
            <p className="text-[9px] font-mono tracking-[0.25em] text-white/30 uppercase mb-4">Accepted Crypto</p>
            <div className="space-y-3">
              {["BTC", "ETH", "USDT", "USDC", "LTC", "SOL", "BNB"].map((sym, i, arr) => (
                <div key={sym}>
                  <div className="flex items-center gap-2.5">
                    <img src={CRYPTO_LOGOS[sym]} alt={sym} className="w-4 h-4 rounded-full" />
                    <p className="text-[10px] font-mono font-bold text-white/50">{sym}</p>
                  </div>
                  {i < arr.length - 1 && <div className="h-px bg-white/[0.05] mt-3" />}
                </div>
              ))}
            </div>
          </div>
        </div>

      </motion.div>
    </motion.div>
  );
}
