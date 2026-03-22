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
  sensitivity: number;
}

interface BotDef {
  id: string;
  name: string;
  pair: string;
  strategy: BotStrategy;
  capital: number;
  sensitivity: number;
}

const BOT_DEFS: BotDef[] = [
  { id: "bot-titanflow",  name: "TitanFlow",       pair: "BTC/USDT", strategy: "titanflow",  capital: 2500, sensitivity: 1.0 },
  { id: "bot-novagrid",   name: "NovaGrid X",      pair: "ETH/USDT", strategy: "novagrid",   capital: 1000, sensitivity: 0.8 },
  { id: "bot-voltaedge",  name: "VoltaEdge",        pair: "SOL/USDT", strategy: "voltaedge",  capital: 1500, sensitivity: 1.2 },
  { id: "bot-apex",       name: "Apex Sniper",      pair: "BTC/USDT", strategy: "apex",       capital: 3000, sensitivity: 1.5 },
  { id: "bot-orbit",      name: "Orbit Reversal",   pair: "BNB/USDT", strategy: "orbit",      capital: 1200, sensitivity: 0.9 },
  { id: "bot-blackwave",  name: "BlackWave VIP",    pair: "ETH/USDT", strategy: "blackwave",  capital: 5000, sensitivity: 1.3 },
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
    lastAction: "Tracking market",
    active: true,
    marketCondition: "Initializing",
    sensitivity: def.sensitivity,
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

const BOT_NAME_TO_ID: Record<string, string> = {};
for (const def of BOT_DEFS) BOT_NAME_TO_ID[def.name] = def.id;

export function getPnlRateForBot(botName: string): number {
  const botId = BOT_NAME_TO_ID[botName];
  if (!botId) return 0;
  const bot = bots.find(b => b.id === botId);
  if (!bot || bot.capital <= 0) return 0;
  return bot.unrealizedPnl / bot.capital;
}

export function updateBots(price: number, _prevPrice: number): void {
  const conditionLabel = getMarketConditionLabel();

  for (const bot of bots) {
    if (!bot.active) continue;
    bot.marketCondition = conditionLabel;

    if (!bot.position) {
      bot.position = "long";
      bot.entryPrice = price;
      bot.trades = 1;
      bot.lastAction = "Tracking market";
    }

    const pctMove = (price - bot.entryPrice!) / bot.entryPrice!;
    bot.unrealizedPnl = bot.capital * pctMove * bot.sensitivity;
  }
}
