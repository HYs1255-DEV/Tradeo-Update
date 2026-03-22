import React from 'react';
import { Bot, Activity, TerminalSquare, ShieldAlert } from 'lucide-react';

export default function CommandCenter() {
  return (
    <div className="min-h-screen bg-[#07080D] text-white font-['Inter'] flex flex-col p-4 overflow-hidden h-screen max-h-screen">
      {/* Top Strip */}
      <header className="flex items-center justify-between border-b border-white/[0.08] pb-3 mb-4 shrink-0">
        <div className="flex items-center gap-3">
          <TerminalSquare className="text-[#FF7A00] w-5 h-5" />
          <h1 className="text-xs font-bold text-white tracking-[0.2em] uppercase">Tradeo Private Terminal</h1>
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-green-500/10 border border-green-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
            <span className="text-[9px] font-mono text-green-400 uppercase tracking-widest">Session Active</span>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex flex-col items-end">
            <span className="text-[9px] text-white/40 uppercase tracking-widest font-semibold">Total Balance</span>
            <span className="text-lg font-['Space_Grotesk'] text-[#FF7A00] font-bold tabular-nums leading-none mt-0.5">$1,394.86</span>
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <main className="flex gap-4 flex-1 min-h-0">
        
        {/* Left Column - Strategy List (60%) */}
        <section className="w-[60%] flex flex-col gap-3 min-h-0">
          <div className="flex items-center justify-between">
            <h2 className="text-[10px] font-bold text-white/60 tracking-[0.15em] uppercase flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-white/40" /> Active Positions
            </h2>
            <span className="text-[9px] font-mono text-white/40">1 ACTIVE / 3 TOTAL</span>
          </div>

          <div className="flex-1 border border-white/[0.08] bg-white/[0.02] rounded-lg overflow-y-auto overflow-hidden flex flex-col">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-3 px-4 py-2 border-b border-white/[0.08] bg-white/[0.02] shrink-0">
              <div className="col-span-4 text-[9px] text-white/40 uppercase tracking-wider font-semibold">Strategy</div>
              <div className="col-span-3 text-[9px] text-white/40 uppercase tracking-wider font-semibold">Capital Deployed</div>
              <div className="col-span-3 text-[9px] text-white/40 uppercase tracking-wider font-semibold">Total P&L</div>
              <div className="col-span-2 text-[9px] text-white/40 uppercase tracking-wider font-semibold text-right">Status</div>
            </div>

            {/* Strategy Rows */}
            <div className="divide-y divide-white/[0.04] overflow-y-auto">
              {/* Row 1 - Active */}
              <div className="grid grid-cols-12 gap-3 px-4 py-4 items-center hover:bg-white/[0.02] transition-colors group cursor-pointer">
                <div className="col-span-4 flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-[#FF7A00]/10 border border-[#FF7A00]/20 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4 text-[#FF7A00]" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">NovaGrid X</div>
                    <div className="flex items-center gap-1.5 mt-1">
                       <span className="text-[10px] font-mono text-white/40">ID: NGV-882</span>
                    </div>
                  </div>
                </div>
                <div className="col-span-3">
                  <div className="text-[13px] font-['Space_Grotesk'] font-bold text-white">$1,000.00</div>
                  <div className="w-full h-1 bg-white/10 rounded-full mt-1.5 overflow-hidden">
                    <div className="h-full bg-blue-500 w-[60%]"></div>
                  </div>
                </div>
                <div className="col-span-3">
                  <div className="text-[13px] font-['Space_Grotesk'] font-bold text-red-400">-$2.46</div>
                  <div className="text-[10px] font-mono text-red-400/60 mt-0.5">-0.24%</div>
                </div>
                <div className="col-span-2 flex justify-end">
                  <div className="px-2 py-1 rounded bg-green-500/10 border border-green-500/20 text-[9px] font-mono text-green-400 uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                    Running
                  </div>
                </div>
              </div>

              {/* Row 2 - Paused (Fake Data for visual richness) */}
              <div className="grid grid-cols-12 gap-3 px-4 py-4 items-center opacity-50 hover:opacity-100 transition-opacity group cursor-pointer">
                <div className="col-span-4 flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4 text-white/40" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">Alpha Trend Z</div>
                    <div className="flex items-center gap-1.5 mt-1">
                       <span className="text-[10px] font-mono text-white/40">ID: ATZ-104</span>
                    </div>
                  </div>
                </div>
                <div className="col-span-3">
                  <div className="text-[13px] font-['Space_Grotesk'] font-bold text-white/70">$0.00</div>
                  <div className="w-full h-1 bg-white/5 rounded-full mt-1.5 overflow-hidden">
                    <div className="h-full bg-white/20 w-0"></div>
                  </div>
                </div>
                <div className="col-span-3">
                  <div className="text-[13px] font-['Space_Grotesk'] font-bold text-white/50">$0.00</div>
                  <div className="text-[10px] font-mono text-white/30 mt-0.5">0.00%</div>
                </div>
                <div className="col-span-2 flex justify-end">
                  <div className="px-2 py-1 rounded bg-white/5 border border-white/10 text-[9px] font-mono text-white/50 uppercase tracking-wider">
                    Paused
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right Column (40%) */}
        <section className="w-[40%] flex flex-col gap-3 min-h-0">
          
          {/* KPI Tiles Stack */}
          <div className="flex flex-col gap-3 shrink-0">
            {/* Active Bots */}
            <div className="p-3 border border-white/[0.08] bg-white/[0.02] rounded-lg flex items-center justify-between">
              <div>
                <div className="text-[9px] text-white/40 uppercase tracking-wider font-semibold mb-1">Active Bots</div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-['Space_Grotesk'] font-bold text-white leading-none">1</span>
                  <span className="text-[10px] font-mono text-green-400">ONLINE</span>
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-[#FF7A00]/10 flex items-center justify-center">
                <Bot className="w-4 h-4 text-[#FF7A00]" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Realized P&L */}
              <div className="p-3 border border-white/[0.08] bg-white/[0.02] rounded-lg">
                <div className="text-[9px] text-white/40 uppercase tracking-wider font-semibold mb-1">Realized P&L</div>
                <div className="text-xl font-['Space_Grotesk'] font-bold text-red-400 tabular-nums">-$5.14</div>
                <div className="text-[9px] font-mono text-white/30 mt-1">CLOSED POSITIONS</div>
              </div>

              {/* Unrealized P&L */}
              <div className="p-3 border border-white/[0.08] bg-white/[0.02] rounded-lg">
                <div className="text-[9px] text-white/40 uppercase tracking-wider font-semibold mb-1">Unrealized P&L</div>
                <div className="text-xl font-['Space_Grotesk'] font-bold text-green-400 tabular-nums">+$2.68</div>
                <div className="text-[9px] font-mono text-white/30 mt-1">OPEN POSITIONS</div>
              </div>
            </div>
          </div>

          {/* Allocation Donut */}
          <div className="flex-1 border border-white/[0.08] bg-white/[0.02] rounded-lg p-4 flex flex-col relative overflow-hidden min-h-[200px]">
            <h2 className="text-[10px] font-bold text-white/60 tracking-[0.15em] uppercase mb-4 shrink-0">Capital Allocation</h2>
            
            <div className="flex-1 flex items-center justify-center relative">
              {/* SVG Donut Chart */}
              <div className="relative w-40 h-40">
                <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                  {/* Background track */}
                  <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="12" />
                  
                  {/* Processing (14.3%) */}
                  <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(250, 204, 21, 0.4)" strokeWidth="12"
                          strokeDasharray="36 251.2" strokeDashoffset="0" />
                  {/* Withdrawable (14.0%) */}
                  <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255, 122, 0, 0.6)" strokeWidth="12"
                          strokeDasharray="35 251.2" strokeDashoffset="-36" />
                  {/* Invested (71.7%) */}
                  <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(59, 130, 246, 0.6)" strokeWidth="12"
                          strokeDasharray="180.2 251.2" strokeDashoffset="-71" />
                </svg>
                {/* Center text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[9px] text-white/40 uppercase tracking-widest">Total</span>
                  <span className="text-sm font-['Space_Grotesk'] font-bold text-white mt-0.5">$1.39k</span>
                </div>
              </div>

              {/* Legend */}
              <div className="absolute top-1/2 -translate-y-1/2 right-0 flex flex-col gap-3">
                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded bg-blue-500/60"></div>
                    <span className="text-[10px] text-white/60 uppercase">Invested</span>
                  </div>
                  <span className="text-[12px] font-['Space_Grotesk'] font-bold text-white ml-3.5">$1,000.00</span>
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded bg-yellow-400/40"></div>
                    <span className="text-[10px] text-white/60 uppercase">Processing</span>
                  </div>
                  <span className="text-[12px] font-['Space_Grotesk'] font-bold text-white ml-3.5">$200.00</span>
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded bg-[#FF7A00]/60"></div>
                    <span className="text-[10px] text-white/60 uppercase">Available</span>
                  </div>
                  <span className="text-[12px] font-['Space_Grotesk'] font-bold text-white ml-3.5">$194.86</span>
                </div>
              </div>
            </div>
          </div>

          {/* Alerts / Pending Actions */}
          <div className="h-[80px] border border-yellow-500/20 bg-yellow-500/[0.02] rounded-lg flex items-center p-3 shrink-0">
            <div className="w-10 h-10 rounded bg-yellow-500/10 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5 text-yellow-500" />
            </div>
            <div className="ml-3 flex-1 min-w-0">
              <h3 className="text-[11px] font-bold text-yellow-500 uppercase tracking-wider">Pending Action</h3>
              <p className="text-[10px] text-yellow-500/70 truncate mt-0.5">Withdrawal #4992 under review ($200.00)</p>
            </div>
            <button className="px-3 py-1.5 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-500 text-[10px] font-bold uppercase tracking-wider rounded border border-yellow-500/20 transition-colors">
              Review
            </button>
          </div>

        </section>

      </main>
    </div>
  );
}
