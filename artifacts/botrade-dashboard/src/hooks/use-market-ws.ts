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

export function useMarketWebSocket() {
  const [state, setState] = useState<MarketWSState>({
    connected: false,
    price: null,
    priceHistory: [],
    bots: [],
  });
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);

  const clearReconnect = useCallback(() => {
    if (reconnectTimer.current) {
      clearTimeout(reconnectTimer.current);
      reconnectTimer.current = null;
    }
  }, []);

  const connect = useCallback(() => {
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
      setState(s => ({ ...s, connected: false }));
      if (mountedRef.current) {
        clearReconnect();
        reconnectTimer.current = setTimeout(connect, 2000);
      }
    };

    ws.onerror = () => {
      ws.close();
    };
  }, [clearReconnect]);

  useEffect(() => {
    mountedRef.current = true;
    connect();
    return () => {
      mountedRef.current = false;
      clearReconnect();
      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.onerror = null;
        wsRef.current.onmessage = null;
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [connect, clearReconnect]);

  return state;
}
