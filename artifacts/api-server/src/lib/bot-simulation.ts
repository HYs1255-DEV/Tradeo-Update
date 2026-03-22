import { state } from "../engine/state.js";

export type RiskLevel = "Low" | "Medium" | "High";

const RISK_PARAMS: Record<string, {
  tradesPerDay: number;
  winRate: number;
  avgWinPct: number;
  avgLossPct: number;
  unrealizedRangePct: number;
  openPositions: [number, number];
}> = {
  Low: {
    tradesPerDay: 1.5,
    winRate: 0.65,
    avgWinPct: 0.012,
    avgLossPct: 0.007,
    unrealizedRangePct: 0.008,
    openPositions: [0, 2],
  },
  Medium: {
    tradesPerDay: 3.0,
    winRate: 0.60,
    avgWinPct: 0.022,
    avgLossPct: 0.013,
    unrealizedRangePct: 0.018,
    openPositions: [1, 4],
  },
  High: {
    tradesPerDay: 5.5,
    winRate: 0.55,
    avgWinPct: 0.038,
    avgLossPct: 0.024,
    unrealizedRangePct: 0.032,
    openPositions: [2, 6],
  },
};

const STRATEGY_MODIFIERS: Record<string, {
  favoredModes: string[];
  tradeMultiplier: (ms: typeof state) => number;
  winRateBonus: (ms: typeof state) => number;
}> = {
  titanflow: {
    favoredModes: ["bull", "bear"],
    tradeMultiplier: (ms) => {
      const trendStr = Math.abs(ms.trend);
      return (ms.mode === "bull" || ms.mode === "bear") ? 1.0 + trendStr * 2.0 : 0.6;
    },
    winRateBonus: (ms) => (ms.mode === "bull" || ms.mode === "bear") ? 0.08 : -0.03,
  },
  novagrid: {
    favoredModes: ["range"],
    tradeMultiplier: (ms) => ms.mode === "range" || ms.volatility < 0.3 ? 1.3 : 0.7,
    winRateBonus: (ms) => ms.mode === "range" ? 0.06 : ms.mode === "chaos" ? -0.08 : 0,
  },
  voltaedge: {
    favoredModes: ["bull", "chaos"],
    tradeMultiplier: (ms) => {
      const isMomentum = ms.volatility > 0.3 || ms.mode === "bull";
      return isMomentum ? 1.2 : 0.7;
    },
    winRateBonus: (ms) => ms.volatility > 0.4 ? 0.05 : -0.02,
  },
  apex: {
    favoredModes: ["chaos", "bull", "bear"],
    tradeMultiplier: (ms) => 1.0 + ms.volatility * 1.5,
    winRateBonus: (ms) => ms.volatility > 0.5 ? 0.04 : ms.volatility < 0.15 ? -0.05 : 0,
  },
  orbit: {
    favoredModes: ["range"],
    tradeMultiplier: (ms) => {
      const isOverextended = ms.volatility > 0.3 && ms.mode !== "chaos";
      return isOverextended ? 1.2 : ms.mode === "range" ? 1.1 : 0.8;
    },
    winRateBonus: (ms) => ms.mode === "range" ? 0.05 : ms.mode === "chaos" ? -0.06 : 0.02,
  },
  blackwave: {
    favoredModes: ["chaos"],
    tradeMultiplier: (ms) => {
      if (ms.activeEvent) return 1.8;
      if (ms.mode === "chaos") return 1.5;
      return 0.6;
    },
    winRateBonus: (ms) => ms.activeEvent ? 0.06 : ms.mode === "chaos" ? 0.03 : -0.04,
  },
};

function seededRandom(seed: number, offset: number = 0): number {
  const x = Math.sin(seed * 9301 + offset * 49297 + 233723) * 93701;
  return x - Math.floor(x);
}

function getMarketConditionLabel(): string {
  const { mode, activeEvent, trend, volatility } = state;
  if (activeEvent) return `Event: ${activeEvent.label}`;
  if (mode === "chaos") return "High Chaos";
  if (mode === "bull" && trend > 0.01) return "Strong Uptrend";
  if (mode === "bull") return "Bullish";
  if (mode === "bear" && trend < -0.01) return "Strong Downtrend";
  if (mode === "bear") return "Bearish";
  if (volatility < 0.2) return "Low Volatility Range";
  if (volatility > 0.6) return "High Volatility";
  return "Ranging";
}

export function simulateInstance(opts: {
  instanceId: number;
  capital: number;
  riskLevel: string;
  strategyType?: string;
  startedAt: Date;
  lastExecutionAt: Date | null;
  currentRealizedPnl: number;
  currentTotalTrades: number;
  currentWinRate: number;
  botWinRateRef: number;
}): {
  realizedPnl: number;
  unrealizedPnl: number;
  totalTrades: number;
  openPositions: number;
  closedPositions: number;
  winRate: number;
  bestTrade: number | null;
  worstTrade: number | null;
  lastExecutionAt: Date;
  marketCondition: string;
} {
  const params = RISK_PARAMS[opts.riskLevel] ?? RISK_PARAMS["Medium"];
  const capital = opts.capital;
  const marketCondition = getMarketConditionLabel();

  if (capital <= 0) {
    return {
      realizedPnl: opts.currentRealizedPnl,
      unrealizedPnl: 0,
      totalTrades: opts.currentTotalTrades,
      openPositions: 0,
      closedPositions: opts.currentTotalTrades,
      winRate: opts.currentWinRate,
      bestTrade: null,
      worstTrade: null,
      lastExecutionAt: opts.lastExecutionAt ?? opts.startedAt,
      marketCondition,
    };
  }

  const stratKey = normalizeStrategyKey(opts.strategyType);
  const modifier = STRATEGY_MODIFIERS[stratKey];

  const tradeMult = modifier ? modifier.tradeMultiplier(state) : 1.0;
  const winRateBonus = modifier ? modifier.winRateBonus(state) : 0;

  const now = new Date();
  const lastExec = opts.lastExecutionAt ?? opts.startedAt;
  const hoursElapsed = Math.max(0, (now.getTime() - lastExec.getTime()) / 3_600_000);
  const daysElapsed = hoursElapsed / 24;

  const newTradesRaw = daysElapsed * params.tradesPerDay * tradeMult;
  const newTrades = Math.min(Math.round(newTradesRaw), 30);

  let newRealizedPnl = 0;
  let wins = 0;
  let bestTrade: number | null = null;
  let worstTrade: number | null = null;
  const dayNumber = Math.floor(opts.startedAt.getTime() / 86_400_000);

  const effectiveWinRate = Math.max(0.2, Math.min(0.9, params.winRate + winRateBonus));

  for (let i = 0; i < newTrades; i++) {
    const seed = opts.instanceId * 1000 + opts.currentTotalTrades + i;
    const r = seededRandom(seed, dayNumber);
    const isWin = r < effectiveWinRate;
    const sizeSeed = seededRandom(seed, dayNumber + 1);
    const sizeFactor = 0.7 + sizeSeed * 0.6;
    const pct = isWin
      ? params.avgWinPct * sizeFactor
      : -params.avgLossPct * sizeFactor;
    const tradePnl = parseFloat((capital * pct).toFixed(2));
    newRealizedPnl += tradePnl;
    if (isWin) wins++;
    if (bestTrade === null || tradePnl > bestTrade) bestTrade = tradePnl;
    if (worstTrade === null || tradePnl < worstTrade) worstTrade = tradePnl;
  }

  const unrealizedSeed = seededRandom(opts.instanceId, now.getHours());
  const unrealizedSign = unrealizedSeed > 0.5 ? 1 : -1;
  const unrealizedMag = seededRandom(opts.instanceId + 7, now.getHours() + 1);
  const unrealizedPnl = parseFloat((capital * params.unrealizedRangePct * unrealizedMag * unrealizedSign).toFixed(2));

  const openSeed = seededRandom(opts.instanceId + 3, now.getHours());
  const openPositions = Math.round(
    params.openPositions[0] +
    openSeed * (params.openPositions[1] - params.openPositions[0])
  );

  const totalTrades = opts.currentTotalTrades + newTrades;
  const totalWins = Math.round(opts.currentWinRate / 100 * opts.currentTotalTrades) + wins;
  const newWinRate = totalTrades > 0
    ? Math.round((totalWins / totalTrades) * 100)
    : opts.botWinRateRef;

  return {
    realizedPnl: parseFloat((opts.currentRealizedPnl + newRealizedPnl).toFixed(2)),
    unrealizedPnl,
    totalTrades,
    openPositions,
    closedPositions: totalTrades - openPositions,
    winRate: Math.min(99, Math.max(0, newWinRate)),
    bestTrade,
    worstTrade,
    lastExecutionAt: now,
    marketCondition,
  };
}

function normalizeStrategyKey(strategyType: string | undefined | null): string {
  if (!strategyType) return "titanflow";
  const normalized = strategyType.toLowerCase().replace(/[\s\-_]/g, "");
  if (normalized.includes("titanflow") || normalized.includes("multitimeframe") || normalized.includes("multitime")) return "titanflow";
  if (normalized.includes("novagrid") || normalized.includes("smartgrid") || normalized.includes("adaptivegrid")) return "novagrid";
  if (normalized.includes("voltaedge") || normalized.includes("momentum") || normalized.includes("breakout")) return "voltaedge";
  if (normalized.includes("apex") || normalized.includes("sniper") || normalized.includes("scalp") || normalized.includes("precision")) return "apex";
  if (normalized.includes("orbit") || normalized.includes("reversal") || normalized.includes("reversion") || normalized.includes("mean")) return "orbit";
  if (normalized.includes("blackwave") || normalized.includes("vip") || normalized.includes("discretionary")) return "blackwave";
  if (normalized.includes("grid")) return "novagrid";
  if (normalized.includes("trend")) return "titanflow";
  return "titanflow";
}

export function buildChartData(
  instanceId: number,
  startedAt: Date,
  capital: number,
  realizedPnl: number,
  riskLevel: string
): { t: string; v: number }[] {
  const params = RISK_PARAMS[riskLevel] ?? RISK_PARAMS["Medium"];
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  const dayNumber = Math.floor(startedAt.getTime() / 86_400_000);
  let runningPnl = 0;

  return days.map((t, i) => {
    const seed = instanceId * 100 + dayNumber + i;
    const r = seededRandom(seed);
    const isWin = r < params.winRate;
    const sizeSeed = seededRandom(seed, 1);
    const pct = isWin ? params.avgWinPct * (0.8 + sizeSeed * 0.4) : -params.avgLossPct * (0.8 + sizeSeed * 0.4);
    runningPnl += capital * pct;
    return { t, v: Math.round(capital + runningPnl) };
  });
}
