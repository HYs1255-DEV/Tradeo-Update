import React from 'react';
import { cn } from "@/lib/utils";
import { Lock, TrendingUp, AlertTriangle, ChevronRight, Activity, Zap, CreditCard, Play, Pause, Square } from "lucide-react";

export default function PortfolioLed() {
  const data = {
    balance: 1394.86,
    withdrawable: 194.86,
    invested: 1000.00,
    processing: 200.00,
    activeBots: 1,
    realizedPnl: -5.14,
    unrealizedPnl: 2.68,
  };

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(val);

  const strategies = [
    {
      id: 1,
      name: "NovaGrid X",
      capital: 750.00,
      pnl: -2.46,
      status: "active",
      alert: "Payment instructions ready",
    },
    {
      id: 2,
      name: "AlphaTrend",
      capital: 250.00,
      pnl: 5.14,
      status: "paused",
      alert: "$250.00 idle capital",
    },
    {
      id: 3,
      name: "OrbitDCA",
      capital: 0,
      pnl: -0.80,
      status: "closed",
    },
    {
      id: 4,
      name: "QuantumScalp",
      capital: 0,
      pnl: 12.50,
      status: "closed",
    }
  ];

  return (
    <div className="min-h-screen bg-[#07080D] text-white p-6 font-['Inter'] flex flex-col h-full space-y-6">
      
      {/* TOP: Slim single-line balance row */}
      <div className="flex items-center justify-between bg-white/[0.02] border border-white/[0.08] rounded-xl px-5 py-3 shadow-sm backdrop-blur-sm">
        <div className="flex items-center gap-6">
          <div className="flex items-baseline gap-2">
            <span className="text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-widest">Total Balance</span>
            <span className="text-lg font-['Space_Grotesk'] font-bold text-[#FF7A00]">{formatCurrency(data.balance)}</span>
          </div>
          <div className="w-px h-4 bg-white/10" />
          <div className="flex items-center gap-4 text-xs font-['Space_Grotesk']">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF7A00]" />
              <span className="text-white/60">Free {formatCurrency(data.withdrawable)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
              <span className="text-white/60">Invested {formatCurrency(data.invested)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Lock size={10} className="text-yellow-400" />
              <span className="text-yellow-400/80">Processing {formatCurrency(data.processing)}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3 text-xs font-['Space_Grotesk']">
          <span className="text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-widest mr-1">Total P&L</span>
          <span className={cn("font-bold", data.realizedPnl >= 0 ? "text-[#10B981]" : "text-red-400")}>
            {data.realizedPnl >= 0 ? "+" : ""}{formatCurrency(data.realizedPnl)} Realized
          </span>
          <span className="text-white/20">•</span>
          <span className={cn("font-bold", data.unrealizedPnl >= 0 ? "text-[#10B981]" : "text-red-400")}>
            {data.unrealizedPnl >= 0 ? "+" : ""}{formatCurrency(data.unrealizedPnl)} Unrealized
          </span>
        </div>
      </div>

      {/* STRATEGY CARDS */}
      <div className="flex-1 overflow-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-white/90 tracking-tight uppercase">My Strategies</h2>
          <button className="text-xs text-[#FF7A00] hover:text-[#FF7A00]/80 font-medium transition-colors flex items-center gap-1">
            Browse Marketplace <ChevronRight size={12} />
          </button>
        </div>
        
        <div className="grid grid-cols-2 gap-5">
          {strategies.map(strat => {
            const isActive = strat.status === "active";
            const isPaused = strat.status === "paused";
            const isClosed = strat.status === "closed";
            const pnlPos = strat.pnl >= 0;

            const accentColor = isActive ? "bg-[#10B981]" : isPaused ? "bg-yellow-400" : "bg-white/10";
            const accentBorder = isActive ? "border-[#10B981]/20" : isPaused ? "border-yellow-400/20" : "border-white/10";
            const StatusIcon = isActive ? Play : isPaused ? Pause : Square;

            return (
              <div 
                key={strat.id} 
                className={cn(
                  "relative rounded-2xl border bg-[#0A0D1A]/60 backdrop-blur-md overflow-hidden transition-all duration-300 hover:bg-[#0A0D1A]",
                  accentBorder,
                  isClosed && "opacity-75"
                )}
              >
                {/* Decorative left accent bar */}
                <div className={cn("absolute left-0 top-0 bottom-0 w-1.5", accentColor)} />
                
                {/* Alert Notification Chip */}
                {strat.alert && (
                  <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-[10px] px-2.5 py-1 rounded-full font-medium shadow-sm backdrop-blur-md">
                    <AlertTriangle size={10} />
                    {strat.alert}
                  </div>
                )}

                <div className="p-6 pl-8 flex flex-col h-full justify-between">
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <h3 className="text-xl font-bold tracking-tight text-white">{strat.name}</h3>
                        <div className={cn(
                          "flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wider uppercase",
                          isActive ? "bg-[#10B981]/10 text-[#10B981]" : isPaused ? "bg-yellow-400/10 text-yellow-400" : "bg-white/5 text-white/40"
                        )}>
                          {isActive && <div className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />}
                          {strat.status}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6 items-end">
                    <div>
                      <p className="text-[10px] font-semibold text-muted-foreground/40 uppercase tracking-widest mb-1.5">Capital Deployed</p>
                      <p className="text-2xl font-['Space_Grotesk'] font-bold text-white">
                        {strat.capital > 0 ? formatCurrency(strat.capital) : <span className="text-white/20">—</span>}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold text-muted-foreground/40 uppercase tracking-widest mb-1.5">Total P&L</p>
                      <p className={cn("text-2xl font-['Space_Grotesk'] font-bold", pnlPos ? "text-[#10B981]" : "text-red-400")}>
                        {pnlPos ? "+" : ""}{formatCurrency(strat.pnl)}
                      </p>
                    </div>
                  </div>
                </div>
                
                {/* Hover Action Overlay Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0D1A] to-transparent opacity-0 hover:opacity-100 transition-opacity flex items-end justify-end p-6 pl-8">
                   <button className="bg-white/10 hover:bg-white/20 text-white text-xs font-semibold py-2 px-4 rounded-lg backdrop-blur-md transition-colors flex items-center gap-2">
                     Manage Strategy <ChevronRight size={14} />
                   </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* BOTTOM: 3 Slim KPI Pills */}
      <div className="flex items-center justify-center gap-3 pt-2">
        <div className="flex items-center gap-3 bg-white/[0.02] border border-white/[0.06] rounded-full px-5 py-2.5 backdrop-blur-md">
          <Activity size={12} className="text-[#FF7A00]" />
          <span className="text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-widest">Active Bots</span>
          <span className="text-sm font-['Space_Grotesk'] font-bold text-white">{data.activeBots}</span>
        </div>
        <div className="flex items-center gap-3 bg-white/[0.02] border border-white/[0.06] rounded-full px-5 py-2.5 backdrop-blur-md">
          <TrendingUp size={12} className={data.realizedPnl >= 0 ? "text-[#10B981]" : "text-red-400"} />
          <span className="text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-widest">Total Realized</span>
          <span className={cn("text-sm font-['Space_Grotesk'] font-bold", data.realizedPnl >= 0 ? "text-[#10B981]" : "text-red-400")}>
            {data.realizedPnl >= 0 ? "+" : ""}{formatCurrency(data.realizedPnl)}
          </span>
        </div>
        <div className="flex items-center gap-3 bg-white/[0.02] border border-white/[0.06] rounded-full px-5 py-2.5 backdrop-blur-md">
          <Zap size={12} className={data.unrealizedPnl >= 0 ? "text-[#10B981]" : "text-red-400"} />
          <span className="text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-widest">Total Unrealized</span>
          <span className={cn("text-sm font-['Space_Grotesk'] font-bold", data.unrealizedPnl >= 0 ? "text-[#10B981]" : "text-red-400")}>
            {data.unrealizedPnl >= 0 ? "+" : ""}{formatCurrency(data.unrealizedPnl)}
          </span>
        </div>
      </div>
      
    </div>
  );
}
