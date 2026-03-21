/**
 * Lightweight deterministic bot simulation engine.
 * Generates realistic P&L progression without a background scheduler.
 * Called lazily when active instances are fetched.
 */

export type RiskLevel = "Low" | "Medium" | "High";

// Per-risk parameters
const RISK_PARAMS: Record<string, {
  tradesPerDay: number;
  winRate: number;
  avgWinPct: number;
  avgLossPct: number;
  unrealizedRangePct: number;
  openPositions: [number, number]; // [min, max]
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

/** Deterministic pseudo-random number generator seeded by instanceId + day */
function seededRandom(seed: number, offset: number = 0): number {
  const x = Math.sin(seed * 9301 + offset * 49297 + 233723) * 93701;
  return x - Math.floor(x);
}

/** Simulate how the instance has evolved since it was last updated */
export function simulateInstance(opts: {
  instanceId: number;
  capital: number;
  riskLevel: string;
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
} {
  const params = RISK_PARAMS[opts.riskLevel] ?? RISK_PARAMS["Medium"];
  const capital = opts.capital;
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
    };
  }

  const now = new Date();
  const lastExec = opts.lastExecutionAt ?? opts.startedAt;
  const hoursElapsed = Math.max(0, (now.getTime() - lastExec.getTime()) / 3_600_000);
  const daysElapsed = hoursElapsed / 24;

  // New trades since last execution (capped to avoid absurd jumps)
  const newTradesRaw = daysElapsed * params.tradesPerDay;
  const newTrades = Math.min(Math.round(newTradesRaw), 30);

  let newRealizedPnl = 0;
  let wins = 0;
  let bestTrade: number | null = null;
  let worstTrade: number | null = null;
  const dayNumber = Math.floor(opts.startedAt.getTime() / 86_400_000);

  for (let i = 0; i < newTrades; i++) {
    const seed = opts.instanceId * 1000 + opts.currentTotalTrades + i;
    const r = seededRandom(seed, dayNumber);
    const isWin = r < params.winRate;
    const sizeSeed = seededRandom(seed, dayNumber + 1);
    const sizeFactor = 0.7 + sizeSeed * 0.6; // 0.7x–1.3x of avg
    const pct = isWin
      ? params.avgWinPct * sizeFactor
      : -params.avgLossPct * sizeFactor;
    const tradePnl = parseFloat((capital * pct).toFixed(2));
    newRealizedPnl += tradePnl;
    if (isWin) wins++;
    if (bestTrade === null || tradePnl > bestTrade) bestTrade = tradePnl;
    if (worstTrade === null || tradePnl < worstTrade) worstTrade = tradePnl;
  }

  // Unrealized P&L — open positions swing
  const unrealizedSeed = seededRandom(opts.instanceId, now.getHours());
  const unrealizedSign = unrealizedSeed > 0.5 ? 1 : -1;
  const unrealizedMag = seededRandom(opts.instanceId + 7, now.getHours() + 1);
  const unrealizedPnl = parseFloat((capital * params.unrealizedRangePct * unrealizedMag * unrealizedSign).toFixed(2));

  // Open positions
  const openSeed = seededRandom(opts.instanceId + 3, now.getHours());
  const openPositions = Math.round(
    params.openPositions[0] +
    openSeed * (params.openPositions[1] - params.openPositions[0])
  );

  // Win rate blend: blend new trades into existing win rate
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
  };
}

/** Build deterministic sparkline chart data for an instance */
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
