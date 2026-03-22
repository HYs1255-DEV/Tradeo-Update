import { useState, useEffect, useRef, useCallback } from "react";

export interface LivePrice {
  price: number;
  timestamp: number;
  volume: number;
  change: number;
  event: string | null;
}

export interface LiveBot {
  id: string;
  name: string;
  pair: string;
  strategy: string;
  position: "long" | "short" | null;
  pnl: number;
  unrealizedPnl: number;
  pnlRate: number;
  trades: number;
  lastAction: string;
  marketCondition: string;
}

interface MarketWSState {
  connected: boolean;
  price: LivePrice | null;
  priceHistory: LivePrice[];
  bots: LiveBot[];
}

const MAX_HISTORY = 120;
const POLL_INTERVAL = 2500;

async function fetchBots(): Promise<LiveBot[]> {
  try {
    const res = await fetch("/api/market/bots");
    if (!res.ok) return [];
    return await res.json();
  } catch { return []; }
}

async function fetchPrice(): Promise<LivePrice | null> {
  try {
    const res = await fetch("/api/market/price");
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

export function useMarketWebSocket() {
  const [state, setState] = useState<MarketWSState>({
    connected: false,
    price: null,
    priceHistory: [],
    bots: [],
  });
  const mountedRef = useRef(true);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const wsConnected = useRef(false);

  const clearReconnect = useCallback(() => {
    if (reconnectTimer.current) {
      clearTimeout(reconnectTimer.current);
      reconnectTimer.current = null;
    }
  }, []);

  const stopPolling = useCallback(() => {
    if (pollTimer.current) {
      clearInterval(pollTimer.current);
      pollTimer.current = null;
    }
  }, []);

  const poll = useCallback(async () => {
    if (!mountedRef.current) return;
    const [bots, price] = await Promise.all([fetchBots(), fetchPrice()]);
    if (!mountedRef.current) return;
    const gotData = bots.length > 0 || price !== null;
    setState(s => ({
      ...s,
      connected: gotData ? true : s.connected,
      bots: bots.length > 0 ? bots : s.bots,
      price: price ?? s.price,
      priceHistory: price ? [...s.priceHistory.slice(-(MAX_HISTORY - 1)), price] : s.priceHistory,
    }));
  }, []);

  const startPolling = useCallback(() => {
    stopPolling();
    poll();
    pollTimer.current = setInterval(poll, POLL_INTERVAL);
  }, [poll, stopPolling]);

  const connectWS = useCallback(() => {
    if (!mountedRef.current) return;
    if (wsRef.current) {
      const rs = wsRef.current.readyState;
      if (rs === WebSocket.OPEN || rs === WebSocket.CONNECTING) return;
    }

    clearReconnect();

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);
    wsRef.current = ws;

    ws.onopen = () => {
      if (!mountedRef.current) { ws.close(); return; }
      wsConnected.current = true;
      stopPolling();
      setState(s => ({ ...s, connected: true }));
      ws.send(JSON.stringify({ action: "subscribe", channels: ["price", "bots"] }));
    };

    ws.onmessage = (evt) => {
      if (!mountedRef.current) return;
      try {
        const msg = JSON.parse(evt.data);
        if (msg.type === "price" && msg.data) {
          const tick: LivePrice = msg.data;
          setState(s => ({
            ...s,
            price: tick,
            priceHistory: [...s.priceHistory.slice(-(MAX_HISTORY - 1)), tick],
          }));
        }
        if (msg.type === "bots" && Array.isArray(msg.data)) {
          setState(s => ({ ...s, bots: msg.data }));
        }
      } catch {}
    };

    ws.onclose = () => {
      wsRef.current = null;
      wsConnected.current = false;
      if (mountedRef.current) {
        startPolling();
        clearReconnect();
        reconnectTimer.current = setTimeout(connectWS, 5000);
      }
    };

    ws.onerror = () => {
      ws.close();
    };
  }, [clearReconnect, stopPolling, startPolling]);

  useEffect(() => {
    mountedRef.current = true;
    startPolling();
    connectWS();
    return () => {
      mountedRef.current = false;
      clearReconnect();
      stopPolling();
      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.onerror = null;
        wsRef.current.onmessage = null;
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [connectWS, clearReconnect, startPolling, stopPolling]);

  return state;
}
