import { Router } from "express";
import { state, type MarketMode, type EventType } from "../engine/state.js";
import { triggerEvent, clearEvent } from "../engine/eventEngine.js";
import { setSpeed, setMode } from "../engine/marketEngine.js";
import { clamp } from "../engine/random.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();
router.use(requireAdmin);

const VALID_MODES: MarketMode[] = ["bull", "bear", "range", "chaos"];
const VALID_EVENTS: EventType[] = ["pump", "crash", "volatilitySpike", "freeze", "trendShift", "whale", "flashCrash"];

/** POST /admin/market/set-trend  { trend: -1..1 } */
router.post("/market/set-trend", (req, res) => {
  const { trend } = req.body as { trend?: number };
  if (typeof trend !== "number") {
    res.status(400).json({ error: "trend must be a number in [-1, 1]" });
    return;
  }
  state.trend = clamp(trend, -1, 1);
  res.json({ ok: true, trend: state.trend });
});

/** POST /admin/market/set-volatility  { volatility: 0..1 } */
router.post("/market/set-volatility", (req, res) => {
  const { volatility } = req.body as { volatility?: number };
  if (typeof volatility !== "number") {
    res.status(400).json({ error: "volatility must be a number in [0, 1]" });
    return;
  }
  state.volatility = clamp(volatility, 0, 1);
  res.json({ ok: true, volatility: state.volatility });
});

/** POST /admin/market/set-speed  { speed: 100..10000 } (ms per tick) */
router.post("/market/set-speed", (req, res) => {
  const { speed } = req.body as { speed?: number };
  if (typeof speed !== "number") {
    res.status(400).json({ error: "speed must be a number in [100, 10000] ms" });
    return;
  }
  setSpeed(speed);
  res.json({ ok: true, speed: state.speed });
});

/** POST /admin/market/set-mode  { mode: "bull"|"bear"|"range"|"chaos" } */
router.post("/market/set-mode", (req, res) => {
  const { mode } = req.body as { mode?: string };
  if (!mode || !VALID_MODES.includes(mode as MarketMode)) {
    res.status(400).json({ error: `mode must be one of: ${VALID_MODES.join(", ")}` });
    return;
  }
  setMode(mode as MarketMode);
  res.json({ ok: true, mode: state.mode, trend: state.trend, volatility: state.volatility });
});

/** POST /admin/market/trigger-event  { type, duration? } */
router.post("/market/trigger-event", (req, res) => {
  const { type, duration } = req.body as { type?: string; duration?: number };
  if (!type || !VALID_EVENTS.includes(type as EventType)) {
    res.status(400).json({ error: `type must be one of: ${VALID_EVENTS.join(", ")}` });
    return;
  }
  const durationMs = clamp(Number(duration) || 8000, 1000, 60000);
  const ev = triggerEvent(type as EventType, durationMs);
  res.json({ ok: true, event: ev });
});

/** POST /admin/market/clear-event */
router.post("/market/clear-event", (_req, res) => {
  clearEvent();
  res.json({ ok: true, message: "Active event cleared" });
});

/** POST /admin/market/set-price  { price } — hard-set price (admin override) */
router.post("/market/set-price", (req, res) => {
  const { price } = req.body as { price?: number };
  if (typeof price !== "number" || price <= 0) {
    res.status(400).json({ error: "price must be a positive number" });
    return;
  }
  state.price = price;
  res.json({ ok: true, price: state.price });
});

/** GET /admin/market/status — full internal state for admin */
router.get("/market/status", (_req, res) => {
  res.json({
    price:        state.price,
    trend:        state.trend,
    volatility:   state.volatility,
    speed:        state.speed,
    mode:         state.mode,
    eventImpact:  state.eventImpact,
    activeEvent:  state.activeEvent,
    tickCount:    state.tickCount,
    historyLen:   state.history.length,
    validModes:   VALID_MODES,
    validEvents:  VALID_EVENTS,
  });
});

export default router;
