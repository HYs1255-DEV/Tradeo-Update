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
    lastAction: "waiting",
    active: true,
    marketCondition: "Initializing",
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

function forceEntry(bot: Bot, price: number): void {
  bot.position = Math.random() > 0.5 ? "long" : "short";
  bot.entryPrice = price;
  bot.lastAction = `Auto entry ${bot.position} at $${price.toFixed(0)}`;
}

export function updateBots(price: number, prevPrice: number): void {
  const priceChange = (price - prevPrice) / prevPrice;
  const conditionLabel = getMarketConditionLabel();

  for (const bot of bots) {
    if (!bot.active) continue;
    bot.marketCondition = conditionLabel;

    switch (bot.strategy) {
      case "titanflow":  updateTitanFlow(bot, price, priceChange); break;
      case "novagrid":   updateNovaGrid(bot, price, priceChange); break;
      case "voltaedge":  updateVoltaEdge(bot, price, priceChange); break;
      case "apex":       updateApexSniper(bot, price, priceChange); break;
      case "orbit":      updateOrbitReversal(bot, price, priceChange); break;
      case "blackwave":  updateBlackWave(bot, price, priceChange); break;
    }

    if (!bot.position) {
      forceEntry(bot, price);
    }

    if (bot.position && bot.entryPrice !== null) {
      const mult = bot.position === "long" ? 1 : -1;
      bot.unrealizedPnl = bot.capital * ((price - bot.entryPrice) / bot.entryPrice) * mult;
    } else {
      bot.unrealizedPnl = 0;
    }
  }
}

function closePosition(bot: Bot, price: number, label: string): void {
  if (!bot.position || bot.entryPrice === null) return;
  const pctMove = (price - bot.entryPrice) / bot.entryPrice;
  const dir = bot.position === "long" ? 1 : -1;
  const realized = bot.capital * pctMove * dir;
  bot.pnl += realized;
  bot.trades++;
  bot.lastAction = `${label} P&L: ${realized >= 0 ? "+" : ""}$${realized.toFixed(2)}`;
  bot.position = null;
  bot.entryPrice = null;
}

function updateTitanFlow(bot: Bot, price: number, change: number): void {
  const { trend, mode } = state;
  const trendStrength = Math.abs(trend);
  const isTrending = mode === "bull" || mode === "bear";

  if (!bot.position) {
    bot.position = trend > 0 ? "long" : (trend < 0 ? "short" : (Math.random() > 0.5 ? "long" : "short"));
    bot.entryPrice = price;
    bot.lastAction = `Trend entry ${bot.position} at $${price.toFixed(0)} (strength: ${(trendStrength * 100).toFixed(0)}%)`;
  } else {
    const pctMove = bot.entryPrice ? (price - bot.entryPrice) / bot.entryPrice : 0;
    const dir = bot.position === "long" ? 1 : -1;
    const profit = pctMove * dir;
    const target = isTrending ? 0.008 + trendStrength * 0.01 : 0.004;
    const stop = -0.005;
    if (profit > target || profit < stop || (!isTrending && Math.random() < 0.03)) {
      closePosition(bot, price, `Trend closed ${bot.position}`);
    }
  }
}

function updateNovaGrid(bot: Bot, price: number, _change: number): void {
  const { mode, volatility } = state;
  const isRanging = mode === "range" || (volatility < 0.4 && mode !== "chaos");
  const gridSpacing = 0.002 + volatility * 0.003;

  if (!bot.position) {
    bot.position = Math.random() > 0.5 ? "long" : "short";
    bot.entryPrice = price;
    bot.lastAction = `Grid level ${bot.position} at $${price.toFixed(0)} (spacing: ${(gridSpacing * 100).toFixed(2)}%)`;
  } else if (bot.entryPrice !== null) {
    const pctMove = (price - bot.entryPrice) / bot.entryPrice;
    const dir = bot.position === "long" ? 1 : -1;
    const profit = pctMove * dir;
    if (Math.abs(profit) > gridSpacing || (!isRanging && Math.random() < 0.03)) {
      closePosition(bot, price, "Grid closed");
    }
  }
}

function updateVoltaEdge(bot: Bot, price: number, change: number): void {
  const { volatility, mode } = state;
  const isMomentum = Math.abs(change) > 0.002 || mode === "bull" || mode === "bear";

  if (!bot.position) {
    bot.position = change > 0 ? "long" : "short";
    bot.entryPrice = price;
    bot.lastAction = `Breakout ${bot.position} at $${price.toFixed(0)} (impulse: ${(Math.abs(change) * 100).toFixed(2)}%)`;
  } else {
    const pctMove = bot.entryPrice ? (price - bot.entryPrice) / bot.entryPrice : 0;
    const dir = bot.position === "long" ? 1 : -1;
    const profit = pctMove * dir;
    const target = 0.006 + volatility * 0.004;
    if (profit > target || profit < -0.004 || Math.random() < 0.02) {
      closePosition(bot, price, "Momentum exit");
    }
  }
}

function updateApexSniper(bot: Bot, price: number, change: number): void {
  const { volatility } = state;
  const isHighVol = volatility > 0.3;

  if (!bot.position) {
    bot.position = change > 0 ? "long" : "short";
    bot.entryPrice = price;
    bot.lastAction = `Sniper entry ${bot.position} at $${price.toFixed(0)}`;
  } else {
    const pctMove = bot.entryPrice ? (price - bot.entryPrice) / bot.entryPrice : 0;
    const dir = bot.position === "long" ? 1 : -1;
    const profit = pctMove * dir;
    if (profit > 0.003 || profit < -0.002 || Math.random() < 0.04) {
      closePosition(bot, price, "Scalp exit");
    }
  }
}

function updateOrbitReversal(bot: Bot, price: number, _change: number): void {
  const { history, volatility } = state;
  const ma = history.length >= 20
    ? history.slice(-20).reduce((s, h) => s + h.price, 0) / 20
    : price;
  const deviation = (price - ma) / ma;

  if (!bot.position) {
    bot.position = deviation > 0 ? "short" : "long";
    bot.entryPrice = price;
    bot.lastAction = `Reversion ${bot.position} at $${price.toFixed(0)} (dev: ${(deviation * 100).toFixed(2)}%)`;
  } else {
    const pctMove = bot.entryPrice ? (price - bot.entryPrice) / bot.entryPrice : 0;
    const dir = bot.position === "long" ? 1 : -1;
    const profit = pctMove * dir;
    const newDeviation = (price - ma) / ma;
    const isReverted = Math.abs(newDeviation) < 0.002;
    if (profit > 0.005 || profit < -0.004 || isReverted || Math.random() < 0.02) {
      closePosition(bot, price, "Reversion exit");
    }
  }
}

function updateBlackWave(bot: Bot, price: number, change: number): void {
  const { activeEvent, volatility, mode } = state;
  const isEventDriven = !!activeEvent;
  const isHighVol = volatility > 0.5 || mode === "chaos";

  if (!bot.position) {
    bot.position = change > 0 ? "long" : "short";
    bot.entryPrice = price;
    const label = isEventDriven ? `Event-driven ${bot.position}` : `Regime ${bot.position}`;
    bot.lastAction = `${label} at $${price.toFixed(0)}`;
  } else {
    const pctMove = bot.entryPrice ? (price - bot.entryPrice) / bot.entryPrice : 0;
    const dir = bot.position === "long" ? 1 : -1;
    const profit = pctMove * dir;
    const target = isEventDriven ? 0.010 : 0.006;
    const stop = isEventDriven ? -0.008 : -0.005;
    if (profit > target || profit < stop || Math.random() < 0.02) {
      closePosition(bot, price, `Closed ${bot.position}`);
    }
  }
}
