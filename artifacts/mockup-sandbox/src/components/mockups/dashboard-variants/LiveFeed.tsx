import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, CheckCircle2, Clock, PauseCircle, TerminalSquare } from "lucide-react";

export default function LiveFeed() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toISOString().replace("T", " ").substring(0, 19) + " UTC");
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#07080D] text-white p-6 font-mono selection:bg-[#FF7A00]/30 flex justify-center">
      <div className="w-full max-w-5xl space-y-6">
        
        {/* TOP: SYSTEM STATUS */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border border-white/10 bg-[#0A0D1A] p-5 rounded-lg shadow-2xl relative overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute top-0 left-0 w-1/3 h-full bg-[#10B981]/5 blur-[60px] pointer-events-none" />
          
          <div className="flex items-center gap-6 relative z-10">
            <div className="flex items-center gap-4">
              <div className="relative flex items-center justify-center w-12 h-12">
                <div className="absolute inset-0 rounded-full border-2 border-[#10B981]/30 animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite]" />
                <div className="absolute inset-2 rounded-full border-2 border-[#10B981]/50 animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite_0.5s]" />
                <div className="w-4 h-4 bg-[#10B981] rounded-full shadow-[0_0_15px_#10B981]" />
              </div>
              <div>
                <h2 className="text-[#10B981] font-bold text-xl tracking-tight flex items-center gap-2">
                  1 BOT ACTIVE
                </h2>
                <p className="text-white/40 text-xs tracking-widest mt-1">SYSTEM STATUS NORMAL</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4 relative z-10">
            <div className="flex flex-col items-end">
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                <span className="text-white/80 text-xs font-bold tracking-widest">LIVE</span>
              </div>
              <span className="text-[#FF7A00] text-sm">{time || "2024-05-20 14:32:01 UTC"}</span>
            </div>
          </div>
        </div>

        {/* MIDDLE: PORTFOLIO SUMMARY */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-px bg-white/10 border border-white/10 rounded-lg overflow-hidden">
          <div className="bg-[#0A0D1A] p-4 flex flex-col justify-center">
            <span className="text-white/40 text-[10px] uppercase tracking-widest mb-1">Total Balance</span>
            <span className="text-[#FF7A00] text-xl font-bold">$1,394.86</span>
          </div>
          <div className="bg-[#0A0D1A] p-4 flex flex-col justify-center">
            <span className="text-white/40 text-[10px] uppercase tracking-widest mb-1">Allocation</span>
            <div className="flex items-center gap-3 text-xs">
              <span className="text-white/80">I: $1,000.00</span>
              <span className="text-white/40">|</span>
              <span className="text-white/80">W: $194.86</span>
              <span className="text-white/40">|</span>
              <span className="text-yellow-400/80">P: $200.00</span>
            </div>
          </div>
          <div className="bg-[#0A0D1A] p-4 flex flex-col justify-center">
            <span className="text-white/40 text-[10px] uppercase tracking-widest mb-1">Realized P&L</span>
            <span className="text-red-400 text-lg flex items-center gap-1">
              <ArrowDownRight size={16} /> -$5.14
            </span>
          </div>
          <div className="bg-[#0A0D1A] p-4 flex flex-col justify-center">
            <span className="text-white/40 text-[10px] uppercase tracking-widest mb-1">Unrealized P&L</span>
            <span className="text-[#10B981] text-lg flex items-center gap-1">
              <ArrowUpRight size={16} /> +$2.68
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* MAIN AREA: ACTIVE POSITIONS */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <h3 className="text-white/60 text-sm font-bold flex items-center gap-2 tracking-widest uppercase">
                <TerminalSquare size={16} />
                Active Positions
              </h3>
              <span className="text-white/30 text-xs">1/1 RUNNING</span>
            </div>

            <div className="space-y-3">
              {/* Row 1: NovaGrid X */}
              <div className="group border border-white/5 bg-white/[0.02] hover:bg-white/[0.04] transition-colors rounded p-4 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-[#10B981]" />
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 w-1/3">
                    <div>
                      <h4 className="text-white font-bold tracking-tight text-lg">NovaGrid X</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/20 flex items-center gap-1">
                          <Activity size={10} /> RUNNING
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="w-1/4 flex justify-center opacity-70 group-hover:opacity-100 transition-opacity">
                    <svg width="120" height="30" viewBox="0 0 120 30" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M0 25 L10 22 L20 28 L30 15 L40 18 L50 8 L60 12 L70 20 L80 10 L90 5 L100 15 L110 5 L120 10" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M0 25 L10 22 L20 28 L30 15 L40 18 L50 8 L60 12 L70 20 L80 10 L90 5 L100 15 L110 5 L120 10 L120 30 L0 30 Z" fill="url(#paint0_linear)" opacity="0.2"/>
                      <defs>
                        <linearGradient id="paint0_linear" x1="60" y1="5" x2="60" y2="30" gradientUnits="userSpaceOnUse">
                          <stop stopColor="#10B981"/>
                          <stop offset="1" stopColor="#10B981" stopOpacity="0"/>
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>

                  <div className="w-1/4 text-right">
                    <p className="text-white/40 text-[10px] uppercase mb-1">Capital</p>
                    <p className="text-white font-bold">$1,000.00</p>
                  </div>

                  <div className="w-1/4 text-right">
                    <p className="text-white/40 text-[10px] uppercase mb-1">Total P&L</p>
                    <p className="text-red-400 font-bold flex items-center justify-end gap-1">
                      <ArrowDownRight size={14} /> -$2.46
                    </p>
                  </div>
                </div>
              </div>

              {/* Row 2: Ghost (Paused Example) */}
              <div className="group border border-white/5 bg-white/[0.01] rounded p-4 relative overflow-hidden opacity-60 grayscale hover:grayscale-0 transition-all">
                <div className="absolute top-0 left-0 w-1 h-full bg-yellow-500/50" />
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 w-1/3">
                    <div>
                      <h4 className="text-white font-bold tracking-tight text-lg">Apex Trend</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 flex items-center gap-1">
                          <PauseCircle size={10} /> PAUSED
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="w-1/4 flex justify-center opacity-30">
                     <svg width="120" height="30" viewBox="0 0 120 30" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M0 15 L120 15" stroke="#EAB308" strokeWidth="1.5" strokeDasharray="4 4" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>

                  <div className="w-1/4 text-right">
                    <p className="text-white/40 text-[10px] uppercase mb-1">Capital</p>
                    <p className="text-white font-bold">$0.00</p>
                  </div>

                  <div className="w-1/4 text-right">
                    <p className="text-white/40 text-[10px] uppercase mb-1">Total P&L</p>
                    <p className="text-white/60 font-bold flex items-center justify-end gap-1">
                      +$0.00
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SIDE PANEL: PENDING ACTIONS */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <h3 className="text-white/60 text-sm font-bold flex items-center gap-2 tracking-widest uppercase">
                <AlertTriangle size={16} className="text-yellow-500" />
                Action Log
              </h3>
              <span className="bg-yellow-500/20 text-yellow-500 text-[10px] px-2 py-0.5 rounded font-bold">2 PENDING</span>
            </div>

            <div className="space-y-2">
              <div className="bg-[#EAB308]/10 border border-[#EAB308]/20 rounded p-3 flex gap-3 items-start">
                <Clock className="text-[#EAB308] mt-0.5 shrink-0" size={14} />
                <div>
                  <p className="text-[#EAB308] text-xs font-bold mb-1">Withdrawal Pending</p>
                  <p className="text-[#EAB308]/70 text-[10px] leading-tight">
                    $200.00 processing transfer to external wallet. Est. time: 24h.
                  </p>
                </div>
              </div>

              <div className="bg-[#EAB308]/10 border border-[#EAB308]/20 rounded p-3 flex gap-3 items-start">
                <AlertTriangle className="text-[#EAB308] mt-0.5 shrink-0" size={14} />
                <div>
                  <p className="text-[#EAB308] text-xs font-bold mb-1">Bot Config Update</p>
                  <p className="text-[#EAB308]/70 text-[10px] leading-tight">
                    NovaGrid X parameter changes scheduled for next cycle.
                  </p>
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded p-3 flex gap-3 items-start opacity-60">
                <CheckCircle2 className="text-[#10B981] mt-0.5 shrink-0" size={14} />
                <div>
                  <p className="text-[#10B981] text-xs font-bold mb-1">System Audit</p>
                  <p className="text-white/50 text-[10px] leading-tight">
                    Daily routine check completed. All systems nominal.
                  </p>
                </div>
              </div>
            </div>
            
            {/* Command Input Simulation */}
            <div className="mt-8 border border-white/10 bg-black p-3 rounded flex items-center gap-2">
              <span className="text-[#FF7A00] font-bold">{">"}</span>
              <span className="text-white/30 text-xs animate-pulse">_</span>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
