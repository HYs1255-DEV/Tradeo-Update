import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  useAvailableBots, useBotPortfolio, useBotAccessRequests,
  usePaymentRequests, useSubmitBotRequest, useDuplicateInstance, useDashboardStats,
} from "@/hooks/use-dashboard-data";
import { Card, Button, Badge } from "@/components/ui/core";
import { formatCurrency, cn } from "@/lib/utils";
import {
  Store, Lock, TrendingUp, Zap, Shield, Clock, CheckCircle2, Bot,
  X, ChevronRight, ChevronLeft, Copy, Check, CreditCard, AlertTriangle,
  DollarSign, Layers, Loader2, Plus, Search, SlidersHorizontal, Star,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { PaymentRequest } from "@/lib/fake-data";

const cv = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const iv = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 26 } } };

const RISK_COLOR: Record<string, string> = { Low: "text-green-400", Medium: "text-yellow-400", High: "text-red-400" };
const RISK_BG: Record<string, string> = { Low: "bg-green-500/10 border-green-500/20", Medium: "bg-yellow-500/10 border-yellow-500/20", High: "bg-red-500/10 border-red-500/20" };

type BotAccessState = "not_owned" | "pending" | "awaiting_payment" | "owned";

// ─── Payment Instructions Modal ───────────────────────────────────────────────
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
        initial={{ opacity: 0, scale: 0.96, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }}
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
            {[
              { label: "Request ID", value: payment.id },
              { label: "Valid Until", value: payment.expiryDate },
            ].map(f => (
              <div key={f.label} className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-3">
                <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wider mb-0.5">{f.label}</p>
                <p className="font-bold text-white font-mono text-xs">{f.value}</p>
              </div>
            ))}
          </div>
          {payment.adminNote && (
            <div className="bg-yellow-500/[0.06] border border-yellow-500/20 rounded-xl p-3 flex gap-2">
              <AlertTriangle size={13} className="text-yellow-400 shrink-0 mt-0.5" />
              <p className="text-xs text-yellow-400/90 leading-relaxed">{payment.adminNote}</p>
            </div>
          )}
          <div className="space-y-2">
            {payment.paymentOptions?.map((opt: any, idx: number) => (
              <div key={idx} className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-4">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-bold text-white">{opt.network}</span>
                  <Badge variant="pending" className="text-[10px]">{opt.method}</Badge>
                </div>
                <div className="relative">
                  <p className="text-[11px] text-muted-foreground font-mono break-all pr-8 leading-relaxed">{opt.address}</p>
                  <button
                    onClick={() => copy(opt.address, opt.method)}
                    className="absolute right-0 top-0 p-1 rounded-md text-muted-foreground hover:text-primary transition-colors"
                  >
                    {copied === opt.method ? <Check size={13} className="text-green-400" /> : <Copy size={13} />}
                  </button>
                </div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-muted-foreground/50 text-center leading-relaxed">
            Send the exact monthly subscription fee. Admin will confirm your payment and activate the bot.
          </p>
          <Button variant="outline" onClick={onClose}>Close</Button>
        </Card>
      </motion.div>
    </div>
  );
}

// ─── Access Request Modal ─────────────────────────────────────────────────────
function RequestAccessModal({ bot, balance, onClose }: {
  bot: any;
  balance: number;
  onClose: () => void;
}) {
  const [step, setStep] = useState<"details" | "capital" | "confirm" | "submitted">("details");
  const [capital, setCapital] = useState("");
  const { toast } = useToast();
  const submit = useSubmitBotRequest();

  const parsedCapital = parseFloat(capital);
  const capitalValid = !isNaN(parsedCapital) && parsedCapital >= bot.minDeposit;
  const capitalExceedsBalance = capitalValid && parsedCapital > balance;

  const handleSubmit = () => {
    submit.mutate(
      { botName: bot.name, requestType: "access", capitalAmount: parsedCapital } as any,
      {
        onSuccess: () => setStep("submitted"),
        onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={step !== "submitted" ? onClose : undefined} className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }}
        transition={{ type: "spring", stiffness: 360, damping: 28 }}
        className="relative w-full max-w-md z-10"
      >
        <Card className="p-6 flex flex-col gap-5">
          {step !== "submitted" && (
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                  <Bot size={18} className="text-primary" />
                </div>
                <div>
                  <h2 className="font-bold text-white">Request Access</h2>
                  <p className="text-xs text-muted-foreground">{bot.name} · {bot.pair}</p>
                </div>
              </div>
              <button onClick={onClose} className="p-1.5 rounded-full text-muted-foreground hover:text-white hover:bg-white/5"><X size={18} /></button>
            </div>
          )}

          <AnimatePresence mode="wait">
            {step === "details" && (
              <motion.div key="details" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} className="flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: "Pair", value: bot.pair },
                    { label: "Risk Level", value: bot.riskLevel, color: RISK_COLOR[bot.riskLevel] },
                    { label: "Monthly Price", value: `$${bot.monthlyPrice}/mo` },
                    { label: "Min. Deposit", value: formatCurrency(bot.minDeposit) },
                    { label: "Avg. Return", value: bot.avgMonthlyReturn },
                    { label: "Win Rate Ref.", value: `${bot.winRate}%` },
                  ].map(f => (
                    <div key={f.label} className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-3">
                      <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wider mb-0.5">{f.label}</p>
                      <p className={cn("text-sm font-bold", f.color ?? "text-white")}>{f.value}</p>
                    </div>
                  ))}
                </div>
                {bot.description && (
                  <p className="text-xs text-muted-foreground leading-relaxed">{bot.description}</p>
                )}
                <Button onClick={() => setStep("capital")} className="w-full">
                  Continue <ChevronRight size={14} className="ml-1.5" />
                </Button>
              </motion.div>
            )}

            {step === "capital" && (
              <motion.div key="capital" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} className="flex flex-col gap-4">
                <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Your available balance</span>
                  <span className={cn("text-sm font-bold", balance > 0 ? "text-white" : "text-red-400")}>{formatCurrency(balance)}</span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-muted-foreground">Starting capital allocation</label>
                  <div className="relative">
                    <DollarSign size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="number" value={capital} onChange={e => setCapital(e.target.value)}
                      min={bot.minDeposit} step="100"
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl pl-8 pr-4 py-3 text-white text-sm focus:outline-none focus:border-primary/40 transition-all"
                      placeholder={`Min. ${formatCurrency(bot.minDeposit)}`}
                    />
                  </div>
                  {capital && !capitalValid && <p className="text-xs text-red-400">Minimum deposit is {formatCurrency(bot.minDeposit)}</p>}
                  {capitalExceedsBalance && <p className="text-xs text-red-400">Insufficient balance. Available: {formatCurrency(balance)}</p>}
                  {capitalValid && !capitalExceedsBalance && <p className="text-xs text-green-400">Capital will be allocated upon activation</p>}
                </div>
                <div className="bg-blue-500/[0.06] border border-blue-500/20 rounded-xl p-3 flex gap-2">
                  <AlertTriangle size={13} className="text-blue-400 shrink-0 mt-0.5" />
                  <p className="text-xs text-blue-400/90 leading-relaxed">Capital is deducted from your balance only after payment is confirmed and the bot instance is activated.</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1" onClick={() => setStep("details")}>
                    <ChevronLeft size={14} className="mr-1" /> Back
                  </Button>
                  <Button className="flex-1" disabled={!capitalValid || capitalExceedsBalance} onClick={() => setStep("confirm")}>
                    Continue <ChevronRight size={14} className="ml-1.5" />
                  </Button>
                </div>
              </motion.div>
            )}

            {step === "confirm" && (
              <motion.div key="confirm" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} className="flex flex-col gap-4">
                <div className="space-y-2">
                  {[
                    { label: "Strategy", value: bot.name },
                    { label: "Pair", value: bot.pair },
                    { label: "Risk Level", value: bot.riskLevel, color: RISK_COLOR[bot.riskLevel] },
                    { label: "Capital", value: formatCurrency(parsedCapital) },
                    { label: "Monthly Subscription", value: `$${bot.monthlyPrice}/mo` },
                  ].map(f => (
                    <div key={f.label} className="flex items-center justify-between py-2 border-b border-white/[0.04] text-sm">
                      <span className="text-muted-foreground">{f.label}</span>
                      <span className={cn("font-semibold", f.color ?? "text-white")}>{f.value}</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground/70 leading-relaxed">
                  Your request will be reviewed by an admin. You'll receive payment instructions once approved. No funds are deducted until the bot is activated.
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1" onClick={() => setStep("capital")}>
                    <ChevronLeft size={14} className="mr-1" /> Back
                  </Button>
                  <Button className="flex-1" onClick={handleSubmit} disabled={submit.isPending}>
                    {submit.isPending ? <Loader2 size={14} className="mr-1.5 animate-spin" /> : <CheckCircle2 size={14} className="mr-1.5" />}
                    Submit Request
                  </Button>
                </div>
              </motion.div>
            )}

            {step === "submitted" && (
              <motion.div key="done" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center gap-4 py-4 text-center">
                <div className="w-14 h-14 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center">
                  <CheckCircle2 size={26} className="text-green-400" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg">Request Submitted</h3>
                  <p className="text-sm text-muted-foreground mt-1">Your request for {bot.name} has been received. You'll be notified when it's reviewed.</p>
                </div>
                <Button className="w-full" onClick={onClose}>Done</Button>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </motion.div>
    </div>
  );
}

// ─── New Instance Modal ───────────────────────────────────────────────────────
function NewInstanceModal({ bot, existingGroupId, existingInstanceId, balance, onClose }: {
  bot: any; existingGroupId: string; existingInstanceId: string; balance: number; onClose: () => void;
}) {
  const [capital, setCapital] = useState("");
  const [done, setDone] = useState(false);
  const { toast } = useToast();
  const duplicate = useDuplicateInstance();

  const parsedCapital = parseFloat(capital);
  const capitalValid = !isNaN(parsedCapital) && parsedCapital >= 100;
  const exceedsBalance = capitalValid && parsedCapital > balance;

  const handleCreate = () => {
    duplicate.mutate(
      { id: existingInstanceId, amount: parsedCapital },
      {
        onSuccess: () => setDone(true),
        onError: (err: any) => toast({ title: "Error", description: err.message, variant: "destructive" }),
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={!done ? onClose : undefined} className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
      <motion.div initial={{ opacity: 0, scale: 0.96, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ type: "spring", stiffness: 360, damping: 28 }} className="relative w-full max-w-sm z-10">
        <Card className="p-6 flex flex-col gap-5">
          {done ? (
            <div className="flex flex-col items-center gap-4 py-4 text-center">
              <div className="w-14 h-14 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center">
                <CheckCircle2 size={26} className="text-green-400" />
              </div>
              <div>
                <h3 className="font-bold text-white text-lg">Instance Created</h3>
                <p className="text-sm text-muted-foreground mt-1">New {bot.name} instance is now active.</p>
              </div>
              <Button className="w-full" onClick={onClose}>Done</Button>
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-bold text-white">New Instance</h2>
                  <p className="text-xs text-muted-foreground">{bot.name} · {bot.pair}</p>
                </div>
                <button onClick={onClose} className="p-1.5 rounded-full text-muted-foreground hover:text-white hover:bg-white/5"><X size={18} /></button>
              </div>
              <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Available balance</span>
                <span className="font-bold text-white">{formatCurrency(balance)}</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-muted-foreground">Capital for this instance</label>
                <div className="relative">
                  <DollarSign size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="number" value={capital} onChange={e => setCapital(e.target.value)}
                    min={100} step="100"
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl pl-8 pr-4 py-3 text-white text-sm focus:outline-none focus:border-primary/40 transition-all"
                    placeholder="Min. $100"
                  />
                </div>
                {capital && !capitalValid && <p className="text-xs text-red-400">Minimum $100</p>}
                {exceedsBalance && <p className="text-xs text-red-400">Insufficient balance</p>}
                {capitalValid && !exceedsBalance && <p className="text-xs text-green-400">Will deduct {formatCurrency(parsedCapital)} from your balance</p>}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
                <Button className="flex-1" disabled={!capitalValid || exceedsBalance || duplicate.isPending} onClick={handleCreate}>
                  {duplicate.isPending ? <Loader2 size={13} className="mr-1.5 animate-spin" /> : <Plus size={13} className="mr-1.5" />}
                  Create Instance
                </Button>
              </div>
            </>
          )}
        </Card>
      </motion.div>
    </div>
  );
}

// ─── Bot Strategy Card ────────────────────────────────────────────────────────
function BotStrategyCard({ bot, accessState, pendingRequest, ownedGroup, balance, onRequestAccess, onPaymentDetails, onNewInstance }: {
  bot: any;
  accessState: BotAccessState;
  pendingRequest?: any;
  ownedGroup?: any;
  balance: number;
  onRequestAccess: () => void;
  onPaymentDetails: () => void;
  onNewInstance: () => void;
}) {
  const isVip = bot.vipOnly;
  const isOwned = accessState === "owned";
  const isPending = accessState === "pending";
  const isAwaitingPayment = accessState === "awaiting_payment";

  return (
    <Card className={cn(
      "p-5 flex flex-col h-full transition-all duration-200",
      isOwned ? "border-primary/20 bg-primary/[0.02]" : "hover:border-white/12",
      isVip && !isOwned ? "border-yellow-500/20" : ""
    )}>
      {/* Header */}
      <div className="flex items-start gap-3 mb-4">
        <div className={cn(
          "w-10 h-10 rounded-xl border flex items-center justify-center shrink-0",
          isOwned ? "bg-primary/10 border-primary/20" : isVip ? "bg-yellow-500/10 border-yellow-500/20" : "bg-white/[0.04] border-white/[0.07]"
        )}>
          <Bot size={18} className={isOwned ? "text-primary" : isVip ? "text-yellow-400" : "text-muted-foreground"} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-0.5">
            <h3 className="font-bold text-white">{bot.name}</h3>
            {isVip && <span className="text-[9px] font-bold text-yellow-400 uppercase tracking-widest bg-yellow-500/10 border border-yellow-500/20 px-1.5 py-0.5 rounded"><Lock size={7} className="inline mr-0.5 mb-px" />VIP</span>}
          </div>
          <p className="text-xs text-muted-foreground font-mono">{bot.pair}</p>
        </div>
        <span className={cn("text-[10px] font-bold px-2 py-1 rounded-lg border shrink-0", RISK_COLOR[bot.riskLevel], RISK_BG[bot.riskLevel])}>{bot.riskLevel}</span>
      </div>

      {/* Strategy description */}
      {bot.description && (
        <p className="text-xs text-muted-foreground/70 leading-relaxed mb-4 line-clamp-2">{bot.description}</p>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        {[
          { label: "Avg. Return", value: bot.avgMonthlyReturn, icon: <TrendingUp size={10} className="text-green-400" /> },
          { label: "Win Rate Ref.", value: `${bot.winRate}%`, icon: <Zap size={10} className="text-primary" /> },
          { label: "Min. Deposit", value: formatCurrency(bot.minDeposit), icon: <DollarSign size={10} className="text-blue-400" /> },
          { label: "Monthly Fee", value: `$${bot.monthlyPrice}/mo`, icon: <Shield size={10} className="text-muted-foreground" /> },
        ].map(s => (
          <div key={s.label} className="bg-white/[0.02] border border-white/[0.04] rounded-lg p-2.5">
            <div className="flex items-center gap-1 mb-1">{s.icon}<p className="text-[9px] text-muted-foreground/50 uppercase tracking-wider">{s.label}</p></div>
            <p className="text-xs font-bold text-white">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Owned summary if access granted */}
      {isOwned && ownedGroup && (
        <div className="bg-primary/[0.05] border border-primary/10 rounded-xl p-3 mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-60" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-400" />
            </div>
            <span className="text-xs font-semibold text-white">Your Portfolio</span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="text-muted-foreground"><span className="text-white font-bold">{ownedGroup.activeCount}</span> active</span>
            <span className="text-muted-foreground">·</span>
            <span className="text-muted-foreground"><span className="text-white font-bold">{ownedGroup.totalInstances}</span> total</span>
            <span className="text-muted-foreground">·</span>
            <span className={cn("font-bold", ownedGroup.totalRealizedPnl >= 0 ? "text-green-400" : "text-red-400")}>
              {ownedGroup.totalRealizedPnl >= 0 ? "+" : ""}{formatCurrency(ownedGroup.totalRealizedPnl)}
            </span>
          </div>
        </div>
      )}

      {/* Action area */}
      <div className="mt-auto">
        {accessState === "not_owned" && (
          isVip ? (
            <Button variant="outline" className="w-full opacity-60 cursor-not-allowed" disabled>
              <Lock size={12} className="mr-1.5 text-yellow-400" /> VIP Only
            </Button>
          ) : (
            <Button className="w-full" onClick={onRequestAccess}>
              <ChevronRight size={14} className="mr-1" /> Request Access
            </Button>
          )
        )}
        {isPending && (
          <div className="flex items-center gap-2 w-full px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <Clock size={13} className="text-yellow-400 shrink-0" />
            <span className="text-xs text-yellow-400/80">Under review</span>
          </div>
        )}
        {isAwaitingPayment && (
          <Button className="w-full" variant="outline" onClick={onPaymentDetails}>
            <CreditCard size={13} className="mr-1.5" /> View Payment Instructions
          </Button>
        )}
        {isOwned && (
          <Button className="w-full" variant="outline" onClick={onNewInstance} size="sm">
            <Plus size={12} className="mr-1.5" /> Add New Instance
          </Button>
        )}
      </div>
    </Card>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function Marketplace() {
  const { data: bots, isLoading: botsLoading } = useAvailableBots();
  const { data: portfolio } = useBotPortfolio();
  const { data: accessRequests } = useBotAccessRequests();
  const { data: paymentRequests } = usePaymentRequests();
  const { data: stats } = useDashboardStats();

  const [search, setSearch] = useState("");
  const [filterRisk, setFilterRisk] = useState<string>("All");
  const [requestModal, setRequestModal] = useState<any | null>(null);
  const [paymentModal, setPaymentModal] = useState<PaymentRequest | null>(null);
  const [newInstanceModal, setNewInstanceModal] = useState<{ bot: any; group: any } | null>(null);

  const balance = stats?.balance ?? 0;

  // Build access state map from portfolio + requests
  const { accessStateMap, groupMap } = useMemo(() => {
    const gMap: Record<string, any> = {};
    const aMap: Record<string, BotAccessState> = {};

    // Check portfolio for owned instances
    for (const group of portfolio ?? []) {
      gMap[group.name] = group;
      if ((group as any).totalInstances > 0 || group.instances?.length > 0) {
        aMap[group.name] = "owned";
      }
    }

    // Check access requests for pending/awaiting states
    for (const req of accessRequests ?? []) {
      if (aMap[req.botName] === "owned") continue; // already owned, skip
      if (req.status === "AwaitingPayment") aMap[req.botName] = "awaiting_payment";
      else if (req.status === "Pending" && aMap[req.botName] !== "awaiting_payment") {
        aMap[req.botName] = "pending";
      }
    }

    return { accessStateMap: aMap, groupMap: gMap };
  }, [portfolio, accessRequests]);

  // Find payment request for a bot
  const getPaymentRequest = (botName: string) =>
    paymentRequests?.find((p: any) => p.botName === botName && p.status === "AwaitingPayment");

  const filteredBots = useMemo(() => {
    return (bots ?? []).filter(b => {
      const matchSearch = !search || b.name.toLowerCase().includes(search.toLowerCase()) || b.pair.toLowerCase().includes(search.toLowerCase());
      const matchRisk = filterRisk === "All" || b.riskLevel === filterRisk;
      return matchSearch && matchRisk;
    });
  }, [bots, search, filterRisk]);

  const stats_owned = (bots ?? []).filter(b => accessStateMap[b.name] === "owned").length;
  const stats_pending = (bots ?? []).filter(b => accessStateMap[b.name] === "pending" || accessStateMap[b.name] === "awaiting_payment").length;

  if (botsLoading) {
    return (
      <div className="space-y-6 pb-12">
        <div className="skeleton h-8 w-48 rounded" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[0,1,2,3,4,5].map(i => <div key={i} className="skeleton h-80 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <motion.div variants={cv} initial="hidden" animate="show" className="space-y-7 pb-14">
      {/* Header */}
      <motion.div variants={iv} className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">Strategy Marketplace</h1>
          <p className="text-xs text-muted-foreground/50 mt-1 tracking-widest uppercase font-medium">Managed Trading Strategies</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {stats_owned > 0 && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-primary/[0.06] border border-primary/15">
              <CheckCircle2 size={12} className="text-primary" />
              <span className="text-xs text-primary/90 font-semibold">{stats_owned} strategy owned</span>
            </div>
          )}
          {stats_pending > 0 && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-yellow-500/[0.06] border border-yellow-500/20">
              <Clock size={12} className="text-yellow-400" />
              <span className="text-xs text-yellow-400/90 font-semibold">{stats_pending} pending</span>
            </div>
          )}
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div variants={iv} className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-52 max-w-sm">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/50" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search strategies or pairs…"
            className="w-full pl-9 pr-4 py-2.5 bg-white/[0.03] border border-white/[0.07] rounded-xl text-sm text-white placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary/30 transition-all"
          />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={13} className="text-muted-foreground/50" />
          {["All", "Low", "Medium", "High"].map(risk => (
            <button
              key={risk}
              onClick={() => setFilterRisk(risk)}
              className={cn(
                "text-xs font-semibold px-3 py-2 rounded-lg border transition-all",
                filterRisk === risk
                  ? risk === "All" ? "bg-primary/10 border-primary/20 text-primary" : `${RISK_BG[risk]} ${RISK_COLOR[risk]}`
                  : "bg-transparent border-white/[0.07] text-muted-foreground hover:border-white/15 hover:text-white"
              )}
            >
              {risk}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Grid */}
      <motion.div variants={cv} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredBots.map(bot => (
          <motion.div key={bot.id} variants={iv}>
            <BotStrategyCard
              bot={bot}
              accessState={accessStateMap[bot.name] ?? "not_owned"}
              ownedGroup={groupMap[bot.name]}
              balance={balance}
              onRequestAccess={() => setRequestModal(bot)}
              onPaymentDetails={() => {
                const pr = getPaymentRequest(bot.name);
                if (pr) setPaymentModal(pr as any);
              }}
              onNewInstance={() => {
                const group = groupMap[bot.name];
                if (group) setNewInstanceModal({ bot, group });
              }}
            />
          </motion.div>
        ))}
      </motion.div>

      {filteredBots.length === 0 && (
        <motion.div variants={iv} className="flex flex-col items-center gap-3 py-20 text-center">
          <Store size={32} className="text-muted-foreground/20" />
          <p className="text-muted-foreground">No strategies match your search.</p>
          <Button variant="outline" size="sm" onClick={() => { setSearch(""); setFilterRisk("All"); }}>Clear filters</Button>
        </motion.div>
      )}

      {/* Modals */}
      <AnimatePresence>
        {requestModal && (
          <RequestAccessModal key="request" bot={requestModal} balance={balance} onClose={() => setRequestModal(null)} />
        )}
        {paymentModal && (
          <PaymentModal key="payment" payment={paymentModal} onClose={() => setPaymentModal(null)} />
        )}
        {newInstanceModal && (
          <NewInstanceModal
            key="newinstance"
            bot={newInstanceModal.bot}
            existingGroupId={newInstanceModal.group.id}
            existingInstanceId={newInstanceModal.group.instances[0]?.instanceId ?? ""}
            balance={balance}
            onClose={() => setNewInstanceModal(null)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
