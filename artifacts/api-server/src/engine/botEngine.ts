import { rand, gaussian, clamp } from "./random.js";

export type BotStrategy = "sniper" | "trend" | "grid";

export interface Bot {
  id: string;
  name: string;
  capital: number;
  strategy: BotStrategy;
  position: "long" | "short" | null;
  entryPrice: number | null;
  pnl: number;
  unrealizedPnl: number;
  trades: number;
  lastAction: string;
  active: boolean;
}

const STRATEGY_NAMES: Record<BotStrategy, string[]> = {
  sniper:  ["Alpha Sniper", "Precision Strike", "Edge Hunter", "Sharp Entry"],
  trend:   ["Trend Rider", "Momentum Pro", "Wave Surfer", "Breakout King"],
  grid:    ["Grid Master", "Range Bot", "NovaGrid X", "Ladder Bot"],
};

function makeName(strategy: BotStrategy, i: number) {
  const names = STRATEGY_NAMES[strategy];
  return names[i % names.length];
}

function makeBot(id: string, strategy: BotStrategy, capital: number, i: number): Bot {
  return {
    id,
    name: makeName(strategy, i),
    capital,
    strategy,
    position: null,
    entryPrice: null,
    pnl: 0,
    unrealizedPnl: 0,
    trades: 0,
    lastAction: "waiting",
    active: true,
  };
}

const strategies: BotStrategy[] = ["sniper", "trend", "grid", "sniper", "trend", "grid", "sniper"];

export const bots: Bot[] = strategies.map((s, i) =>
  makeBot(`bot-${i + 1}`, s, [500, 1000, 2000, 500, 1000, 750, 1500][i], i)
);

export function updateBots(price: number, prevPrice: number): void {
  const priceChange = (price - prevPrice) / prevPrice;

  for (const bot of bots) {
    if (!bot.active) continue;

    switch (bot.strategy) {
      case "sniper":   updateSniper(bot, price, priceChange); break;
      case "trend":    updateTrend(bot, price, priceChange);  break;
      case "grid":     updateGrid(bot, price, priceChange);   break;
    }

    // Update unrealized P&L
    if (bot.position && bot.entryPrice !== null) {
      const mult = bot.position === "long" ? 1 : -1;
      bot.unrealizedPnl = bot.capital * ((price - bot.entryPrice) / bot.entryPrice) * mult;
    } else {
      bot.unrealizedPnl = 0;
    }
  }
}

function updateSniper(bot: Bot, price: number, change: number): void {
  if (!bot.position) {
    // Sniper: only enters on sharp moves
    if (Math.abs(change) > 0.003 && Math.random() < 0.25) {
      bot.position = change > 0 ? "long" : "short";
      bot.entryPrice = price;
      bot.lastAction = `Entered ${bot.position} at $${price.toFixed(0)}`;
    }
  } else {
    // Exit on small profit or stop-loss
    const pctMove = bot.entryPrice ? (price - bot.entryPrice) / bot.entryPrice : 0;
    const dir = bot.position === "long" ? 1 : -1;
    const profit = pctMove * dir;
    if (profit > 0.004 || profit < -0.003 || Math.random() < 0.05) {
      const realized = bot.capital * profit;
      bot.pnl += realized;
      bot.trades++;
      bot.lastAction = `Closed ${bot.position} P&L: ${realized >= 0 ? "+" : ""}$${realized.toFixed(2)}`;
      bot.position = null;
      bot.entryPrice = null;
    }
  }
}

function updateTrend(bot: Bot, price: number, change: number): void {
  if (!bot.position) {
    // Trend: follows momentum
    if (Math.abs(change) > 0.001 && Math.random() < 0.15) {
      bot.position = change > 0 ? "long" : "short";
      bot.entryPrice = price;
      bot.lastAction = `Trend entry ${bot.position} at $${price.toFixed(0)}`;
    }
  } else {
    const pctMove = bot.entryPrice ? (price - bot.entryPrice) / bot.entryPrice : 0;
    const dir = bot.position === "long" ? 1 : -1;
    const profit = pctMove * dir;
    // Hold longer, exit on reversal or target
    if (profit > 0.008 || profit < -0.005 || Math.random() < 0.03) {
      const realized = bot.capital * profit;
      bot.pnl += realized;
      bot.trades++;
      bot.lastAction = `Trend exit ${bot.position} P&L: ${realized >= 0 ? "+" : ""}$${realized.toFixed(2)}`;
      bot.position = null;
      bot.entryPrice = null;
    }
  }
}

function updateGrid(bot: Bot, price: number, _change: number): void {
  // Grid: opens/closes at regular intervals regardless of direction
  if (!bot.position && Math.random() < 0.08) {
    bot.position = Math.random() > 0.5 ? "long" : "short";
    bot.entryPrice = price;
    bot.lastAction = `Grid level ${bot.position} at $${price.toFixed(0)}`;
  } else if (bot.position && bot.entryPrice !== null) {
    const pctMove = (price - bot.entryPrice) / bot.entryPrice;
    const dir = bot.position === "long" ? 1 : -1;
    const profit = pctMove * dir;
    // Grid exits on small profit both ways
    if (Math.abs(profit) > 0.003 || Math.random() < 0.04) {
      const realized = bot.capital * profit;
      bot.pnl += realized;
      bot.trades++;
      bot.lastAction = `Grid closed P&L: ${realized >= 0 ? "+" : ""}$${realized.toFixed(2)}`;
      bot.position = null;
      bot.entryPrice = null;
    }
  }
}
