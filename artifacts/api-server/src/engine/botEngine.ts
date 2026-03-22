import { state } from "./state.js";

export type BotStrategy = "titanflow" | "novagrid" | "voltaedge" | "apex" | "orbit" | "blackwave";

export interface Bot {
  id: string;
  name: string;
  pair: string;
  strategy: BotStrategy;
  capital: number;
  position: "long" | "short" | null;
  entryPrice: number | null;
  pnl: number;
  unrealizedPnl: number;
  trades: number;
  lastAction: string;
  active: boolean;
  marketCondition: string;
  ticksInPosition: number;
}

interface BotDef {
  id: string;
  name: string;
  pair: string;
  strategy: BotStrategy;
  capital: number;
}

const BOT_DEFS: BotDef[] = [
  { id: "bot-titanflow",  name: "TitanFlow",       pair: "BTC/USDT", strategy: "titanflow",  capital: 2500 },
  { id: "bot-novagrid",   name: "NovaGrid X",      pair: "ETH/USDT", strategy: "novagrid",   capital: 1000 },
  { id: "bot-voltaedge",  name: "VoltaEdge",        pair: "SOL/USDT", strategy: "voltaedge",  capital: 1500 },
  { id: "bot-apex",       name: "Apex Sniper",      pair: "BTC/USDT", strategy: "apex",       capital: 3000 },
  { id: "bot-orbit",      name: "Orbit Reversal",   pair: "BNB/USDT", strategy: "orbit",      capital: 1200 },
  { id: "bot-blackwave",  name: "BlackWave VIP",    pair: "ETH/USDT", strategy: "blackwave",  capital: 5000 },
];

function makeBot(def: BotDef): Bot {
  return {
    id: def.id,
    name: def.name,
    pair: def.pair,
    strategy: def.strategy,
    capital: def.capital,
    position: null,
    entryPrice: null,
    pnl: 0,
    unrealizedPnl: 0,
    trades: 0,
    lastAction: "Initializing",
    active: true,
    marketCondition: "Initializing",
    ticksInPosition: 0,
  };
}

export const bots: Bot[] = BOT_DEFS.map(makeBot);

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

function getMA(len: number): number {
  const h = state.history;
  if (h.length < len) return state.price;
  const slice = h.slice(-len);
  return slice.reduce((s, t) => s + t.price, 0) / slice.length;
}

function getMomentum(len: number): number {
  const h = state.history;
  if (h.length < len + 1) return 0;
  const old = h[h.length - 1 - len].price;
  return (state.price - old) / old;
}

function closePosition(bot: Bot, price: number, label: string): void {
  if (!bot.position || bot.entryPrice === null) return;
  const pctMove = (price - bot.entryPrice) / bot.entryPrice;
  const dir = bot.position === "long" ? 1 : -1;
  const realized = bot.capital * pctMove * dir;
  bot.pnl += realized;
  bot.trades++;
  bot.lastAction = `${label} ${realized >= 0 ? "+" : ""}$${realized.toFixed(2)}`;
  bot.position = null;
  bot.entryPrice = null;
  bot.ticksInPosition = 0;
}

function enterPosition(bot: Bot, price: number, dir: "long" | "short", label: string): void {
  bot.position = dir;
  bot.entryPrice = price;
  bot.ticksInPosition = 0;
  bot.lastAction = `${label} at $${price.toFixed(0)}`;
}

export function updateBots(price: number, prevPrice: number): void {
  const conditionLabel = getMarketConditionLabel();

  for (const bot of bots) {
    if (!bot.active) continue;
    bot.marketCondition = conditionLabel;
    if (bot.position) bot.ticksInPosition++;

    switch (bot.strategy) {
      case "titanflow":  updateTitanFlow(bot, price); break;
      case "novagrid":   updateNovaGrid(bot, price); break;
      case "voltaedge":  updateVoltaEdge(bot, price); break;
      case "apex":       updateApexSniper(bot, price); break;
      case "orbit":      updateOrbitReversal(bot, price); break;
      case "blackwave":  updateBlackWave(bot, price); break;
    }

    if (bot.position && bot.entryPrice !== null) {
      const mult = bot.position === "long" ? 1 : -1;
      bot.unrealizedPnl = bot.capital * ((price - bot.entryPrice) / bot.entryPrice) * mult;
    } else {
      bot.unrealizedPnl = 0;
    }
  }
}

/**
 * TitanFlow — Trend follower
 * Reads the market trend/mode set by admin. Goes long in bull, short in bear.
 * Holds positions for a long time to ride the trend. Only exits when trend reverses
 * or take-profit/stop-loss is hit.
 */
function updateTitanFlow(bot: Bot, price: number): void {
  const { trend, mode } = state;
  const ma20 = getMA(20);
  const ma50 = getMA(50);
  const trendDir = ma20 > ma50 ? "long" : "short";
  const trendStrength = Math.abs(trend);

  if (!bot.position) {
    if (mode === "bull" || trend > 0.005) {
      enterPosition(bot, price, "long", `Trend long (${mode}, str ${(trendStrength * 100).toFixed(0)}%)`);
    } else if (mode === "bear" || trend < -0.005) {
      enterPosition(bot, price, "short", `Trend short (${mode}, str ${(trendStrength * 100).toFixed(0)}%)`);
    } else {
      enterPosition(bot, price, trendDir, `MA crossover ${trendDir}`);
    }
  } else {
    const pctMove = bot.entryPrice ? (price - bot.entryPrice) / bot.entryPrice : 0;
    const dir = bot.position === "long" ? 1 : -1;
    const profit = pctMove * dir;

    const shouldReverse =
      (bot.position === "long" && mode === "bear" && bot.ticksInPosition > 10) ||
      (bot.position === "short" && mode === "bull" && bot.ticksInPosition > 10);

    const takeProfit = 0.008 + trendStrength * 0.015;
    const stopLoss = -0.006;

    if (shouldReverse) {
      closePosition(bot, price, "Trend reversal exit");
    } else if (profit > takeProfit && bot.ticksInPosition > 20) {
      closePosition(bot, price, "Trend take-profit");
    } else if (profit < stopLoss && bot.ticksInPosition > 8) {
      closePosition(bot, price, "Trend stop-loss");
    }
  }
}

/**
 * NovaGrid X — Grid/range trader
 * Thrives in range mode. Places trades at grid levels — buys low, sells high.
 * Uses mean reversion from MA. In trending markets, trades are smaller and quicker.
 */
function updateNovaGrid(bot: Bot, price: number): void {
  const { mode, volatility } = state;
  const ma20 = getMA(20);
  const deviation = (price - ma20) / ma20;
  const gridSize = 0.002 + volatility * 0.004;

  if (!bot.position) {
    if (deviation < -gridSize) {
      enterPosition(bot, price, "long", `Grid buy (dev ${(deviation * 100).toFixed(2)}%)`);
    } else if (deviation > gridSize) {
      enterPosition(bot, price, "short", `Grid sell (dev ${(deviation * 100).toFixed(2)}%)`);
    } else if (bot.ticksInPosition === 0 && state.tickCount > 5) {
      enterPosition(bot, price, deviation < 0 ? "long" : "short",
        `Grid level entry (dev ${(deviation * 100).toFixed(2)}%)`);
    }
  } else {
    const pctMove = bot.entryPrice ? (price - bot.entryPrice) / bot.entryPrice : 0;
    const dir = bot.position === "long" ? 1 : -1;
    const profit = pctMove * dir;

    const target = mode === "range" ? gridSize * 1.5 : gridSize;
    const stop = -gridSize * 2;

    if (profit > target) {
      closePosition(bot, price, "Grid take-profit");
    } else if (profit < stop) {
      closePosition(bot, price, "Grid stop-loss");
    } else if (bot.ticksInPosition > 60 && Math.abs(profit) < gridSize * 0.3) {
      closePosition(bot, price, "Grid timeout flat");
    }
  }
}

/**
 * VoltaEdge — Momentum trader
 * Detects strong price impulses (fast moves). Enters in the direction of momentum.
 * Requires a minimum velocity to enter. Rides the wave, exits when momentum fades.
 */
function updateVoltaEdge(bot: Bot, price: number): void {
  const { volatility, mode, activeEvent } = state;
  const mom5 = getMomentum(5);
  const mom15 = getMomentum(15);
  const impulse = Math.abs(mom5);

  if (!bot.position) {
    const threshold = volatility > 0.5 ? 0.001 : 0.002;
    if (impulse > threshold) {
      const dir = mom5 > 0 ? "long" : "short";
      enterPosition(bot, price, dir,
        `Momentum ${dir} (impulse ${(mom5 * 100).toFixed(3)}%)`);
    } else if (mode === "bull") {
      enterPosition(bot, price, "long", "Momentum follow bull");
    } else if (mode === "bear") {
      enterPosition(bot, price, "short", "Momentum follow bear");
    } else if (activeEvent) {
      const dir = mom5 >= 0 ? "long" : "short";
      enterPosition(bot, price, dir, `Event momentum ${dir}`);
    }
  } else {
    const pctMove = bot.entryPrice ? (price - bot.entryPrice) / bot.entryPrice : 0;
    const dir = bot.position === "long" ? 1 : -1;
    const profit = pctMove * dir;

    const momentumFading = (bot.position === "long" && mom5 < -0.001) ||
                           (bot.position === "short" && mom5 > 0.001);

    if (profit > 0.006 + volatility * 0.005) {
      closePosition(bot, price, "Momentum take-profit");
    } else if (profit < -0.004) {
      closePosition(bot, price, "Momentum stop-loss");
    } else if (momentumFading && bot.ticksInPosition > 8 && profit > 0.001) {
      closePosition(bot, price, "Momentum fading exit");
    } else if (bot.ticksInPosition > 40) {
      closePosition(bot, price, "Momentum time exit");
    }
  }
}

/**
 * Apex Sniper — Precision scalper
 * Very fast entries/exits on micro price moves. Reads short-term momentum (3-5 ticks).
 * Tight stops. Small targets. High frequency. Reacts to every small market move.
 */
function updateApexSniper(bot: Bot, price: number): void {
  const { volatility } = state;
  const mom3 = getMomentum(3);
  const mom10 = getMomentum(10);

  if (!bot.position) {
    if (Math.abs(mom3) > 0.0005) {
      const dir = mom3 > 0 ? "long" : "short";
      enterPosition(bot, price, dir,
        `Scalp ${dir} (Δ3 ${(mom3 * 100).toFixed(3)}%)`);
    } else {
      const dir = mom10 >= 0 ? "long" : "short";
      enterPosition(bot, price, dir, `Scalp micro ${dir}`);
    }
  } else {
    const pctMove = bot.entryPrice ? (price - bot.entryPrice) / bot.entryPrice : 0;
    const dir = bot.position === "long" ? 1 : -1;
    const profit = pctMove * dir;

    const target = 0.002 + volatility * 0.002;
    const stop = -0.0015;

    if (profit > target) {
      closePosition(bot, price, "Scalp take-profit");
    } else if (profit < stop) {
      closePosition(bot, price, "Scalp stop-loss");
    } else if (bot.ticksInPosition > 15) {
      closePosition(bot, price, "Scalp time exit");
    }
  }
}

/**
 * Orbit Reversal — Mean-reversion contrarian
 * Goes AGAINST strong moves. Buys when price drops hard below MA, sells when it spikes above.
 * Profits when price returns to the mean. Performs well in range, badly in strong trends.
 */
function updateOrbitReversal(bot: Bot, price: number): void {
  const { mode, volatility } = state;
  const ma30 = getMA(30);
  const deviation = (price - ma30) / ma30;
  const reversionThreshold = 0.003 + volatility * 0.004;

  if (!bot.position) {
    if (deviation > reversionThreshold) {
      enterPosition(bot, price, "short",
        `Reversion short (overextended +${(deviation * 100).toFixed(2)}%)`);
    } else if (deviation < -reversionThreshold) {
      enterPosition(bot, price, "long",
        `Reversion long (overextended ${(deviation * 100).toFixed(2)}%)`);
    } else if (Math.abs(deviation) > reversionThreshold * 0.5) {
      const dir = deviation > 0 ? "short" : "long";
      enterPosition(bot, price, dir, `Reversion anticipation ${dir}`);
    } else {
      const dir = deviation > 0 ? "short" : "long";
      enterPosition(bot, price, dir, `Reversion watch ${dir}`);
    }
  } else {
    const pctMove = bot.entryPrice ? (price - bot.entryPrice) / bot.entryPrice : 0;
    const dir = bot.position === "long" ? 1 : -1;
    const profit = pctMove * dir;

    const newDeviation = (price - ma30) / ma30;
    const reverted = Math.abs(newDeviation) < 0.001;

    if (profit > 0.005) {
      closePosition(bot, price, "Reversion take-profit");
    } else if (profit < -0.005) {
      closePosition(bot, price, "Reversion stop-loss");
    } else if (reverted && profit > 0.001 && bot.ticksInPosition > 5) {
      closePosition(bot, price, "Mean reverted");
    } else if (bot.ticksInPosition > 50) {
      closePosition(bot, price, "Reversion time exit");
    }
  }
}

/**
 * BlackWave VIP — Chaos/event-driven AI
 * Specifically reacts to market events triggered by admin. During events (pump, crash, etc.)
 * takes aggressive positions. During calm, follows regime detection.
 * Best bot during admin-triggered events.
 */
function updateBlackWave(bot: Bot, price: number): void {
  const { activeEvent, volatility, mode, trend } = state;
  const mom5 = getMomentum(5);
  const mom20 = getMomentum(20);
  const isEvent = !!activeEvent;
  const isHighVol = volatility > 0.5 || mode === "chaos";

  if (!bot.position) {
    if (isEvent) {
      const eventType = activeEvent!.type;
      if (eventType === "pump" || eventType === "whale") {
        enterPosition(bot, price, "long", `Event-driven long (${eventType})`);
      } else if (eventType === "crash" || eventType === "flashCrash") {
        enterPosition(bot, price, "short", `Event-driven short (${eventType})`);
      } else if (eventType === "trendShift") {
        const dir = mom5 >= 0 ? "long" : "short";
        enterPosition(bot, price, dir, `Trend shift ${dir}`);
      } else {
        const dir = mom5 >= 0 ? "long" : "short";
        enterPosition(bot, price, dir, `Event ${eventType} ${dir}`);
      }
    } else if (isHighVol) {
      const dir = mom5 > 0 ? "long" : "short";
      enterPosition(bot, price, dir, `Chaos regime ${dir}`);
    } else {
      if (mode === "bull") {
        enterPosition(bot, price, "long", "Regime detection: bullish");
      } else if (mode === "bear") {
        enterPosition(bot, price, "short", "Regime detection: bearish");
      } else {
        const dir = mom20 >= 0 ? "long" : "short";
        enterPosition(bot, price, dir, `Regime scan ${dir}`);
      }
    }
  } else {
    const pctMove = bot.entryPrice ? (price - bot.entryPrice) / bot.entryPrice : 0;
    const dir = bot.position === "long" ? 1 : -1;
    const profit = pctMove * dir;

    const target = isEvent ? 0.012 : (isHighVol ? 0.008 : 0.006);
    const stop = isEvent ? -0.008 : -0.005;

    const shouldFlip = isEvent && (
      (activeEvent!.type === "crash" && bot.position === "long" && bot.ticksInPosition > 3) ||
      (activeEvent!.type === "pump" && bot.position === "short" && bot.ticksInPosition > 3)
    );

    if (shouldFlip) {
      closePosition(bot, price, `Event flip (wrong side of ${activeEvent!.type})`);
    } else if (profit > target) {
      closePosition(bot, price, "AI take-profit");
    } else if (profit < stop) {
      closePosition(bot, price, "AI stop-loss");
    } else if (!isEvent && bot.ticksInPosition > 40) {
      closePosition(bot, price, "Regime exit");
    }
  }
}
