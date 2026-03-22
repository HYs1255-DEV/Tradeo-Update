export type MarketMode = "bull" | "bear" | "range" | "chaos";
export type EventType = "pump" | "crash" | "volatilitySpike" | "freeze" | "trendShift" | "whale" | "flashCrash";

export interface ActiveEvent {
  type: EventType;
  impact: number;
  endsAt: number;
  label: string;
}

export interface PriceTick {
  price: number;
  timestamp: number;
  volume: number;
}

export interface MarketState {
  price: number;
  trend: number;          // -1 to +1
  volatility: number;     // 0 to 1
  speed: number;          // ms between ticks
  eventImpact: number;    // current additive event impact
  mode: MarketMode;
  activeEvent: ActiveEvent | null;
  history: PriceTick[];
  tickCount: number;
  cyclePhase: number;     // 0–1, tracks market cycle position
}

const HISTORY_MAX = 500;

export const state: MarketState = {
  price: 45000,
  trend: 0.02,
  volatility: 0.35,
  speed: 500,
  eventImpact: 0,
  mode: "bull",
  activeEvent: null,
  history: [],
  tickCount: 0,
  cyclePhase: 0,
};

export function pushTick(price: number, volume: number) {
  state.history.push({ price, timestamp: Date.now(), volume });
  if (state.history.length > HISTORY_MAX) {
    state.history.shift();
  }
}
