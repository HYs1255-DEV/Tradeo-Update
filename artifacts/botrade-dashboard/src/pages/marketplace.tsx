import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  useAvailableBots, useBotPortfolio, useBotAccessRequests,
  usePaymentRequests, useSubmitBotRequest, useDuplicateInstance, useDashboardStats,
} from "@/hooks/use-dashboard-data";
import { formatCurrency, cn } from "@/lib/utils";
import {
  Lock, TrendingUp, Zap, Shield, Clock, CheckCircle2, Bot,
  X, ChevronRight, ChevronLeft, Copy, Check, CreditCard, AlertTriangle,
  DollarSign, Loader2, Plus, Search, Star,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { PaymentRequest } from "@/lib/fake-data";

const RL = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[9px] font-mono tracking-[0.28em] text-white/25 uppercase select-none">{children}</p>
);
const rise = (d = 0) => ({
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as any, delay: d } },
});

const RISK_COLOR: Record<string, string> = { Low: "text-emerald-400", Medium: "text-yellow-400", High: "text-red-400" };
const RISK_BG: Record<string, string> = { Low: "bg-emerald-400/10 border-emerald-400/20", Medium: "bg-yellow-400/10 border-yellow-400/20", High: "bg-red-400/10 border-red-400/20" };

type BotAccessState = "not_owned" | "pending" | "awaiting_payment" | "owned";

/* ── Glass Modal Shell ── */
function ModalShell({ onClose, children, width = "max-w-md" }: { onClose?: () => void; children: React.ReactNode; width?: string }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose} className="absolute inset-0 bg-black/80 backdrop-blur-[2px]" />
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className={cn("relative w-full z-10 glass-modal max-h-[90vh] overflow-y-auto", width)}
      >
        {children}
      </motion.div>
    </div>
  );
}

/* ── Payment Modal ── */
function PaymentModal({ payment, onClose }: { payment: PaymentRequest; onClose: () => void }) {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(key); setTimeout(() => setCopied(null), 2000);
  };
  return (
    <ModalShell onClose={onClose}>
      <div className="p-6 space-y-5">
        <div className="flex items-start justify-between">
          <div>
            <RL>Payment Instructions</RL>
            <p className="text-white font-bold mt-1">{payment.botName}</p>
            <p className="text-[10px] font-mono text-primary mt-0.5">${payment.monthlyPrice}/mo</p>
          </div>
          <button onClick={onClose} className="btn-glass w-8 h-8 flex items-center justify-center rounded-xl text-white/40 hover:text-white">
            <X size={14} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="stat-card rounded-xl p-4">
            <RL>Request ID</RL>
            <p className="text-white font-mono text-xs font-bold mt-2 break-all">{payment.id}</p>
          </div>
          <div className="stat-card rounded-xl p-4">
            <RL>Valid Until</RL>
            <p className="text-white font-mono text-xs font-bold mt-2">{payment.expiryDate}</p>
          </div>
        </div>

        {payment.adminNote && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl border border-yellow-500/20 bg-yellow-500/[0.04]">
            <AlertTriangle size={12} className="text-yellow-400 mt-0.5 shrink-0" />
            <p className="text-[11px] text-yellow-400/80 leading-relaxed">{payment.adminNote}</p>
          </div>
        )}

        <div className="space-y-2">
          {payment.paymentOptions?.map((opt: any, idx: number) => (
            <div key={idx} className="glass-card rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-bold text-white font-mono">{opt.network}</p>
                <span className="text-[9px] font-mono text-primary border border-primary/20 px-2 py-0.5 rounded-full">{opt.method}</span>
              </div>
              <div className="relative">
                <p className="text-[11px] text-white/40 font-mono break-all pr-8 leading-relaxed">{opt.address}</p>
                <button onClick={() => copy(opt.address, opt.method)}
                  className="absolute right-0 top-0 btn-glass w-7 h-7 flex items-center justify-center rounded-lg">
                  {copied === opt.method ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} className="text-white/30" />}
                </button>
              </div>
            </div>
          ))}
        </div>

        <p className="text-[10px] text-white/20 font-mono leading-relaxed text-center">
          Send exact monthly fee · Admin confirms payment · Bot activates
        </p>
        <button onClick={onClose} className="btn-glass w-full py-2.5 text-xs font-mono rounded-xl">
          Close
        </button>
      </div>
    </ModalShell>
  );
}

/* ── Access Request Modal ── */
function RequestAccessModal({ bot, balance, onClose }: { bot: any; balance: number; onClose: () => void }) {
  const [step, setStep] = useState<string>("details");
  const [capital, setCapital] = useState("");
  const { toast } = useToast();
  const submit = useSubmitBotRequest();

  const parsed = parseFloat(capital);
  const capitalValid = !isNaN(parsed) && parsed >= bot.minDeposit;
  const exceeds = capitalValid && parsed > balance;

  const handleSubmit = () =>
    submit.mutate(
      { botName: bot.name, requestType: "access", capitalAmount: parsed } as any,
      { onSuccess: () => setStep("done"), onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }) }
    );

  if (step === "done") {
    return (
      <ModalShell>
        <div className="p-8 flex flex-col items-center gap-5 text-center">
          <div className="w-14 h-14 rounded-full bg-emerald-400/10 border border-emerald-400/25 flex items-center justify-center"
            style={{ boxShadow: "0 0 32px rgba(52,211,153,0.12)" }}>
            <CheckCircle2 size={26} className="text-emerald-400" />
          </div>
          <div>
            <p className="text-white font-bold text-lg">Request Submitted</p>
            <p className="text-xs text-white/30 font-mono mt-1">{bot.name} · Under Review</p>
          </div>
          <p className="text-[11px] text-white/30 leading-relaxed max-w-xs">
            Your request has been received. You'll be notified when reviewed and payment instructions are ready.
          </p>
          <button onClick={onClose} className="btn-pill w-full py-3 text-sm font-mono font-bold mt-2">
            Done
          </button>
        </div>
      </ModalShell>
    );
  }

  return (
    <ModalShell onClose={step !== "done" ? onClose : undefined}>
      <div className="p-6 space-y-5">
        <div className="flex items-start justify-between">
          <div>
            <RL>Request Access</RL>
            <p className="text-white font-bold mt-1">{bot.name}</p>
            <p className="text-[10px] font-mono text-white/30 mt-0.5">{bot.pair}</p>
          </div>
          <button onClick={onClose} className="btn-glass w-8 h-8 flex items-center justify-center rounded-xl text-white/40 hover:text-white">
            <X size={14} />
          </button>
        </div>

        {/* Step indicator */}
        <div className="flex gap-2">
          {["details", "capital", "confirm"].map((s, i) => (
            <div key={s} className={cn("flex-1 h-1 rounded-full transition-all",
              step === s ? "bg-primary" : ["details", "capital", "confirm"].indexOf(step) > i ? "bg-primary/40" : "bg-white/10")} />
          ))}
        </div>

        <AnimatePresence mode="wait">
          {step === "details" && (
            <motion.div key="det" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} className="space-y-4">
              <div className="stat-card rounded-xl overflow-hidden">
                {[
                  { label: "Pair", value: bot.pair },
                  { label: "Risk Level", value: bot.riskLevel, color: RISK_COLOR[bot.riskLevel] },
                  { label: "Monthly Fee", value: `$${bot.monthlyPrice}/mo` },
                  { label: "Min. Deposit", value: formatCurrency(bot.minDeposit) },
                  { label: "Avg. Return", value: bot.avgMonthlyReturn, color: "text-emerald-400" },
                  { label: "Win Rate Ref.", value: `${bot.winRate}%` },
                ].map((f, i, arr) => (
                  <div key={f.label}>
                    <div className="flex items-center justify-between px-5 py-3.5">
                      <RL>{f.label}</RL>
                      <span className={cn("text-sm font-mono font-bold", f.color ?? "text-white/80")}>{f.value}</span>
                    </div>
                    {i < arr.length - 1 && <div className="h-px bg-white/[0.05]" />}
                  </div>
                ))}
              </div>
              {bot.description && (
                <p className="text-[11px] text-white/30 leading-relaxed">{bot.description}</p>
              )}
              <button onClick={() => setStep("capital")}
                className="btn-pill w-full py-3 text-sm font-mono font-bold flex items-center justify-center gap-2">
                Continue <ChevronRight size={13} />
              </button>
            </motion.div>
          )}

          {step === "capital" && (
            <motion.div key="cap" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} className="space-y-4">
              <div className="stat-card rounded-xl flex items-center justify-between px-5 py-3.5">
                <RL>Available Balance</RL>
                <span className={cn("text-sm font-mono font-bold", balance > 0 ? "text-white/80" : "text-red-400")}>{formatCurrency(balance)}</span>
              </div>
              <div className="space-y-2">
                <RL>Starting Capital</RL>
                <div className="relative mt-2">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 font-mono text-sm pointer-events-none">$</span>
                  <input
                    type="number" value={capital} onChange={e => setCapital(e.target.value)}
                    min={bot.minDeposit} step="100"
                    className="input-dark pl-9"
                    placeholder={`Min. ${formatCurrency(bot.minDeposit)}`}
                  />
                </div>
                {capital && !capitalValid && <p className="text-[10px] text-red-400 font-mono">Min. deposit: {formatCurrency(bot.minDeposit)}</p>}
                {exceeds && <p className="text-[10px] text-red-400 font-mono">Exceeds available balance</p>}
                {capitalValid && !exceeds && <p className="text-[10px] text-emerald-400 font-mono">Capital allocated upon activation</p>}
              </div>
              <div className="flex items-start gap-2 p-3.5 rounded-xl border border-white/[0.06] bg-white/[0.02]">
                <AlertTriangle size={11} className="text-white/30 mt-0.5 shrink-0" />
                <p className="text-[10px] text-white/25 leading-relaxed font-mono">No funds deducted until bot is activated after payment confirmation.</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setStep("details")}
                  className="btn-glass flex-1 py-3 text-sm font-mono rounded-xl flex items-center justify-center gap-1">
                  <ChevronLeft size={13} /> Back
                </button>
                <button disabled={!capitalValid || exceeds} onClick={() => setStep("confirm")}
                  className="btn-pill flex-1 py-3 text-sm font-mono disabled:opacity-30 flex items-center justify-center gap-2">
                  Continue <ChevronRight size={13} />
                </button>
              </div>
            </motion.div>
          )}

          {step === "confirm" && (
            <motion.div key="conf" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} className="space-y-4">
              <div className="stat-card rounded-xl overflow-hidden">
                {[
                  { label: "Strategy", value: bot.name },
                  { label: "Pair", value: bot.pair },
                  { label: "Risk Level", value: bot.riskLevel, color: RISK_COLOR[bot.riskLevel] },
                  { label: "Capital", value: formatCurrency(parsed) },
                  { label: "Monthly Fee", value: `$${bot.monthlyPrice}/mo` },
                ].map((f, i, arr) => (
                  <div key={f.label}>
                    <div className="flex items-center justify-between px-5 py-3.5">
                      <RL>{f.label}</RL>
                      <span className={cn("text-sm font-mono font-bold", f.color ?? "text-white/80")}>{f.value}</span>
                    </div>
                    {i < arr.length - 1 && <div className="h-px bg-white/[0.05]" />}
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-white/20 font-mono leading-relaxed text-center">
                Request reviewed by admin · Payment instructions sent upon approval · No funds until activation
              </p>
              <div className="flex gap-2">
                <button onClick={() => setStep("capital")}
                  className="btn-glass flex-1 py-3 text-sm font-mono rounded-xl flex items-center justify-center gap-1">
                  <ChevronLeft size={13} /> Back
                </button>
                <button onClick={handleSubmit} disabled={submit.isPending}
                  className="btn-pill flex-1 py-3 text-sm font-mono disabled:opacity-50 flex items-center justify-center gap-2">
                  {submit.isPending ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle2 size={13} />}
                  Submit
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ModalShell>
  );
}

/* ── New Instance Modal ── */
function NewInstanceModal({ bot, existingInstanceId, balance, onClose }: { bot: any; existingGroupId: string; existingInstanceId: string; balance: number; onClose: () => void }) {
  const [capital, setCapital] = useState("");
  const [done, setDone] = useState(false);
  const { toast } = useToast();
  const duplicate = useDuplicateInstance();

  const parsed = parseFloat(capital);
  const valid = !isNaN(parsed) && parsed >= 100;
  const exceeds = valid && parsed > balance;

  if (done) {
    return (
      <ModalShell>
        <div className="p-8 flex flex-col items-center gap-5 text-center">
          <div className="w-14 h-14 rounded-full bg-emerald-400/10 border border-emerald-400/25 flex items-center justify-center">
            <CheckCircle2 size={26} className="text-emerald-400" />
          </div>
          <div>
            <p className="text-white font-bold">Instance Created</p>
            <p className="text-xs text-white/30 font-mono mt-1">New {bot.name} instance active</p>
          </div>
          <button onClick={onClose} className="btn-pill w-full py-3 text-sm font-mono font-bold mt-2">Done</button>
        </div>
      </ModalShell>
    );
  }

  return (
    <ModalShell onClose={onClose} width="max-w-sm">
      <div className="p-6 space-y-5">
        <div className="flex items-start justify-between">
          <div>
            <RL>New Instance</RL>
            <p className="text-white font-bold mt-1">{bot.name}</p>
            <p className="text-[10px] font-mono text-white/30 mt-0.5">{bot.pair}</p>
          </div>
          <button onClick={onClose} className="btn-glass w-8 h-8 flex items-center justify-center rounded-xl text-white/40 hover:text-white">
            <X size={14} />
          </button>
        </div>

        <div className="stat-card rounded-xl flex items-center justify-between px-5 py-3.5">
          <RL>Available Balance</RL>
          <span className="text-white font-mono text-sm font-bold">{formatCurrency(balance)}</span>
        </div>

        <div className="space-y-2">
          <RL>Capital Allocation</RL>
          <div className="relative mt-2">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 font-mono text-sm pointer-events-none">$</span>
            <input
              type="number" value={capital} onChange={e => setCapital(e.target.value)} min={100} step="100"
              className="input-dark pl-9"
              placeholder="Min. $100"
            />
          </div>
          {capital && !valid && <p className="text-[10px] text-red-400 font-mono">Minimum $100</p>}
          {exceeds && <p className="text-[10px] text-red-400 font-mono">Insufficient balance</p>}
          {valid && !exceeds && <p className="text-[10px] text-emerald-400 font-mono">Deducted from balance immediately</p>}
        </div>

        <div className="flex gap-2">
          <button onClick={onClose} className="btn-glass flex-1 py-2.5 text-xs font-mono rounded-xl">Cancel</button>
          <button disabled={!valid || exceeds || duplicate.isPending}
            onClick={() => duplicate.mutate({ id: existingInstanceId, amount: parsed }, { onSuccess: () => setDone(true), onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }) })}
            className="btn-pill flex-1 py-2.5 text-xs font-mono disabled:opacity-30 flex items-center justify-center gap-2">
            {duplicate.isPending ? <Loader2 size={13} className="animate-spin" /> : <Plus size={13} />}
            Create
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

/* ── Strategy Row ── */
function StrategyRow({ bot, accessState, pendingRequest, ownedGroup, balance, onRequestAccess, onPaymentDetails, onNewInstance, isSelected, onClick }: {
  bot: any; accessState: BotAccessState; pendingRequest?: any; ownedGroup?: any;
  balance: number; onRequestAccess: () => void; onPaymentDetails: () => void;
  onNewInstance: () => void; isSelected: boolean; onClick: () => void;
}) {
  const isOwned = accessState === "owned";
  const isPending = accessState === "pending";
  const isAwaiting = accessState === "awaiting_payment";

  return (
    <div
      onClick={onClick}
      className={cn(
        "flex items-center gap-6 px-5 py-4 cursor-pointer transition-all rounded-xl -mx-1 px-1",
        isSelected ? "bg-primary/[0.04] border border-primary/15" : "hover:bg-white/[0.025] border border-transparent",
        isOwned && "bg-emerald-500/[0.02]"
      )}
    >
      {/* Live indicator */}
      {isOwned && (
        <div className="relative flex h-1.5 w-1.5 shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-50" />
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
        </div>
      )}

      {/* Bot name + pair */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <p className={cn("text-sm font-bold", isOwned ? "text-white" : "text-white/80")}>{bot.name}</p>
          {bot.vipOnly && <Lock size={10} className="text-yellow-400/60" />}
        </div>
        <p className="text-[10px] font-mono text-white/30">{bot.pair}</p>
      </div>

      {/* Risk */}
      <div className="hidden md:block">
        <span className={cn("text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border", RISK_COLOR[bot.riskLevel], RISK_BG[bot.riskLevel])}>
          {bot.riskLevel}
        </span>
      </div>

      {/* Return */}
      <div className="hidden lg:block w-24 text-right">
        <p className="text-[10px] font-mono text-emerald-400 font-bold">{bot.avgMonthlyReturn}</p>
        <p className="text-[9px] font-mono text-white/20">avg return</p>
      </div>

      {/* Min deposit */}
      <div className="hidden lg:block w-24 text-right">
        <p className="text-[10px] font-mono text-white/60 font-bold">{formatCurrency(bot.minDeposit)}</p>
        <p className="text-[9px] font-mono text-white/20">min deposit</p>
      </div>

      {/* Monthly fee */}
      <div className="w-20 text-right">
        <p className="text-[10px] font-mono text-white/60 font-bold">${bot.monthlyPrice}/mo</p>
      </div>

      {/* Action */}
      <div className="w-32 flex justify-end" onClick={e => e.stopPropagation()}>
        {isOwned ? (
          <button onClick={onNewInstance}
            className="text-[10px] font-mono text-primary border border-primary/25 px-3 py-1.5 rounded-lg hover:bg-primary/[0.08] transition-all flex items-center gap-1">
            <Plus size={10} /> Instance
          </button>
        ) : isAwaiting ? (
          <button onClick={onPaymentDetails}
            className="text-[10px] font-mono text-yellow-400 border border-yellow-500/25 px-3 py-1.5 rounded-lg hover:bg-yellow-500/[0.07] transition-all">
            Pay Now
          </button>
        ) : isPending ? (
          <span className="text-[10px] font-mono text-white/30 border border-white/[0.07] px-3 py-1.5 rounded-lg">Pending</span>
        ) : (
          <button onClick={onRequestAccess}
            className="text-[10px] font-mono text-white/60 border border-white/[0.1] px-3 py-1.5 rounded-lg hover:border-primary/35 hover:text-primary transition-all">
            Request
          </button>
        )}
      </div>
    </div>
  );
}

/* ── Page ── */
export default function Marketplace() {
  const { data: bots, isLoading: botsLoading } = useAvailableBots();
  const { data: portfolio } = useBotPortfolio();
  const { data: accessRequests } = useBotAccessRequests();
  const { data: paymentRequests } = usePaymentRequests();
  const { data: stats } = useDashboardStats();

  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("All");
  const [selectedBot, setSelectedBot] = useState<any>(null);
  const [accessModal, setAccessModal] = useState<any>(null);
  const [paymentModal, setPaymentModal] = useState<PaymentRequest | null>(null);
  const [instanceModal, setInstanceModal] = useState<any>(null);

  const balance = stats?.availableBalance ?? 0;

  const getAccessState = (bot: any): BotAccessState => {
    const owned = portfolio?.find((g: any) => g.botName === bot.name);
    if (owned) return "owned";
    const req = accessRequests?.find((r: any) => r.botName === bot.name && r.status !== "Rejected");
    if (!req) return "not_owned";
    if (req.status === "AwaitingPayment") return "awaiting_payment";
    if (req.status === "Approved") return "owned";
    return "pending";
  };

  const filtered = useMemo(() => {
    if (!bots) return [];
    return bots.filter((b: any) => {
      const matchSearch = !search || b.name.toLowerCase().includes(search.toLowerCase()) || b.pair.toLowerCase().includes(search.toLowerCase());
      const matchRisk = riskFilter === "All" || b.riskLevel === riskFilter;
      return matchSearch && matchRisk;
    });
  }, [bots, search, riskFilter]);

  const owned = filtered.filter((b: any) => getAccessState(b) === "owned");
  const available = filtered.filter((b: any) => getAccessState(b) !== "owned");

  if (botsLoading) return (
    <div className="animate-pulse space-y-4 pb-12">
      <div className="glass-card h-12" />
      {[0,1,2,3,4].map(i => <div key={i} className="glass-card h-14" />)}
    </div>
  );

  const selectedBotData = selectedBot ?? (filtered.length > 0 ? filtered[0] : null);

  return (
    <motion.div initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }} className="pb-16">
      {/* Header */}
      <motion.div variants={rise(0)} className="flex items-end justify-between mb-8">
        <div>
          <RL>Strategy Marketplace</RL>
          <h1 className="text-4xl font-bold text-white tracking-tight mt-1.5">Strategies</h1>
        </div>
        <p className="text-[9px] font-mono text-white/20">{bots?.length ?? 0} available</p>
      </motion.div>

      {/* Search + Filters */}
      <motion.div variants={rise(0.04)} className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative max-w-xs">
          <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search strategies..."
            className="input-dark pl-8"
          />
        </div>
        <div className="flex gap-2">
          {["All", "Low", "Medium", "High"].map(r => (
            <button key={r} onClick={() => setRiskFilter(r)}
              className={cn("chip-filter", riskFilter === r && "chip-active")}>
              {r}
            </button>
          ))}
        </div>
      </motion.div>

      <motion.div variants={rise(0.06)} className="flex gap-6">
        {/* Strategy list */}
        <div className="flex-1 min-w-0 space-y-2">
          {/* Table header */}
          <div className="flex items-center gap-6 px-6 py-2">
            <div className="flex-1"><RL>Strategy / Pair</RL></div>
            <div className="hidden md:block"><RL>Risk</RL></div>
            <div className="hidden lg:block w-24 text-right"><RL>Avg Return</RL></div>
            <div className="hidden lg:block w-24 text-right"><RL>Min Deposit</RL></div>
            <div className="w-20 text-right"><RL>Fee</RL></div>
            <div className="w-32" />
          </div>

          {/* Owned strategies */}
          {owned.length > 0 && (
            <div className="glass-card p-4 space-y-1" style={{ borderColor: "rgba(52,211,153,0.12)" }}>
              <div className="flex items-center gap-2 mb-3 px-1">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <RL>Your Active Strategies</RL>
              </div>
              {owned.map((bot: any) => {
                const accessState = getAccessState(bot);
                const ownedGroup = portfolio?.find((g: any) => g.botName === bot.name);
                const payReq = paymentRequests?.find((p: any) => p.botName === bot.name && p.status === "Pending");
                return (
                  <StrategyRow
                    key={bot.id}
                    bot={bot} accessState={accessState} ownedGroup={ownedGroup} balance={balance}
                    isSelected={selectedBotData?.id === bot.id}
                    onClick={() => setSelectedBot(bot)}
                    onRequestAccess={() => setAccessModal(bot)}
                    onPaymentDetails={() => payReq && setPaymentModal(payReq)}
                    onNewInstance={() => {
                      const firstInst = ownedGroup?.instances?.[0];
                      if (firstInst) setInstanceModal({ bot, groupId: ownedGroup?.name ?? bot.name, instanceId: firstInst.instanceId });
                    }}
                  />
                );
              })}
            </div>
          )}

          {/* Available strategies */}
          {available.length > 0 && (
            <div className="glass-card p-4 space-y-1">
              {available.map((bot: any) => {
                const accessState = getAccessState(bot);
                const payReq = paymentRequests?.find((p: any) => p.botName === bot.name && p.status === "Pending");
                const ar = accessRequests?.find((r: any) => r.botName === bot.name);
                return (
                  <StrategyRow
                    key={bot.id}
                    bot={bot} accessState={accessState} pendingRequest={ar} balance={balance}
                    isSelected={selectedBotData?.id === bot.id}
                    onClick={() => setSelectedBot(bot)}
                    onRequestAccess={() => setAccessModal(bot)}
                    onPaymentDetails={() => payReq && setPaymentModal(payReq)}
                    onNewInstance={() => {}}
                  />
                );
              })}
            </div>
          )}

          {filtered.length === 0 && (
            <div className="glass-card flex flex-col items-center py-24 gap-3">
              <Bot size={28} className="text-white/10" />
              <p className="text-[10px] font-mono text-white/20">No strategies match your filters</p>
            </div>
          )}
        </div>

        {/* Selected bot detail panel */}
        {selectedBotData && (
          <div className="hidden lg:block w-[230px] shrink-0">
            <motion.div
              key={selectedBotData.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="sticky top-4 glass-card overflow-hidden"
            >
              <div className="p-5 border-b border-white/[0.055]">
                <RL>{selectedBotData.name}</RL>
                <p className="text-xs font-mono text-white/40 mt-1">{selectedBotData.pair}</p>
              </div>
              <div>
                {[
                  { label: "Risk Level", value: selectedBotData.riskLevel, color: RISK_COLOR[selectedBotData.riskLevel] },
                  { label: "Avg. Return", value: selectedBotData.avgMonthlyReturn, color: "text-emerald-400" },
                  { label: "Win Rate Ref.", value: `${selectedBotData.winRate}%` },
                  { label: "Min. Deposit", value: formatCurrency(selectedBotData.minDeposit) },
                  { label: "Monthly Fee", value: `$${selectedBotData.monthlyPrice}/mo` },
                ].map((m, i, arr) => (
                  <div key={m.label}>
                    <div className="px-5 py-3.5">
                      <RL>{m.label}</RL>
                      <p className={cn("text-sm font-mono font-bold mt-1", m.color ?? "text-white/80")}>{m.value}</p>
                    </div>
                    {i < arr.length - 1 && <div className="h-px bg-white/[0.04]" />}
                  </div>
                ))}
                {selectedBotData.description && (
                  <>
                    <div className="h-px bg-white/[0.04]" />
                    <div className="p-5">
                      <p className="text-[10px] text-white/25 leading-relaxed">{selectedBotData.description}</p>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </motion.div>

      {/* Modals */}
      <AnimatePresence>
        {accessModal && <RequestAccessModal bot={accessModal} balance={balance} onClose={() => setAccessModal(null)} />}
        {paymentModal && <PaymentModal payment={paymentModal} onClose={() => setPaymentModal(null)} />}
        {instanceModal && (
          <NewInstanceModal
            bot={instanceModal.bot} existingGroupId={instanceModal.groupId}
            existingInstanceId={instanceModal.instanceId} balance={balance}
            onClose={() => setInstanceModal(null)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
