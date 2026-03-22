import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  useAvailableBots, useBotPortfolio, useBotAccessRequests,
  usePaymentRequests, useSubmitBotRequest, useDuplicateInstance, useDashboardStats,
} from "@/hooks/use-dashboard-data";
import { useMarketWebSocket, type LiveBot } from "@/hooks/use-market-ws";
import { formatCurrency, cn } from "@/lib/utils";
import {
  Lock, CheckCircle2, Bot, X, ChevronRight, ChevronLeft, Copy, Check,
  AlertTriangle, Loader2, Plus, Search, TrendingUp, Zap, Shield,
  Clock, CreditCard, Activity,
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
const RISK_BORDER: Record<string, string> = { Low: "border-emerald-400/20", Medium: "border-yellow-400/20", High: "border-red-400/20" };
const RISK_BG: Record<string, string> = { Low: "bg-emerald-400/[0.08]", Medium: "bg-yellow-400/[0.08]", High: "bg-red-400/[0.08]" };

type BotAccessState = "not_owned" | "pending" | "awaiting_payment" | "owned";

/* ─── Modal Shell ─── */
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

/* ─── Payment Modal ─── */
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
        <button onClick={onClose} className="btn-glass w-full py-2.5 text-xs font-mono rounded-xl">Close</button>
      </div>
    </ModalShell>
  );
}

/* ─── Request Access Modal ─── */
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
          <button onClick={onClose} className="btn-pill w-full py-3 text-sm font-mono font-bold mt-2">Done</button>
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
              {bot.description && <p className="text-[11px] text-white/30 leading-relaxed">{bot.description}</p>}
              <button onClick={() => setStep("capital")} className="btn-pill w-full py-3 text-sm font-mono font-bold flex items-center justify-center gap-2">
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
              <div>
                <RL>Starting Capital</RL>
                <div className="relative mt-2">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 font-mono text-sm pointer-events-none">$</span>
                  <input type="number" value={capital} onChange={e => setCapital(e.target.value)} min={bot.minDeposit} step="100"
                    className="input-dark pl-9" placeholder={`Min. ${formatCurrency(bot.minDeposit)}`} />
                </div>
                {capital && !capitalValid && <p className="text-[10px] text-red-400 font-mono mt-1.5">Min. deposit: {formatCurrency(bot.minDeposit)}</p>}
                {exceeds && <p className="text-[10px] text-red-400 font-mono mt-1.5">Exceeds available balance</p>}
                {capitalValid && !exceeds && <p className="text-[10px] text-emerald-400 font-mono mt-1.5">Capital allocated upon activation</p>}
              </div>
              <div className="flex items-start gap-2 p-3.5 rounded-xl border border-white/[0.06] bg-white/[0.02]">
                <AlertTriangle size={11} className="text-white/30 mt-0.5 shrink-0" />
                <p className="text-[10px] text-white/25 leading-relaxed font-mono">No funds deducted until bot is activated after payment confirmation.</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setStep("details")} className="btn-glass flex-1 py-3 text-sm font-mono rounded-xl flex items-center justify-center gap-1">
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
                <button onClick={() => setStep("capital")} className="btn-glass flex-1 py-3 text-sm font-mono rounded-xl flex items-center justify-center gap-1">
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

/* ─── New Instance Modal ─── */
function NewInstanceModal({ bot, existingInstanceId, balance, onClose }: { bot: any; existingInstanceId: string; balance: number; onClose: () => void }) {
  const [capital, setCapital] = useState("");
  const [done, setDone] = useState(false);
  const { toast } = useToast();
  const duplicate = useDuplicateInstance();

  const minDeposit = bot.minDeposit ?? 100;
  const parsed = parseFloat(capital);
  const valid = !isNaN(parsed) && parsed >= minDeposit;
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
          <button onClick={onClose} className="btn-glass w-8 h-8 flex items-center justify-center rounded-xl text-white/40 hover:text-white"><X size={14} /></button>
        </div>
        <div className="stat-card rounded-xl flex items-center justify-between px-5 py-3.5">
          <RL>Available Balance</RL>
          <span className="text-white font-mono text-sm font-bold">{formatCurrency(balance)}</span>
        </div>
        <div>
          <RL>Capital Allocation</RL>
          <div className="relative mt-2">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 font-mono text-sm pointer-events-none">$</span>
            <input type="number" value={capital} onChange={e => setCapital(e.target.value)} min={minDeposit} step="100"
              className="input-dark pl-9" placeholder={`Min. ${formatCurrency(minDeposit)}`} />
          </div>
          {capital && !valid && <p className="text-[10px] text-red-400 font-mono mt-1.5">Minimum {formatCurrency(minDeposit)}</p>}
          {exceeds && <p className="text-[10px] text-red-400 font-mono mt-1.5">Insufficient balance</p>}
          {valid && !exceeds && <p className="text-[10px] text-emerald-400 font-mono mt-1.5">Deducted from balance immediately</p>}
        </div>
        <div className="flex gap-2">
          <button onClick={onClose} className="btn-glass flex-1 py-2.5 text-xs font-mono rounded-xl">Cancel</button>
          <button disabled={!valid || exceeds || duplicate.isPending}
            onClick={() => duplicate.mutate({ id: existingInstanceId, amount: parsed }, {
              onSuccess: () => setDone(true),
              onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" })
            })}
            className="btn-pill flex-1 py-2.5 text-xs font-mono disabled:opacity-30 flex items-center justify-center gap-2">
            {duplicate.isPending ? <Loader2 size={13} className="animate-spin" /> : <Plus size={13} />}
            Create
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

/* ─── Bot Card ─── */
function BotCard({ bot, accessState, pendingRequest, ownedGroup, balance, liveBot, onRequestAccess, onPaymentDetails, onNewInstance }: {
  bot: any; accessState: BotAccessState; pendingRequest?: any; ownedGroup?: any;
  balance: number; liveBot?: LiveBot; onRequestAccess: () => void; onPaymentDetails: () => void; onNewInstance: () => void;
}) {
  const isOwned = accessState === "owned";
  const isPending = accessState === "pending";
  const isAwaiting = accessState === "awaiting_payment";

  const activeCount = ownedGroup?.instances?.filter((i: any) => i.status === "Active").length ?? 0;

  return (
    <div className={cn(
      "glass-card flex flex-col overflow-hidden transition-all duration-300 card-sweep",
      isOwned && "hover:shadow-[0_12px_48px_rgba(0,0,0,0.65),0_0_0_1px_rgba(52,211,153,0.12)]",
      !isOwned && "hover:shadow-[0_12px_48px_rgba(0,0,0,0.65),0_0_0_1px_rgba(255,255,255,0.08)]"
    )}>
      {/* Card Header */}
      <div className={cn("px-5 pt-5 pb-4", isOwned && "bg-emerald-500/[0.03]")}>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {/* Live pulse for owned */}
            {isOwned ? (
              <div className="relative flex h-2 w-2 shrink-0 mt-0.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-50" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </div>
            ) : (
              <div className="w-2 h-2 rounded-full bg-white/10 shrink-0 mt-0.5" />
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-bold text-white truncate">{bot.name}</p>
                {bot.vipOnly && <Lock size={10} className="text-yellow-400/60 shrink-0" />}
              </div>
              <p className="text-[10px] font-mono text-white/30">{bot.pair}</p>
            </div>
          </div>

          {/* Risk badge */}
          <span className={cn("text-[9px] font-mono font-bold px-2.5 py-1 rounded-full border shrink-0",
            RISK_COLOR[bot.riskLevel], RISK_BG[bot.riskLevel], RISK_BORDER[bot.riskLevel])}>
            {bot.riskLevel}
          </span>
        </div>

        {bot.description && (
          <p className="text-[10px] text-white/25 leading-relaxed line-clamp-2">{bot.description}</p>
        )}

        {liveBot && (
          <div className="mt-3 flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06]">
            <Activity size={9} className="text-primary/60 shrink-0" />
            <span className="text-[9px] font-mono text-white/35 truncate">{liveBot.marketCondition}</span>
            {liveBot.position && (
              <span className={cn(
                "ml-auto text-[8px] font-mono px-1.5 py-0.5 rounded shrink-0 uppercase",
                liveBot.position === "long" ? "bg-emerald-400/10 text-emerald-400/70" : "bg-red-400/10 text-red-400/70"
              )}>
                {liveBot.position}
              </span>
            )}
            <span className={cn(
              "text-[9px] font-mono font-bold tabular-nums shrink-0",
              (liveBot.pnl + liveBot.unrealizedPnl) >= 0 ? "text-emerald-400/60" : "text-red-400/60"
            )}>
              {(liveBot.pnl + liveBot.unrealizedPnl) >= 0 ? "+" : ""}${Math.abs(liveBot.pnl + liveBot.unrealizedPnl).toFixed(2)}
            </span>
          </div>
        )}
      </div>

      {/* Metrics */}
      <div className="border-t border-white/[0.055] grid grid-cols-3">
        {[
          { label: "Avg Return", value: bot.avgMonthlyReturn, color: "text-emerald-400" },
          { label: "Win Rate", value: `${bot.winRate}%`, color: "text-white/70" },
          { label: "Min. Dep.", value: formatCurrency(bot.minDeposit), color: "text-white/50" },
        ].map((m, i) => (
          <div key={m.label} className={cn("px-4 py-3", i > 0 && "border-l border-white/[0.055]")}>
            <RL>{m.label}</RL>
            <p className={cn("text-sm font-mono font-bold mt-1", m.color)}>{m.value}</p>
          </div>
        ))}
      </div>

      {/* Footer: fee + CTA */}
      <div className="border-t border-white/[0.055] px-5 py-4 flex items-center justify-between gap-3 mt-auto">
        <div>
          <p className="text-[10px] font-mono text-white/30">${bot.monthlyPrice}<span className="text-white/15">/mo</span></p>
          {isOwned && (
            <p className="text-[9px] font-mono text-emerald-400/60 mt-0.5">
              {activeCount} instance{activeCount !== 1 ? "s" : ""} active
            </p>
          )}
        </div>

        {isOwned ? (
          <button onClick={onNewInstance}
            className="btn-pill flex items-center gap-1.5 px-4 py-2 text-[10px] font-mono font-bold">
            <Plus size={10} /> Instance
          </button>
        ) : isAwaiting ? (
          <button onClick={onPaymentDetails}
            className="flex items-center gap-1.5 px-4 py-2 text-[10px] font-mono text-yellow-400 border border-yellow-500/25 rounded-xl hover:bg-yellow-500/[0.07] transition-all">
            <CreditCard size={10} /> Pay Now
          </button>
        ) : isPending ? (
          <span className="flex items-center gap-1.5 px-4 py-2 text-[10px] font-mono text-white/25 border border-white/[0.07] rounded-xl">
            <Clock size={10} /> Pending
          </span>
        ) : (
          <button onClick={onRequestAccess}
            className="flex items-center gap-1.5 px-4 py-2 text-[10px] font-mono text-white/50 border border-white/[0.10] rounded-xl hover:border-primary/35 hover:text-primary transition-all">
            Request Access
          </button>
        )}
      </div>
    </div>
  );
}

/* ─── Page ─── */
const BOT_NAME_TO_ENGINE_ID: Record<string, string> = {
  "TitanFlow": "bot-titanflow",
  "NovaGrid X": "bot-novagrid",
  "VoltaEdge": "bot-voltaedge",
  "Apex Sniper": "bot-apex",
  "Orbit Reversal": "bot-orbit",
  "BlackWave VIP": "bot-blackwave",
};

export default function Marketplace() {
  const { data: bots, isLoading: botsLoading } = useAvailableBots();
  const { data: portfolio } = useBotPortfolio();
  const { data: accessRequests } = useBotAccessRequests();
  const { data: paymentRequests } = usePaymentRequests();
  const { data: stats } = useDashboardStats();
  const market = useMarketWebSocket();

  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("All");
  const [accessModal, setAccessModal] = useState<any>(null);
  const [paymentModal, setPaymentModal] = useState<PaymentRequest | null>(null);
  const [instanceModal, setInstanceModal] = useState<any>(null);

  const balance = stats?.availableBalance ?? 0;

  const getAccessState = (bot: any): BotAccessState => {
    // API returns `name` (not `botName`) on the group object
    const owned = portfolio?.find((g: any) => (g.name ?? g.botName) === bot.name);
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[0,1,2,3,4,5].map(i => <div key={i} className="glass-card h-52" />)}
      </div>
    </div>
  );

  return (
    <motion.div initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }} className="pb-16">

      {/* Header */}
      <motion.div variants={rise(0)} className="flex items-end justify-between mb-6">
        <div>
          <RL>Strategy Marketplace</RL>
          <h1 className="text-4xl font-bold text-white tracking-tight mt-1.5">Strategies</h1>
        </div>
        <p className="text-[9px] font-mono text-white/20">{bots?.length ?? 0} available</p>
      </motion.div>

      {market.connected && market.price && (
        <motion.div variants={rise(0.02)} className="glass-card px-5 py-3 flex items-center gap-4 mb-8">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[9px] font-mono text-emerald-400/50 uppercase tracking-wider">Live</span>
          </div>
          <div className="w-px h-4 bg-white/[0.06]" />
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-white/30">BTC/USDT</span>
            <span className="text-sm font-mono font-bold text-white tabular-nums">
              ${market.price.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className={cn(
              "text-[10px] font-mono font-bold tabular-nums",
              market.price.change >= 0 ? "text-emerald-400" : "text-red-400"
            )}>
              {market.price.change >= 0 ? "+" : ""}{(market.price.change * 100).toFixed(3)}%
            </span>
          </div>
          {market.price.event && (
            <>
              <div className="w-px h-4 bg-white/[0.06]" />
              <span className="text-[8px] font-mono px-1.5 py-0.5 bg-yellow-400/10 text-yellow-400/70 border border-yellow-400/15 rounded uppercase tracking-wider">
                <Zap size={7} className="inline mr-0.5" />{market.price.event}
              </span>
            </>
          )}
          <div className="ml-auto flex items-center gap-2">
            <span className="text-[9px] font-mono text-white/15">
              {market.bots.filter(b => b.position !== null).length}/{market.bots.length} bots in position
            </span>
          </div>
        </motion.div>
      )}

      {/* Search + Filters */}
      <motion.div variants={rise(0.04)} className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative max-w-xs">
          <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search strategies..."
            className="input-dark pl-8" />
        </div>
        <div className="flex gap-2">
          {["All", "Low", "Medium", "High"].map(r => (
            <button key={r} onClick={() => setRiskFilter(r)}
              className={cn("chip-filter", riskFilter === r && "chip-active")}>{r}</button>
          ))}
        </div>
      </motion.div>

      {/* Active Strategies */}
      {owned.length > 0 && (
        <motion.div variants={rise(0.06)} className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <RL>Your Active Strategies</RL>
            <div className="flex-1 h-px bg-white/[0.04]" />
            <span className="text-[9px] font-mono text-emerald-400/50">{owned.length} owned</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {owned.map((bot: any) => {
              const accessState = getAccessState(bot);
              // API returns `name` on groups (not `botName`)
              const ownedGroup = portfolio?.find((g: any) => (g.name ?? g.botName) === bot.name);
              const payReq = paymentRequests?.find((p: any) => p.botName === bot.name && p.status === "AwaitingPayment");
              // Pick best reference instance: Active > Paused > Locked > any
              const instances = ownedGroup?.instances ?? [];
              const STATUS_PRIO: Record<string, number> = { Active: 4, Paused: 3, Locked: 2, Closed: 1 };
              const refInstance = [...instances].sort((a, b) =>
                (STATUS_PRIO[b.status] ?? 0) - (STATUS_PRIO[a.status] ?? 0)
              )[0];
              return (
                <BotCard
                  key={bot.id}
                  bot={bot} accessState={accessState} ownedGroup={ownedGroup} balance={balance}
                  liveBot={market.bots.find(lb => lb.id === BOT_NAME_TO_ENGINE_ID[bot.name])}
                  onRequestAccess={() => setAccessModal(bot)}
                  onPaymentDetails={() => payReq && setPaymentModal(payReq)}
                  onNewInstance={() => {
                    if (!refInstance) return;
                    setInstanceModal({ bot, instanceId: refInstance.instanceId });
                  }}
                />
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Available Strategies */}
      {available.length > 0 && (
        <motion.div variants={rise(0.08)}>
          <div className="flex items-center gap-3 mb-4">
            <RL>Available Strategies</RL>
            <div className="flex-1 h-px bg-white/[0.04]" />
            <span className="text-[9px] font-mono text-white/20">{available.length} strategies</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {available.map((bot: any) => {
              const accessState = getAccessState(bot);
              const payReq = paymentRequests?.find((p: any) => p.botName === bot.name && p.status === "AwaitingPayment");
              const ar = accessRequests?.find((r: any) => r.botName === bot.name);
              return (
                <BotCard
                  key={bot.id}
                  bot={bot} accessState={accessState} pendingRequest={ar} balance={balance}
                  liveBot={market.bots.find(lb => lb.id === BOT_NAME_TO_ENGINE_ID[bot.name])}
                  onRequestAccess={() => setAccessModal(bot)}
                  onPaymentDetails={() => payReq && setPaymentModal(payReq)}
                  onNewInstance={() => {}}
                />
              );
            })}
          </div>
        </motion.div>
      )}

      {filtered.length === 0 && (
        <motion.div variants={rise(0.06)} className="glass-card flex flex-col items-center py-24 gap-3">
          <Bot size={28} className="text-white/10" />
          <p className="text-[10px] font-mono text-white/20">No strategies match your filters</p>
        </motion.div>
      )}

      {/* Modals */}
      <AnimatePresence>
        {accessModal && <RequestAccessModal bot={accessModal} balance={balance} onClose={() => setAccessModal(null)} />}
        {paymentModal && <PaymentModal payment={paymentModal} onClose={() => setPaymentModal(null)} />}
        {instanceModal && (
          <NewInstanceModal
            bot={instanceModal.bot}
            existingInstanceId={instanceModal.instanceId}
            balance={balance}
            onClose={() => setInstanceModal(null)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
