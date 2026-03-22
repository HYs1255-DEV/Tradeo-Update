import { cn } from "@/lib/utils";
import { ArrowDownRight, ArrowUpRight, Activity, Wallet, PieChart, TrendingUp, BarChart3, Bell } from "lucide-react";

export default function Scorecard() {
  // Realistic Data to Use In All Variants
  const data = {
    totalBalance: 1394.86,
    withdrawable: 194.86,
    invested: 1000.00,
    processing: 200.00,
    activeBots: 1,
    realizedPnl: -5.14,
    unrealizedPnl: 2.68,
    strategies: [
      { name: "NovaGrid X", capital: 1000, pnl: -2.46, status: "Active" },
    ],
    alerts: 2
  };

  const totalReturn = data.realizedPnl + data.unrealizedPnl;
  const isPositive = totalReturn >= 0;

  const freeP = (data.withdrawable / data.totalBalance) * 100;
  const deployedP = (data.invested / data.totalBalance) * 100;
  const lockedP = (data.processing / data.totalBalance) * 100;

  return (
    <div className="min-h-screen bg-[#07080D] text-white p-8 font-['Inter']">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header */}
        <header className="flex items-center justify-between pb-4 border-b border-white/[0.06]">
          <h1 className="text-sm font-semibold tracking-widest text-white/80 uppercase">Performance Scorecard</h1>
          <div className="flex items-center gap-2 bg-white/[0.03] border border-white/[0.06] rounded-full px-3 py-1">
            <Bell size={12} className="text-white/60" />
            <span className="text-[10px] font-mono text-white/80">{data.alerts} Updates</span>
          </div>
        </header>

        {/* HERO: Total Return */}
        <section className="py-8 flex flex-col items-center justify-center text-center">
          <p className="text-[10px] font-mono text-white/50 uppercase tracking-[0.2em] mb-4">Total Return</p>
          <h2 className={cn(
            "text-7xl md:text-8xl font-['Space_Grotesk'] font-bold tracking-tighter mb-4",
            isPositive ? "text-[#10B981] drop-shadow-[0_0_30px_rgba(16,185,129,0.2)]" : "text-red-400 drop-shadow-[0_0_30px_rgba(248,113,113,0.2)]"
          )}>
            {isPositive ? "+" : ""}{totalReturn.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
          </h2>
          <div className="flex items-center justify-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-white/40">Realized:</span>
              <span className={cn("font-mono", data.realizedPnl >= 0 ? "text-[#10B981]" : "text-red-400")}>
                {data.realizedPnl >= 0 ? "+" : ""}{data.realizedPnl.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
              </span>
            </div>
            <div className="w-1 h-1 rounded-full bg-white/20" />
            <div className="flex items-center gap-2">
              <span className="text-white/40">Unrealized:</span>
              <span className={cn("font-mono", data.unrealizedPnl >= 0 ? "text-[#10B981]" : "text-red-400")}>
                {data.unrealizedPnl >= 0 ? "+" : ""}{data.unrealizedPnl.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
              </span>
            </div>
          </div>
        </section>

        {/* SECONDARY: Balance & Allocation */}
        <section className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <p className="text-[10px] font-mono text-white/50 uppercase tracking-widest mb-1">Total Balance</p>
              <p className="text-3xl font-['Space_Grotesk'] font-bold text-white">
                {data.totalBalance.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
              </p>
            </div>
            
            <div className="flex-1 w-full max-w-md">
              <div className="flex h-2 rounded-full overflow-hidden bg-white/[0.05] mb-3">
                <div style={{ width: `${freeP}%` }} className="h-full bg-[#FF7A00]" />
                <div style={{ width: `${deployedP}%` }} className="h-full bg-[#10B981]/80" />
                <div style={{ width: `${lockedP}%` }} className="h-full bg-yellow-500/80" />
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono text-white/50">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-[#FF7A00]" />
                  <span>Free {data.withdrawable.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-[#10B981]/80" />
                  <span>Invested {data.invested.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-yellow-500/80" />
                  <span>Locked {data.processing.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* KPI GRID */}
        <section className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="bg-white/[0.02] border border-white/[0.06] rounded-xl p-5 flex flex-col relative overflow-hidden group">
            <div className="absolute top-4 right-4 text-white/10 group-hover:text-white/20 transition-colors">
              <Activity size={24} />
            </div>
            <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest mb-2 flex items-center gap-1">
              Active Bots
              {data.activeBots > 0 && <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />}
            </p>
            <p className="text-2xl font-['Space_Grotesk'] font-bold text-white mt-auto">{data.activeBots}</p>
          </div>

          <div className="bg-white/[0.02] border border-white/[0.06] rounded-xl p-5 flex flex-col relative overflow-hidden group">
             <div className="absolute top-4 right-4 text-white/10 group-hover:text-white/20 transition-colors">
              <Wallet size={24} />
            </div>
            <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest mb-2">Withdrawable</p>
            <p className="text-2xl font-['Space_Grotesk'] font-bold text-white mt-auto">
              {data.withdrawable.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
            </p>
          </div>

          <div className="bg-white/[0.02] border border-white/[0.06] rounded-xl p-5 flex flex-col relative overflow-hidden group">
             <div className="absolute top-4 right-4 text-white/10 group-hover:text-white/20 transition-colors">
              <PieChart size={24} />
            </div>
            <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest mb-2">Invested</p>
            <p className="text-2xl font-['Space_Grotesk'] font-bold text-white mt-auto">
               {data.invested.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
            </p>
          </div>

          <div className="bg-white/[0.02] border border-white/[0.06] rounded-xl p-5 flex flex-col relative overflow-hidden group md:col-span-1">
             <div className="absolute top-4 right-4 text-white/10 group-hover:text-white/20 transition-colors">
              <BarChart3 size={24} />
            </div>
            <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest mb-2">Realized P&L</p>
            <div className="mt-auto flex items-center gap-2">
              <p className={cn("text-2xl font-['Space_Grotesk'] font-bold", data.realizedPnl >= 0 ? "text-[#10B981]" : "text-red-400")}>
                {data.realizedPnl >= 0 ? "+" : ""}{data.realizedPnl.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
              </p>
              {data.realizedPnl >= 0 ? <ArrowUpRight size={16} className="text-[#10B981]" /> : <ArrowDownRight size={16} className="text-red-400" />}
            </div>
          </div>

          <div className="bg-white/[0.02] border border-white/[0.06] rounded-xl p-5 flex flex-col relative overflow-hidden group md:col-span-1">
             <div className="absolute top-4 right-4 text-white/10 group-hover:text-white/20 transition-colors">
              <TrendingUp size={24} />
            </div>
            <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest mb-2">Unrealized P&L</p>
            <div className="mt-auto flex items-center gap-2">
              <p className={cn("text-2xl font-['Space_Grotesk'] font-bold", data.unrealizedPnl >= 0 ? "text-[#10B981]" : "text-red-400")}>
                 {data.unrealizedPnl >= 0 ? "+" : ""}{data.unrealizedPnl.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
              </p>
               {data.unrealizedPnl >= 0 ? <ArrowUpRight size={16} className="text-[#10B981]" /> : <ArrowDownRight size={16} className="text-red-400" />}
            </div>
          </div>
        </section>

        {/* STRATEGIES TAG LIST */}
        <section className="pt-4">
          <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest mb-4">Active Strategies</p>
          <div className="flex flex-wrap gap-3">
            {data.strategies.map((strategy, i) => (
              <div key={i} className="flex items-center gap-3 bg-white/[0.03] hover:bg-white/[0.05] transition-colors border border-white/[0.06] rounded-full px-4 py-2">
                <span className="text-sm font-semibold text-white/90">{strategy.name}</span>
                <span className="w-1 h-4 bg-white/10 rounded-full" />
                <span className={cn(
                  "text-sm font-mono font-bold",
                  strategy.pnl >= 0 ? "text-[#10B981]" : "text-red-400"
                )}>
                  {strategy.pnl >= 0 ? "+" : ""}{strategy.pnl.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                </span>
              </div>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
}
