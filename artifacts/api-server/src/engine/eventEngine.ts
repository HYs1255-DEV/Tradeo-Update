import { state, type EventType, type ActiveEvent } from "./state.js";
import { rand } from "./random.js";

interface EventConfig {
  impact: number;
  trendDelta: number;
  volatilityDelta: number;
  label: string;
}

const EVENT_CONFIGS: Record<EventType, EventConfig> = {
  pump:             { impact: +0.008, trendDelta: +0.4,  volatilityDelta: +0.25, label: "🚀 Pump" },
  crash:            { impact: -0.009, trendDelta: -0.45, volatilityDelta: +0.30, label: "💥 Crash" },
  volatilitySpike:  { impact: 0,      trendDelta: 0,     volatilityDelta: +0.50, label: "⚡ Vol Spike" },
  freeze:           { impact: 0,      trendDelta: 0,     volatilityDelta: -0.25, label: "🧊 Freeze" },
  trendShift:       { impact: 0,      trendDelta: 0,     volatilityDelta: +0.10, label: "↩ Trend Shift" },
  whale:            { impact: +0.012, trendDelta: +0.2,  volatilityDelta: +0.20, label: "🐋 Whale" },
  flashCrash:       { impact: -0.025, trendDelta: -0.3,  volatilityDelta: +0.60, label: "⚡💥 Flash Crash" },
};

let _preEventTrend = 0;
let _preEventVolatility = 0.35;
let _eventTimer: ReturnType<typeof setTimeout> | null = null;
let _eventToken = 0;

export function triggerEvent(type: EventType, durationMs = 8000): ActiveEvent {
  const cfg = EVENT_CONFIGS[type];

  if (state.activeEvent) clearEvent();

  _preEventTrend = state.trend;
  _preEventVolatility = state.volatility;

  const trendDelta = type === "trendShift"
    ? (Math.random() > 0.5 ? +0.5 : -0.5) - state.trend
    : cfg.trendDelta;

  state.eventImpact = cfg.impact + rand(-Math.abs(cfg.impact) * 0.3, Math.abs(cfg.impact) * 0.3);
  state.trend = Math.max(-1, Math.min(1, state.trend + trendDelta));
  state.volatility = Math.max(0.05, Math.min(1, state.volatility + cfg.volatilityDelta));

  const ev: ActiveEvent = {
    type,
    impact: state.eventImpact,
    endsAt: Date.now() + durationMs,
    label: cfg.label,
  };

  state.activeEvent = ev;

  if (_eventTimer) clearTimeout(_eventTimer);
  const token = ++_eventToken;
  _eventTimer = setTimeout(() => {
    if (_eventToken === token) clearEvent();
  }, durationMs);

  return ev;
}

export function clearEvent() {
  if (_eventTimer) {
    clearTimeout(_eventTimer);
    _eventTimer = null;
  }
  state.activeEvent = null;
  state.eventImpact = 0;
  state.trend = _preEventTrend;
  state.volatility = _preEventVolatility;
}

/** Randomly fire automatic events based on market conditions */
export function maybeAutoEvent(tickCount: number): void {
  // Check every ~30 ticks (15s at 500ms speed)
  if (tickCount % 30 !== 0) return;
  if (state.activeEvent) return;

  const roll = Math.random();

  if (state.mode === "chaos") {
    if (roll < 0.12) triggerEvent("flashCrash", 4000);
    else if (roll < 0.22) triggerEvent("whale", 6000);
    else if (roll < 0.35) triggerEvent("volatilitySpike", 10000);
  } else if (state.mode === "bull") {
    if (roll < 0.04) triggerEvent("pump", 12000);
    else if (roll < 0.07) triggerEvent("whale", 8000);
    else if (roll < 0.09) triggerEvent("flashCrash", 3000);
  } else if (state.mode === "bear") {
    if (roll < 0.05) triggerEvent("crash", 12000);
    else if (roll < 0.09) triggerEvent("flashCrash", 3500);
  } else {
    if (roll < 0.03) triggerEvent("volatilitySpike", 8000);
    else if (roll < 0.05) triggerEvent("trendShift", 15000);
  }
}
