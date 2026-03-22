import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { cn, formatCurrency } from "@/lib/utils";
import {
  useMarketStatus,
  useSetMarketTrend,
  useSetMarketVolatility,
  useSetMarketSpeed,
  useSetMarketMode,
  useSetMarketPrice,
  useTriggerMarketEvent,
  useClearMarketEvent,
} from "@/hooks/use-dashboard-data";
import { useMarketWebSocket } from "@/hooks/use-market-ws";
import { useToast } from "@/hooks/use-toast";
import {
  Shield,
  Activity,
  TrendingUp,
  TrendingDown,
  Zap,
  Gauge,
  Radio,
  Target,
  Flame,
  Snowflake,
  AlertTriangle,
  Wind,
  Waves,
  ArrowUpCircle,
  ArrowDownCircle,
  BarChart2,
  Timer,
  XCircle,
} from "lucide-react";

const RL = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[9px] font-mono tracking-[0.28em] text-white/25 uppercase select-none">{children}</p>
);

const rise = (d = 0) => ({
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] as any, delay: d } },
});

const EVENT_META: Record<string, { label: string; icon: any; color: string; desc: string }> = {
  pump:            { label: "Pump",            icon: ArrowUpCircle,  color: "text-emerald-400", desc: "Strong upward surge" },
  crash:           { label: "Crash",           icon: ArrowDownCircle, color: "text-red-400",     desc: "Sharp market drop" },
  volatilitySpike: { label: "Vol. Spike",      icon: Zap,            color: "text-yellow-400",  desc: "Extreme volatility burst" },
  freeze:          { label: "Freeze",          icon: Snowflake,      color: "text-blue-400",    desc: "Market goes flat" },
  trendShift:      { label: "Trend Shift",     icon: Wind,           color: "text-violet-400",  desc: "Reverse current trend" },
  whale:           { label: "Whale Move",      icon: Waves,          color: "text-cyan-400",    desc: "Large single-actor impact" },
  flashCrash:      { label: "Flash Crash",     icon: AlertTriangle,  color: "text-red-500",     desc: "Instant violent drop + recovery" },
};

const MODE_META: Record<string, { label: string; color: string; icon: any }> = {
  bull:  { label: "Bull",  color: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30", icon: TrendingUp },
  bear:  { label: "Bear",  color: "bg-red-500/20 text-red-400 border-red-500/30",             icon: TrendingDown },
  range: { label: "Range", color: "bg-blue-500/20 text-blue-400 border-blue-500/30",          icon: BarChart2 },
  chaos: { label: "Chaos", color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",    icon: Flame },
};

export default function AdminMarketControl() {
  const { data: status } = useMarketStatus();
  const market = useMarketWebSocket();
  const setTrend = useSetMarketTrend();
  const setVolatility = useSetMarketVolatility();
  const setSpeed = useSetMarketSpeed();
  const setMode = useSetMarketMode();
  const setPrice = useSetMarketPrice();
  const triggerEvent = useTriggerMarketEvent();
  const clearEvent = useClearMarketEvent();
  const { toast } = useToast();

  const [trendVal, setTrendVal] = useState(0);
  const [volVal, setVolVal] = useState(0.35);
  const [speedVal, setSpeedVal] = useState(500);
  const [priceInput, setPriceInput] = useState("");
  const [eventDuration, setEventDuration] = useState(8);
  const [trendDirty, setTrendDirty] = useState(false);
  const [volDirty, setVolDirty] = useState(false);
  const [speedDirty, setSpeedDirty] = useState(false);

  useEffect(() => {
    if (status) {
      if (!trendDirty) setTrendVal(status.trend);
      if (!volDirty) setVolVal(status.volatility);
      if (!speedDirty) setSpeedVal(status.speed);
    }
  }, [status, trendDirty, volDirty, speedDirty]);

  const onError = (err: any) => toast({ title: "Error", description: err?.message || "Action failed", variant: "destructive" });

  const handleApplyTrend = () => {
    setTrend.mutate(trendVal, {
      onSuccess: () => { toast({ title: "Trend updated", description: `Set to ${trendVal.toFixed(2)}` }); setTrendDirty(false); },
      onError,
    });
  };
  const handleApplyVolatility = () => {
    setVolatility.mutate(volVal, {
      onSuccess: () => { toast({ title: "Volatility updated", description: `Set to ${volVal.toFixed(2)}` }); setVolDirty(false); },
      onError,
    });
  };
  const handleApplySpeed = () => {
    setSpeed.mutate(speedVal, {
      onSuccess: () => { toast({ title: "Speed updated", description: `${speedVal}ms per tick` }); setSpeedDirty(false); },
      onError,
    });
  };
  const handleSetMode = (mode: string) => {
    setMode.mutate(mode, {
      onSuccess: () => { toast({ title: "Mode changed", description: `Switched to ${mode}` }); setTrendDirty(false); setVolDirty(false); },
      onError,
    });
  };
  const handleSetPrice = () => {
    const p = parseFloat(priceInput);
    if (!p || p <= 0) return;
    setPrice.mutate(p, {
      onSuccess: () => { toast({ title: "Price overridden", description: formatCurrency(p) }); setPriceInput(""); },
      onError,
    });
  };
  const clampedDuration = Math.max(1, Math.min(60, eventDuration));
  const handleTriggerEvent = (type: string) => {
    triggerEvent.mutate({ type, duration: clampedDuration * 1000 }, {
      onSuccess: () => toast({ title: "Event triggered", description: `${EVENT_META[type]?.label || type} for ${clampedDuration}s` }),
      onError,
    });
  };
  const handleClearEvent = () => {
    clearEvent.mutate(undefined, {
      onSuccess: () => toast({ title: "Event cleared" }),
      onError,
    });
  };

  const eventTimeLeft = status?.activeEvent ? Math.max(0, Math.ceil((status.activeEvent.endsAt - Date.now()) / 1000)) : 0;

  return (
    <motion.div initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }} className="pb-16">
      <motion.div variants={rise(0)} className="flex items-end justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Shield size={11} className="text-primary/70" />
            <RL>Admin Terminal</RL>
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight">Market Control</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className={cn("w-2 h-2 rounded-full", status ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]" : "bg-red-400")} />
            <span className="text-[10px] font-mono text-white/30">{status ? "ENGINE LIVE" : "OFFLINE"}</span>
          </div>
        </div>
      </motion.div>

      <motion.div variants={rise(0.04)} className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
        {[
          { label: "Price", value: status ? formatCurrency(status.price) : "—", color: "text-white" },
          { label: "Trend", value: status ? `${status.trend >= 0 ? "+" : ""}${status.trend.toFixed(3)}` : "—", color: status && status.trend >= 0 ? "text-emerald-400" : "text-red-400" },
          { label: "Volatility", value: status ? `${(status.volatility * 100).toFixed(0)}%` : "—", color: "text-yellow-400" },
          { label: "Speed", value: status ? `${status.speed}ms` : "—", color: "text-blue-400" },
          { label: "Ticks", value: status ? status.tickCount.toLocaleString() : "—", color: "text-white/50" },
        ].map(s => (
          <div key={s.label} className="stat-card p-4">
            <RL>{s.label}</RL>
            <p className={cn("text-xl font-mono font-bold mt-1.5 tabular-nums", s.color)}>{s.value}</p>
          </div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <motion.div variants={rise(0.06)} className="lg:col-span-2 space-y-5">
          <div className="glass-card overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.055] flex items-center gap-2">
              <Gauge size={14} className="text-primary/60" />
              <RL>Market Mode</RL>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-4 gap-3">
                {Object.entries(MODE_META).map(([key, meta]) => {
                  const Icon = meta.icon;
                  const isActive = status?.mode === key;
                  return (
                    <button
                      key={key}
                      onClick={() => handleSetMode(key)}
                      disabled={setMode.isPending}
                      className={cn(
                        "flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all duration-300 cursor-pointer",
                        isActive
                          ? cn(meta.color, "shadow-lg")
                          : "border-white/[0.06] bg-white/[0.02] text-white/40 hover:bg-white/[0.04] hover:text-white/60"
                      )}
                    >
                      <Icon size={20} />
                      <span className="text-xs font-mono font-bold uppercase tracking-wider">{meta.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="glass-card overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.055] flex items-center gap-2">
              <Activity size={14} className="text-primary/60" />
              <RL>Engine Parameters</RL>
            </div>
            <div className="p-5 space-y-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-white/50">Trend Factor</span>
                  <span className="text-xs font-mono text-white/70">{trendVal.toFixed(2)}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-mono text-red-400/60 w-6">-1</span>
                  <input
                    type="range" min={-1} max={1} step={0.01}
                    value={trendVal}
                    onChange={e => { setTrendVal(parseFloat(e.target.value)); setTrendDirty(true); }}
                    className="flex-1 accent-primary h-1.5 cursor-pointer"
                  />
                  <span className="text-[10px] font-mono text-emerald-400/60 w-6">+1</span>
                  <button onClick={handleApplyTrend} disabled={setTrend.isPending}
                    className="px-3 py-1.5 text-[10px] font-mono font-bold uppercase tracking-wider bg-primary/15 text-primary border border-primary/25 rounded-xl hover:bg-primary/25 transition-colors disabled:opacity-50">
                    Apply
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-white/50">Volatility</span>
                  <span className="text-xs font-mono text-white/70">{(volVal * 100).toFixed(0)}%</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-mono text-blue-400/60 w-6">0</span>
                  <input
                    type="range" min={0} max={1} step={0.01}
                    value={volVal}
                    onChange={e => { setVolVal(parseFloat(e.target.value)); setVolDirty(true); }}
                    className="flex-1 accent-yellow-400 h-1.5 cursor-pointer"
                  />
                  <span className="text-[10px] font-mono text-red-400/60 w-6">1</span>
                  <button onClick={handleApplyVolatility} disabled={setVolatility.isPending}
                    className="px-3 py-1.5 text-[10px] font-mono font-bold uppercase tracking-wider bg-primary/15 text-primary border border-primary/25 rounded-xl hover:bg-primary/25 transition-colors disabled:opacity-50">
                    Apply
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-white/50">Tick Speed</span>
                  <span className="text-xs font-mono text-white/70">{speedVal}ms</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-mono text-green-400/60 shrink-0">100</span>
                  <input
                    type="range" min={100} max={5000} step={100}
                    value={speedVal}
                    onChange={e => { setSpeedVal(parseInt(e.target.value)); setSpeedDirty(true); }}
                    className="flex-1 accent-blue-400 h-1.5 cursor-pointer"
                  />
                  <span className="text-[10px] font-mono text-white/30 shrink-0">5000</span>
                  <button onClick={handleApplySpeed} disabled={setSpeed.isPending}
                    className="px-3 py-1.5 text-[10px] font-mono font-bold uppercase tracking-wider bg-primary/15 text-primary border border-primary/25 rounded-xl hover:bg-primary/25 transition-colors disabled:opacity-50">
                    Apply
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-white/50">Price Override</span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    value={priceInput}
                    onChange={e => setPriceInput(e.target.value)}
                    placeholder={status ? status.price.toFixed(2) : "45000"}
                    className="flex-1 bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2 text-sm font-mono text-white placeholder:text-white/20 focus:outline-none focus:border-primary/40"
                  />
                  <button onClick={handleSetPrice} disabled={setPrice.isPending || !priceInput}
                    className="px-3 py-2 text-[10px] font-mono font-bold uppercase tracking-wider bg-red-500/15 text-red-400 border border-red-500/25 rounded-xl hover:bg-red-500/25 transition-colors disabled:opacity-30">
                    Override
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div variants={rise(0.08)} className="space-y-5">
          {status?.activeEvent && (
            <div className="glass-card overflow-hidden border-yellow-500/20">
              <div className="px-5 py-4 border-b border-white/[0.055] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Radio size={14} className="text-yellow-400 animate-pulse" />
                  <RL>Active Event</RL>
                </div>
                <button onClick={handleClearEvent} disabled={clearEvent.isPending}
                  className="flex items-center gap-1 px-2 py-1 text-[9px] font-mono text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg hover:bg-red-500/20 transition-colors">
                  <XCircle size={10} /> Kill
                </button>
              </div>
              <div className="p-5">
                <div className="flex items-center gap-3 mb-3">
                  {EVENT_META[status.activeEvent.type] && (() => {
                    const Icon = EVENT_META[status.activeEvent.type].icon;
                    return <Icon size={24} className={EVENT_META[status.activeEvent.type].color} />;
                  })()}
                  <div>
                    <p className="text-sm font-bold text-white">{status.activeEvent.label}</p>
                    <p className="text-[10px] font-mono text-white/30">Impact: {status.activeEvent.impact.toFixed(3)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Timer size={12} className="text-white/30" />
                  <span className="text-xs font-mono text-yellow-400">{eventTimeLeft}s remaining</span>
                </div>
                <div className="mt-2 h-1 bg-white/[0.06] rounded-full overflow-hidden">
                  <div className="h-full bg-yellow-400/50 rounded-full transition-all duration-1000"
                    style={{ width: `${Math.min(100, (eventTimeLeft / Math.max(1, clampedDuration)) * 100)}%` }} />
                </div>
              </div>
            </div>
          )}

          <div className="glass-card overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.055] flex items-center gap-2">
              <Zap size={14} className="text-primary/60" />
              <RL>Trigger Event</RL>
            </div>
            <div className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-[10px] text-white/40">Duration:</span>
                <input
                  type="number" min={1} max={60} value={eventDuration}
                  onChange={e => setEventDuration(parseInt(e.target.value) || 8)}
                  className="w-14 bg-white/[0.04] border border-white/[0.08] rounded-lg px-2 py-1 text-xs font-mono text-white text-center focus:outline-none focus:border-primary/40"
                />
                <span className="text-[10px] text-white/30 font-mono">seconds</span>
              </div>
              <div className="space-y-1.5">
                {Object.entries(EVENT_META).map(([key, meta]) => {
                  const Icon = meta.icon;
                  return (
                    <button
                      key={key}
                      onClick={() => handleTriggerEvent(key)}
                      disabled={triggerEvent.isPending || !!status?.activeEvent}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] transition-all group disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <Icon size={14} className={cn(meta.color, "group-hover:scale-110 transition-transform")} />
                      <div className="flex-1 text-left">
                        <span className="text-xs font-medium text-white/70 group-hover:text-white/90">{meta.label}</span>
                        <p className="text-[9px] font-mono text-white/20">{meta.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="glass-card overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.055] flex items-center gap-2">
              <Target size={14} className="text-primary/60" />
              <RL>System Info</RL>
            </div>
            <div className="p-5 space-y-3">
              {[
                { label: "History Buffer", value: `${status?.historyLen ?? 0} / 500 ticks` },
                { label: "Event Impact", value: status ? status.eventImpact.toFixed(4) : "0" },
                { label: "Engine Speed", value: `${status?.speed ?? 500}ms / tick` },
                { label: "WS Clients", value: market.connected ? "Connected" : "Disconnected" },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between">
                  <span className="text-[10px] text-white/30 font-mono">{item.label}</span>
                  <span className="text-xs font-mono text-white/60">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {market.bots.length > 0 && (
        <motion.div variants={rise(0.1)} className="mt-6">
          <div className="glass-card overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.055] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity size={14} className="text-emerald-400/60" />
                <RL>Live Bot Positions</RL>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[9px] font-mono text-emerald-400/50">
                  {market.bots.filter(b => b.position).length}/{market.bots.length} in position
                </span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/[0.05]">
                    {["Bot", "Pair", "Position", "P&L", "Unrealized", "Trades", "Condition", "Last Action"].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-[8px] font-mono tracking-[0.2em] text-white/20 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {market.bots.map(bot => (
                    <tr key={bot.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                      <td className="px-4 py-3 text-xs font-semibold text-white/80">{bot.name}</td>
                      <td className="px-4 py-3 text-[10px] font-mono text-white/40">{bot.pair}</td>
                      <td className="px-4 py-3">
                        {bot.position ? (
                          <span className={cn(
                            "text-[9px] font-mono font-bold px-2 py-0.5 rounded uppercase",
                            bot.position === "long" ? "bg-emerald-400/10 text-emerald-400 border border-emerald-400/20" : "bg-red-400/10 text-red-400 border border-red-400/20"
                          )}>
                            {bot.position}
                          </span>
                        ) : (
                          <span className="text-[9px] font-mono text-white/15">idle</span>
                        )}
                      </td>
                      <td className={cn("px-4 py-3 text-[11px] font-mono font-bold tabular-nums", bot.pnl >= 0 ? "text-emerald-400/80" : "text-red-400/70")}>
                        {bot.pnl >= 0 ? "+" : ""}${bot.pnl.toFixed(2)}
                      </td>
                      <td className={cn("px-4 py-3 text-[11px] font-mono tabular-nums", bot.unrealizedPnl >= 0 ? "text-emerald-400/50" : "text-red-400/50")}>
                        {bot.unrealizedPnl >= 0 ? "+" : ""}${bot.unrealizedPnl.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-[11px] font-mono text-white/40 tabular-nums">{bot.trades}</td>
                      <td className="px-4 py-3 text-[9px] font-mono text-white/30">{bot.marketCondition}</td>
                      <td className="px-4 py-3 text-[9px] font-mono text-white/25 max-w-[200px] truncate">{bot.lastAction}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
