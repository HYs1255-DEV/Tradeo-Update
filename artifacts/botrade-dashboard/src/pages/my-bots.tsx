import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useUserBots } from "@/hooks/use-dashboard-data";
import { Card, Button, Badge } from "@/components/ui/core";
import { formatCurrency, cn } from "@/lib/utils";
import { Activity, X, Info, TrendingUp } from "lucide-react";
import { LineChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { UserBot } from "@/lib/fake-data";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export default function MyBots() {
  const { data: bots, isLoading } = useUserBots();
  const [selectedBot, setSelectedBot] = useState<UserBot | null>(null);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-12"
    >
      <div className="flex items-center justify-between">
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">My Bots</h1>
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
                <Badge 
                  variant={
                    bot.status === "Active" ? "active" : 
                    bot.status === "Paused" ? "paused" : "pending"
                  }
                >
                  {bot.status === "Active" && <Activity size={12} className="mr-1.5" />}
                  {bot.status === "Pending Access" && <Info size={12} className="mr-1.5" />}
                  {bot.status}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-4 mb-6">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Profit</p>
                  <p className={cn("text-lg font-bold", bot.profit > 0 ? "text-success" : "text-white")}>
                    {formatCurrency(bot.profit)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Win Rate</p>
                  <p className="text-lg font-bold text-white">{bot.winRate}%</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Assigned Date</p>
                  <p className="text-sm font-medium text-white">{bot.assignedDate}</p>
                </div>
              </div>

              <div className="mt-auto pt-4 border-t border-white/5">
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => setSelectedBot(bot)}
                >
                  View Details
                </Button>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {selectedBot && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedBot(null)}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              <Card className="p-6 sm:p-8 flex flex-col gap-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-display font-bold text-white">{selectedBot.name}</h2>
                    <p className="text-muted-foreground mt-1">{selectedBot.pair}</p>
                  </div>
                  <button 
                    onClick={() => setSelectedBot(null)}
                    className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-muted-foreground hover:text-white transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Badge 
                    variant={
                      selectedBot.status === "Active" ? "active" : 
                      selectedBot.status === "Paused" ? "paused" : "pending"
                    }
                  >
                    Status: {selectedBot.status}
                  </Badge>
                  <Badge 
                    variant={
                      selectedBot.riskLevel === "Low" ? "approved" : 
                      selectedBot.riskLevel === "Medium" ? "pending" : "rejected"
                    }
                  >
                    Risk: {selectedBot.riskLevel}
                  </Badge>
                </div>

                {selectedBot.status === "Pending Access" && (
                  <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 flex gap-3 text-primary">
                    <Info size={20} className="shrink-0" />
                    <p className="text-sm">This bot is currently pending manual review and approval by the Tradeo team. You will be notified once access is granted.</p>
                  </div>
                )}

                <div>
                  <h3 className="text-lg font-bold text-white mb-2">Strategy</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {selectedBot.strategy}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-6 bg-white/[0.02] p-4 rounded-xl border border-white/5">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Total Profit</p>
                    <p className={cn("text-2xl font-display font-bold", selectedBot.profit > 0 ? "text-success" : "text-white")}>
                      {formatCurrency(selectedBot.profit)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Win Rate</p>
                    <p className="text-2xl font-display font-bold text-white">{selectedBot.winRate}%</p>
                  </div>
                </div>

                {selectedBot.chartData && selectedBot.chartData.length > 0 && (
                  <div>
                    <h3 className="text-lg font-bold text-white mb-4">Performance</h3>
                    <div className="h-48 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={selectedBot.chartData}>
                          <Tooltip 
                            contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
                            itemStyle={{ color: '#FF7A00' }}
                          />
                          <Line 
                            type="monotone" 
                            dataKey="value" 
                            stroke="hsl(var(--primary))" 
                            strokeWidth={2}
                            dot={{ fill: "hsl(var(--primary))", r: 4 }}
                            activeDot={{ r: 6 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}
              </Card>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
