import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAvailableBots, useUserBots } from "@/hooks/use-dashboard-data";
import { Card, Button, Badge } from "@/components/ui/core";
import { formatCurrency, cn } from "@/lib/utils";
import { Store, Star, Lock, TrendingUp, Zap, Shield, Clock, CheckCircle2, Bot, Plus } from "lucide-react";
import { BuyBotModal } from "@/components/buy-bot-modal";
import { AddInstanceModal, type AddInstanceConfig } from "@/components/add-instance-modal";
import type { AvailableBot } from "@/lib/fake-data";

const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } };
const itemVariants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } } };

const RISK_COLOR: Record<string, string> = {
  Low: "text-green-400",
  Medium: "text-yellow-400",
  High: "text-red-400",
};
const RISK_BG: Record<string, string> = {
  Low: "bg-green-500/10 border-green-500/20",
  Medium: "bg-yellow-500/10 border-yellow-500/20",
  High: "bg-red-500/10 border-red-500/20",
};

const BOT_META: Record<string, { popular?: boolean; recommended?: boolean; vipOnly?: boolean }> = {
  "Alpha Scalper": { popular: true },
  "Momentum Pro": { recommended: true },
  "Grid Master": {},
  "Night Owl": { vipOnly: true },
  "Quantum Pulse": { vipOnly: true },
  "Apex Trend": {},
};

export default function Marketplace() {
  const { data: availableBots, isLoading } = useAvailableBots();
  const { data: userBots } = useUserBots();
  const [modalBot, setModalBot] = useState<AvailableBot | null | undefined>(undefined);
  const [addInstanceBot, setAddInstanceBot] = useState<AvailableBot | null>(null);
  const [categoryFilter, setCategoryFilter] = useState("All");

  const ownedBotNames = new Set(userBots?.map(b => b.name) || []);

  const categories = ["All", ...Array.from(new Set(availableBots?.map(b => b.category) || []))];

  const filtered = availableBots?.filter(b =>
    categoryFilter === "All" || b.category === categoryFilter
  );

  if (isLoading) return (
    <div className="flex items-center justify-center h-[60vh]">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8 pb-12 max-w-6xl mx-auto">
      {/* Header */}
      <motion.div variants={itemVariants}>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight flex items-center gap-3">
              <Store className="text-primary w-7 h-7" /> Bot Marketplace
            </h1>
            <p className="text-muted-foreground mt-1">Browse and request access to our professional trading bots.</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground bg-white/[0.03] border border-white/8 rounded-lg px-3 py-2 w-fit">
            <Shield size={12} className="text-primary" />
            <span>Manual review · Managed access · 24h response</span>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Available Bots", value: availableBots?.length || 0 },
          { label: "Owned", value: userBots?.filter(b => b.status === "Active").length || 0, color: "text-green-400" },
          { label: "Pending Access", value: userBots?.filter(b => b.status === "Pending Access").length || 0, color: "text-yellow-400" },
          { label: "Avg Win Rate", value: `${Math.round((availableBots?.reduce((a, b) => a + b.winRate, 0) || 0) / (availableBots?.length || 1))}%`, color: "text-primary" },
        ].map(s => (
          <Card key={s.label} className="p-4">
            <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
            <p className={cn("text-2xl font-display font-bold", s.color || "text-white")}>{s.value}</p>
          </Card>
        ))}
      </motion.div>

      {/* Category filters */}
      <motion.div variants={itemVariants} className="flex gap-2 flex-wrap">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-sm font-medium transition-all border",
              categoryFilter === cat
                ? "bg-primary/15 text-primary border-primary/30"
                : "text-muted-foreground border-white/8 hover:text-white hover:border-white/15"
            )}
          >
            {cat}
          </button>
        ))}
      </motion.div>

      {/* Bot grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered?.map(bot => {
          const owned = ownedBotNames.has(bot.name);
          const meta = BOT_META[bot.name] || {};
          return (
            <motion.div key={bot.id} variants={itemVariants}>
              <Card className={cn(
                "p-5 flex flex-col h-full transition-all relative overflow-hidden",
                meta.popular ? "border-primary/25 hover:border-primary/40" : "hover:border-white/12"
              )}>
                {/* Badges */}
                <div className="absolute top-3 right-3 flex flex-col gap-1.5 items-end">
                  {meta.popular && (
                    <span className="text-xs bg-primary/20 text-primary border border-primary/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Star size={9} fill="currentColor" /> Most Popular
                    </span>
                  )}
                  {meta.recommended && (
                    <span className="text-xs bg-green-500/15 text-green-400 border border-green-500/25 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <CheckCircle2 size={9} /> Recommended
                    </span>
                  )}
                  {meta.vipOnly && (
                    <span className="text-xs bg-yellow-500/10 text-yellow-400 border border-yellow-500/25 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Lock size={9} /> VIP Only
                    </span>
                  )}
                </div>

                {/* Bot header */}
                <div className="flex items-start gap-3 mb-4 pr-24">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                    <Bot size={18} className="text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white">{bot.name}</h3>
                    <p className="text-xs text-muted-foreground">{bot.pair} · {bot.category}</p>
                  </div>
                </div>

                <p className="text-xs text-muted-foreground leading-relaxed mb-4 flex-1">{bot.description}</p>

                {/* Stats grid */}
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {[
                    { icon: <TrendingUp size={12} className="text-primary" />, label: "Strategy", value: bot.strategy },
                    { icon: <Zap size={12} className="text-yellow-400" />, label: "Avg Return", value: bot.avgMonthlyReturn },
                    { icon: <Shield size={12} className="text-green-400" />, label: "Win Rate", value: `${bot.winRate}%` },
                    { icon: <Clock size={12} className="text-blue-400" />, label: "Min Deposit", value: formatCurrency(bot.minDeposit) },
                  ].map(r => (
                    <div key={r.label} className="bg-white/[0.03] border border-white/5 rounded-lg p-2.5">
                      <div className="flex items-center gap-1 mb-1">{r.icon}<span className="text-[10px] text-muted-foreground">{r.label}</span></div>
                      <p className="text-xs font-semibold text-white">{r.value}</p>
                    </div>
                  ))}
                </div>

                {/* Risk + price row */}
                <div className="flex items-center justify-between mb-4">
                  <span className={cn("text-xs font-semibold px-2.5 py-1 rounded-full border", RISK_COLOR[bot.riskLevel], RISK_BG[bot.riskLevel])}>
                    {bot.riskLevel} Risk
                  </span>
                  <div className="text-right">
                    <span className="text-lg font-display font-bold text-white">${bot.monthlyPrice}</span>
                    <span className="text-xs text-muted-foreground">/mo</span>
                  </div>
                </div>

                {/* CTA */}
                {owned ? (
                  <div className="flex gap-2">
                    <div className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-medium shrink-0">
                      <CheckCircle2 size={11} /> Owned
                    </div>
                    <Button
                      className="flex-1"
                      size="sm"
                      onClick={() => setAddInstanceBot(bot)}
                    >
                      <Plus size={13} className="mr-1" /> Add Instance
                    </Button>
                  </div>
                ) : (
                  <Button
                    className="w-full"
                    variant={meta.popular ? "default" : "outline"}
                    onClick={() => setModalBot(bot)}
                  >
                    Request Access
                  </Button>
                )}
              </Card>
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {modalBot !== undefined && (
          <BuyBotModal
            onClose={() => setModalBot(undefined)}
            preselectedBot={modalBot}
          />
        )}
        {addInstanceBot && (
          <AddInstanceModal
            config={{
              botName: addInstanceBot.name,
              pair: addInstanceBot.pair,
              strategyType: addInstanceBot.strategy,
              riskLevel: addInstanceBot.riskLevel as "Low" | "Medium" | "High",
              minDeposit: addInstanceBot.minDeposit,
            }}
            onConfirm={() => {}}
            onClose={() => setAddInstanceBot(null)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
