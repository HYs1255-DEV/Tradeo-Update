import { state, pushTick, type MarketMode } from "./state.js";
import { gaussian, smoothNoise, clamp, lerp, rand } from "./random.js";
import { maybeAutoEvent } from "./eventEngine.js";
import { updateBots, bots } from "./botEngine.js";
import { broadcast } from "./wsServer.js";

let timer: ReturnType<typeof setInterval> | null = null;
let prevPrice = state.price;

/** Mode base parameters */
const MODE_PARAMS: Record<MarketMode, { trend: number; volatility: number }> = {
  bull:  { trend: +0.025, volatility: 0.30 },
  bear:  { trend: -0.020, volatility: 0.35 },
  range: { trend: 0,      volatility: 0.15 },
  chaos: { trend: 0,      volatility: 0.85 },
};

export function setMode(mode: MarketMode) {
  state.mode = mode;
  const p = MODE_PARAMS[mode];
  if (!state.activeEvent) {
    state.trend = p.trend;
    state.volatility = p.volatility;
  }
}

function tick() {
  state.tickCount++;
  const t = state.tickCount;

  // Auto market cycle: every 600 ticks (~5 min at 500ms) drift the cycle phase
  state.cyclePhase = (state.cyclePhase + 1 / 600) % 1;

  // Maybe fire automatic events
  maybeAutoEvent(t);

  // === PRICE FORMULA ===
  // 1. Gaussian noise (main randomness)
  const noise = gaussian(0, 0.0012) * state.volatility;

  // 2. Smooth trend component with slow oscillation
  const trendComponent = state.trend * 0.0008 * (1 + smoothNoise(t, 0.5) * 0.3);

  // 3. Event impact (additive, decays over the event window)
  const eventComponent = state.activeEvent
    ? state.eventImpact * (0.3 + Math.random() * 0.7)
    : 0;

  // 4. Mean reversion: if price deviates too far from a moving anchor, pull back
  const anchor = state.history.length >= 20
    ? state.history.slice(-20).reduce((s, h) => s + h.price, 0) / 20
    : state.price;
  const deviation = (state.price - anchor) / anchor;
  const meanReversion = -deviation * 0.08;

  // 5. Occasional fake breakouts (reversal candles)
  const reversalNoise = Math.random() < 0.04
    ? gaussian(0, 0.003) * state.volatility
    : 0;

  // 6. Calm periods: every ~80–120 ticks reduce volatility briefly
  const calmMult = (Math.sin(t * 0.05) > 0.85 && state.mode !== "chaos") ? 0.2 : 1;

  const totalDelta =
    (noise + trendComponent + eventComponent + meanReversion + reversalNoise) * calmMult;

  // Apply delta
  let newPrice = state.price * (1 + totalDelta);

  // Hard floor: price never goes below $100
  newPrice = Math.max(100, newPrice);

  // Simulated volume: higher on big moves
  const volume = Math.round(rand(100, 800) * (1 + Math.abs(totalDelta) * 500));

  prevPrice = state.price;
  state.price = newPrice;
  pushTick(newPrice, volume);

  // Update simulated bots
  updateBots(newPrice, prevPrice);

  // Broadcast price tick
  broadcast("price", {
    price: newPrice,
    timestamp: Date.now(),
    volume,
    change: totalDelta,
    event: state.activeEvent ? state.activeEvent.label : null,
  });

  // Broadcast bot P&L rates every 5 ticks (percentage-based for scaling to user capital)
  if (t % 5 === 0) {
    broadcast("bots", bots.map(b => ({
      id: b.id,
      name: b.name,
      pair: b.pair,
      strategy: b.strategy,
      position: b.position,
      pnl: Math.round(b.pnl * 100) / 100,
      unrealizedPnl: Math.round(b.unrealizedPnl * 100) / 100,
      pnlRate: b.capital > 0 ? b.unrealizedPnl / b.capital : 0,
      trades: b.trades,
      lastAction: b.lastAction,
      marketCondition: b.marketCondition,
    })));
  }
}

export function startEngine() {
  if (timer) return;
  // Seed history with 50 ticks before going live
  for (let i = 0; i < 50; i++) tick();
  timer = setInterval(tick, state.speed);
  console.log(`[MarketEngine] Started at ${state.speed}ms intervals`);
}

export function setSpeed(ms: number) {
  state.speed = clamp(ms, 100, 10000);
  if (timer) {
    clearInterval(timer);
    timer = setInterval(tick, state.speed);
  }
}
