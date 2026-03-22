import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAvailableBots, useUserBots, useSubmitBotRequest } from "@/hooks/use-dashboard-data";
import { Card, Button, Badge } from "@/components/ui/core";
import { formatCurrency, cn } from "@/lib/utils";
import {
  X, ChevronRight, ChevronLeft, CheckCircle2, TrendingUp, Zap,
  Shield, Clock, Info, Star, Lock
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { AvailableBot } from "@/lib/fake-data";

const RISK_COLOR: Record<string, string> = {
  Low: "text-green-400",
  Medium: "text-yellow-400",
  High: "text-red-400",
};

const BOT_META: Record<string, { badge?: string; badgeVariant?: string; vipOnly?: boolean; popular?: boolean; recommended?: boolean }> = {
  "TitanFlow": { popular: true, badge: "Most Popular", badgeVariant: "primary" },
  "NovaGrid X": { recommended: true, badge: "Recommended", badgeVariant: "success" },
  "VoltaEdge": {},
  "Apex Sniper": { badge: "High Risk", badgeVariant: "primary" },
  "Orbit Reversal": {},
  "BlackWave VIP": { vipOnly: true, badge: "VIP Only", badgeVariant: "primary" },
};

export function BuyBotModal({
  onClose,
  preselectedBot,
}: {
  onClose: () => void;
  preselectedBot?: AvailableBot | null;
}) {
  const { data: availableBots } = useAvailableBots();
  const { data: userBots } = useUserBots();
  const submitBotRequest = useSubmitBotRequest();
  const { toast } = useToast();

  const [step, setStep] = useState<1 | 2 | 3>(preselectedBot ? 2 : 1);
  const [selectedBot, setSelectedBot] = useState<AvailableBot | null>(preselectedBot || null);
  const [isDone, setIsDone] = useState(false);

  const ownedBotNames = new Set(userBots?.map(b => b.name) || []);

  const handleSelect = (bot: AvailableBot) => {
    setSelectedBot(bot);
    setStep(2);
  };

  const handleConfirm = () => {
    if (!selectedBot) return;
    submitBotRequest.mutate({ botName: selectedBot.name }, {
      onSuccess: () => {
        setStep(3);
        setIsDone(true);
        toast({
          title: "Request Submitted",
          description: `Your request for ${selectedBot.name} is now pending approval.`,
        });
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => !submitBotRequest.isPending && onClose()}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto z-10"
      >
        <Card className="p-6 sm:p-8">
          {/* Step indicator */}
          {!isDone && (
            <div className="flex items-center gap-2 mb-6">
              {[
                { n: 1, label: "Select Bot" },
                { n: 2, label: "Review" },
                { n: 3, label: "Confirm" },
              ].map((s, i) => (
                <div key={s.n} className="flex items-center gap-2 flex-1 min-w-0">
                  <div className={cn(
                    "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 border transition-all",
                    step === s.n ? "bg-primary border-primary text-white" :
                    step > s.n ? "bg-primary/30 border-primary/50 text-primary" :
                    "bg-white/5 border-white/10 text-muted-foreground"
                  )}>
                    {step > s.n ? <CheckCircle2 size={14} /> : s.n}
                  </div>
                  <span className={cn("text-xs font-medium truncate", step === s.n ? "text-white" : "text-muted-foreground")}>{s.label}</span>
                  {i < 2 && <div className={cn("h-px flex-1 mx-1", step > s.n ? "bg-primary/40" : "bg-white/10")} />}
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-display font-bold text-white">
              {step === 1 ? "Select a Trading Bot" : step === 2 ? "Review Your Selection" : isDone ? "Request Submitted" : "Confirm Activation"}
            </h2>
            <button onClick={onClose} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-white transition-colors">
              <X size={18} />
            </button>
          </div>

          {/* Step 1 */}
          {step === 1 && (
            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
              {availableBots?.map(bot => {
                const owned = ownedBotNames.has(bot.name);
                const meta = BOT_META[bot.name] || {};
                return (
                  <button
                    key={bot.id}
                    disabled={owned}
                    onClick={() => !owned && handleSelect(bot)}
                    className={cn(
                      "w-full text-left p-4 rounded-xl border transition-all relative overflow-hidden",
                      owned ? "opacity-40 cursor-not-allowed border-white/5 bg-white/[0.02]" :
                      meta.popular ? "border-primary/30 bg-primary/[0.04] hover:bg-primary/[0.08] cursor-pointer" :
                      "border-white/8 bg-white/[0.03] hover:bg-white/[0.06] hover:border-primary/30 cursor-pointer"
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="font-semibold text-white">{bot.name}</span>
                          <span className="text-xs text-muted-foreground bg-white/5 px-2 py-0.5 rounded-full">{bot.category}</span>
                          {meta.popular && (
                            <span className="text-xs bg-primary/20 text-primary border border-primary/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                              <Star size={9} fill="currentColor" /> Most Popular
                            </span>
                          )}
                          {meta.recommended && (
                            <span className="text-xs bg-green-500/15 text-green-400 border border-green-500/25 px-2 py-0.5 rounded-full">
                              ✓ Recommended
                            </span>
                          )}
                          {meta.vipOnly && (
                            <span className="text-xs bg-yellow-500/10 text-yellow-400 border border-yellow-500/25 px-2 py-0.5 rounded-full flex items-center gap-1">
                              <Lock size={9} /> VIP Only
                            </span>
                          )}
                          {owned && <span className="text-xs text-primary bg-primary/10 px-2 py-0.5 rounded-full">Owned</span>}
                        </div>
                        <p className="text-xs text-muted-foreground">{bot.pair} · {bot.strategy}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-bold text-white">${bot.monthlyPrice}<span className="text-xs text-muted-foreground font-normal">/mo</span></p>
                        <p className={cn("text-xs font-semibold", RISK_COLOR[bot.riskLevel])}>{bot.riskLevel} risk</p>
                      </div>
                    </div>
                    <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                      <span>Win rate: <span className="text-white font-medium">{bot.winRate}%</span></span>
                      <span>Avg return: <span className="text-green-400 font-medium">{bot.avgMonthlyReturn}</span></span>
                    </div>
                  </button>
                );
              })}
              {/* Trust messages */}
              <div className="flex flex-wrap gap-2 pt-2">
                {[
                  "Manual review for every request",
                  "Cancel anytime",
                  "Secure & monitored bots",
                ].map(t => (
                  <span key={t} className="text-xs text-muted-foreground bg-white/[0.03] border border-white/5 px-2.5 py-1 rounded-full flex items-center gap-1">
                    <Shield size={9} className="text-primary" /> {t}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Step 2 */}
          {step === 2 && selectedBot && (
            <div className="space-y-6">
              <div className="bg-white/[0.03] border border-white/8 rounded-xl p-5 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-bold text-white">{selectedBot.name}</h3>
                    <p className="text-sm text-muted-foreground">{selectedBot.pair}</p>
                  </div>
                  <Badge variant={selectedBot.riskLevel === "Low" ? "approved" : selectedBot.riskLevel === "Medium" ? "pending" : "rejected"}>
                    {selectedBot.riskLevel} Risk
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{selectedBot.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: <TrendingUp size={14} className="text-primary" />, label: "Strategy", value: selectedBot.strategy },
                  { icon: <Zap size={14} className="text-yellow-400" />, label: "Avg Monthly Return", value: selectedBot.avgMonthlyReturn },
                  { icon: <Shield size={14} className="text-green-400" />, label: "Win Rate", value: `${selectedBot.winRate}%` },
                  { icon: <Clock size={14} className="text-blue-400" />, label: "Min. Deposit", value: formatCurrency(selectedBot.minDeposit) },
                ].map(r => (
                  <div key={r.label} className="bg-white/[0.03] border border-white/5 rounded-lg p-3">
                    <div className="flex items-center gap-1.5 mb-1">
                      {r.icon}
                      <span className="text-xs text-muted-foreground">{r.label}</span>
                    </div>
                    <p className="text-sm font-semibold text-white">{r.value}</p>
                  </div>
                ))}
              </div>

              <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Monthly subscription</span>
                <span className="text-xl font-display font-bold text-primary">${selectedBot.monthlyPrice}<span className="text-sm font-normal text-muted-foreground">/mo</span></span>
              </div>

              <div className="flex gap-3">
                {!preselectedBot && (
                  <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>
                    <ChevronLeft size={16} className="mr-1" /> Back
                  </Button>
                )}
                <Button className="flex-1" onClick={() => setStep(3)}>
                  Continue <ChevronRight size={16} className="ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 3 */}
          {step === 3 && !isDone && selectedBot && (
            <div className="space-y-6">
              <div className="bg-white/[0.03] border border-white/8 rounded-xl p-5 space-y-2.5 text-sm">
                {[
                  { label: "Bot", value: selectedBot.name },
                  { label: "Pair", value: selectedBot.pair },
                  { label: "Strategy", value: selectedBot.strategy },
                  { label: "Risk Level", value: selectedBot.riskLevel },
                  { label: "Monthly Price", value: `$${selectedBot.monthlyPrice}` },
                  { label: "Avg. Monthly Return", value: selectedBot.avgMonthlyReturn },
                ].map(r => (
                  <div key={r.label} className="flex justify-between py-2 border-b border-white/5 last:border-0">
                    <span className="text-muted-foreground">{r.label}</span>
                    <span className="text-white font-semibold">{r.value}</span>
                  </div>
                ))}
              </div>

              <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 flex gap-3 text-sm text-primary">
                <Info size={16} className="shrink-0 mt-0.5" />
                <p>After submission, your request will be reviewed manually by our team. Access is typically granted within 24 hours.</p>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => setStep(2)} disabled={submitBotRequest.isPending}>
                  <ChevronLeft size={16} className="mr-1" /> Back
                </Button>
                <Button className="flex-1" onClick={handleConfirm} disabled={submitBotRequest.isPending}>
                  {submitBotRequest.isPending ? "Submitting..." : "Confirm Request"}
                </Button>
              </div>
            </div>
          )}

          {/* Done */}
          {isDone && (
            <div className="flex flex-col items-center py-8 text-center">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mb-4"
              >
                <CheckCircle2 className="w-8 h-8 text-primary" />
              </motion.div>
              <h3 className="text-xl font-bold text-white mb-2">Request Submitted!</h3>
              <p className="text-muted-foreground max-w-xs">
                Your request for <span className="text-white font-semibold">{selectedBot?.name}</span> is now pending approval. You'll be notified once it's reviewed.
              </p>
              <Badge variant="pending" className="mt-4">Status: Pending Approval</Badge>
              <div className="flex flex-wrap justify-center gap-2 mt-4">
                {["Manual review", "Within 24h", "Notification sent"].map(t => (
                  <span key={t} className="text-xs text-muted-foreground bg-white/5 border border-white/8 px-2.5 py-1 rounded-full">{t}</span>
                ))}
              </div>
              <Button className="mt-6" onClick={onClose}>Done</Button>
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  );
}
