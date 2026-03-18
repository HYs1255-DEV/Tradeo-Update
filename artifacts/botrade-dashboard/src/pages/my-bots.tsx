import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useUserBots, useAvailableBots, useSubmitBotRequest } from "@/hooks/use-dashboard-data";
import { Card, Button, Badge } from "@/components/ui/core";
import { formatCurrency, cn } from "@/lib/utils";
import { Activity, X, Info, TrendingUp, Plus, ChevronRight, ChevronLeft, CheckCircle2, Zap, Shield, Clock } from "lucide-react";
import { LineChart, Line, ResponsiveContainer, Tooltip } from "recharts";
import { useToast } from "@/hooks/use-toast";
import type { UserBot, AvailableBot } from "@/lib/fake-data";

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

const RISK_COLOR: Record<string, string> = {
  Low: "text-green-400",
  Medium: "text-yellow-400",
  High: "text-red-400",
};

function BotDetailModal({ bot, onClose }: { bot: UserBot; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto z-10"
      >
        <Card className="p-6 sm:p-8 flex flex-col gap-6">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-display font-bold text-white">{bot.name}</h2>
              <p className="text-muted-foreground mt-1">{bot.pair}</p>
            </div>
            <button onClick={onClose} className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-muted-foreground hover:text-white transition-colors">
              <X size={20} />
            </button>
          </div>

          <div className="flex flex-wrap gap-3">
            <Badge variant={bot.status === "Active" ? "active" : bot.status === "Paused" ? "paused" : "pending"}>
              Status: {bot.status}
            </Badge>
            <Badge variant={bot.riskLevel === "Low" ? "approved" : bot.riskLevel === "Medium" ? "pending" : "rejected"}>
              Risk: {bot.riskLevel}
            </Badge>
          </div>

          {bot.status === "Pending Access" && (
            <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 flex gap-3 text-primary">
              <Info size={20} className="shrink-0" />
              <p className="text-sm">This bot is pending manual review and approval by the Tradeo team. You will be notified once access is granted.</p>
            </div>
          )}

          <div>
            <h3 className="text-lg font-bold text-white mb-2">Strategy</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{bot.strategy}</p>
          </div>

          <div className="grid grid-cols-2 gap-6 bg-white/[0.02] p-4 rounded-xl border border-white/5">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Total Profit</p>
              <p className={cn("text-2xl font-display font-bold", bot.profit > 0 ? "text-success" : "text-white")}>{formatCurrency(bot.profit)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Win Rate</p>
              <p className="text-2xl font-display font-bold text-white">{bot.winRate}%</p>
            </div>
          </div>

          {bot.chartData && bot.chartData.length > 0 && (
            <div>
              <h3 className="text-lg font-bold text-white mb-4">Performance (7 days)</h3>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={bot.chartData}>
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} itemStyle={{ color: '#FF7A00' }} />
                    <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: "hsl(var(--primary))", r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  );
}

function BuyBotModal({ onClose }: { onClose: () => void }) {
  const { data: availableBots } = useAvailableBots();
  const { data: userBots } = useUserBots();
  const submitBotRequest = useSubmitBotRequest();
  const { toast } = useToast();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedBot, setSelectedBot] = useState<AvailableBot | null>(null);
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
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => !submitBotRequest.isPending && onClose()} className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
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
                  <div className={cn("w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 border transition-all", step === s.n ? "bg-primary border-primary text-white" : step > s.n ? "bg-primary/30 border-primary/50 text-primary" : "bg-white/5 border-white/10 text-muted-foreground")}>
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

          {/* Step 1: Select */}
          {step === 1 && (
            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
              {availableBots?.map(bot => {
                const owned = ownedBotNames.has(bot.name);
                return (
                  <button
                    key={bot.id}
                    disabled={owned}
                    onClick={() => !owned && handleSelect(bot)}
                    className={cn(
                      "w-full text-left p-4 rounded-xl border transition-all",
                      owned ? "opacity-40 cursor-not-allowed border-white/5 bg-white/[0.02]" :
                      "border-white/8 bg-white/[0.03] hover:bg-white/[0.06] hover:border-primary/30 cursor-pointer"
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-white">{bot.name}</span>
                          <span className="text-xs text-muted-foreground bg-white/5 px-2 py-0.5 rounded-full">{bot.category}</span>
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
            </div>
          )}

          {/* Step 2: Summary */}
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
                <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>
                  <ChevronLeft size={16} className="mr-1" /> Back
                </Button>
                <Button className="flex-1" onClick={() => setStep(3)}>
                  Continue <ChevronRight size={16} className="ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Confirm */}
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
                Your request for <span className="text-white font-semibold">{selectedBot?.name}</span> is now pending approval. You'll receive a notification once it's reviewed.
              </p>
              <Badge variant="pending" className="mt-4">Status: Pending Approval</Badge>
              <Button className="mt-6" onClick={onClose}>Done</Button>
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  );
}

export default function MyBots() {
  const { data: bots, isLoading } = useUserBots();
  const [selectedBot, setSelectedBot] = useState<UserBot | null>(null);
  const [showBuyModal, setShowBuyModal] = useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">My Bots</h1>
          <p className="text-muted-foreground mt-1">Manage and monitor your active trading bots.</p>
        </div>
        <Button onClick={() => setShowBuyModal(true)}>
          <Plus size={16} className="mr-1.5" /> Request Bot
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {bots?.map((bot) => (
          <motion.div key={bot.id} variants={itemVariants}>
            <Card className="p-6 flex flex-col group hover:border-white/10 transition-colors">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-white group-hover:text-primary transition-colors">{bot.name}</h3>
                  <p className="text-sm text-muted-foreground font-medium">{bot.pair}</p>
                </div>
                <Badge variant={bot.status === "Active" ? "active" : bot.status === "Paused" ? "paused" : "pending"}>
                  {bot.status === "Active" && <Activity size={12} className="mr-1.5" />}
                  {bot.status === "Pending Access" && <Info size={12} className="mr-1.5" />}
                  {bot.status}
                </Badge>
              </div>

              <div className="grid grid-cols-3 gap-4 mt-2 mb-6">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Profit</p>
                  <p className={cn("text-lg font-bold", bot.profit > 0 ? "text-success" : "text-white")}>{formatCurrency(bot.profit)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Win Rate</p>
                  <p className="text-lg font-bold text-white">{bot.winRate > 0 ? `${bot.winRate}%` : "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Risk</p>
                  <p className={cn("text-sm font-bold", RISK_COLOR[bot.riskLevel])}>{bot.riskLevel}</p>
                </div>
              </div>

              {bot.chartData && bot.chartData.length > 0 && (
                <div className="h-20 mb-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={bot.chartData}>
                      <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={1.5} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}

              <div className="mt-auto pt-4 border-t border-white/5">
                <Button variant="outline" className="w-full" onClick={() => setSelectedBot(bot)}>
                  View Details
                </Button>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {selectedBot && <BotDetailModal bot={selectedBot} onClose={() => setSelectedBot(null)} />}
        {showBuyModal && <BuyBotModal onClose={() => setShowBuyModal(false)} />}
      </AnimatePresence>
    </motion.div>
  );
}
