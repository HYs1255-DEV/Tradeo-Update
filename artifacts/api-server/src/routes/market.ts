import { Router } from "express";
import { state } from "../engine/state.js";
import { bots } from "../engine/botEngine.js";
import { getConnectedCount } from "../engine/wsServer.js";

const router = Router();

/** GET /market/price — current price snapshot (matches LivePrice shape) */
router.get("/market/price", (_req, res) => {
  const last = state.history[state.history.length - 1];
  const prev = state.history.length >= 2 ? state.history[state.history.length - 2] : null;
  const change = prev && prev.price > 0 ? (state.price - prev.price) / prev.price : 0;
  res.json({
    price: state.price,
    timestamp: last?.timestamp ?? Date.now(),
    volume: last?.volume ?? 0,
    change,
    event: state.activeEvent?.type ?? null,
  });
});

/** GET /market/state — full market state */
router.get("/market/state", (_req, res) => {
  res.json({
    price: state.price,
    trend: state.trend,
    volatility: state.volatility,
    speed: state.speed,
    mode: state.mode,
    activeEvent: state.activeEvent,
    tickCount: state.tickCount,
    cyclePhase: state.cyclePhase,
    connectedClients: getConnectedCount(),
  });
});

/** GET /market/history?limit=100 — OHLC-style price history */
router.get("/market/history", (req, res) => {
  const limit = Math.max(1, Math.min(Number(req.query["limit"]) || 100, 500));
  const ticks = state.history.slice(-limit);

  // Build OHLC candles (group by 10 ticks each)
  const candles = [];
  const size = 10;
  for (let i = 0; i < ticks.length; i += size) {
    const window = ticks.slice(i, i + size);
    if (window.length === 0) continue;
    const prices = window.map(w => w.price);
    candles.push({
      open:      window[0].price,
      high:      Math.max(...prices),
      low:       Math.min(...prices),
      close:     window[window.length - 1].price,
      volume:    window.reduce((s, w) => s + w.volume, 0),
      timestamp: window[0].timestamp,
    });
  }

  res.json({ candles, rawTicks: ticks });
});

/** GET /market/bots — current bot positions (matches LiveBot shape) */
router.get("/market/bots", (_req, res) => {
  res.json(bots.map(b => {
    const pnlRate = b.capital > 0 ? b.unrealizedPnl / b.capital : 0;
    return {
      id: b.id,
      name: b.name,
      pair: b.pair,
      strategy: b.strategy,
      capital: b.capital,
      position: b.position,
      entryPrice: b.entryPrice,
      pnl: Math.round(b.pnl * 100) / 100,
      unrealizedPnl: Math.round(b.unrealizedPnl * 100) / 100,
      pnlRate: Math.round(pnlRate * 1e8) / 1e8,
      trades: b.trades,
      lastAction: b.lastAction,
      marketCondition: b.marketCondition,
    };
  }));
});

export default router;
