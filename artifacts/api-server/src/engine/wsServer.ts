import { WebSocketServer, WebSocket, type RawData } from "ws";
import type { IncomingMessage } from "http";
import type { Server } from "http";

interface Client {
  ws: WebSocket;
  subscriptions: Set<string>;
}

const clients = new Set<Client>();
let wss: WebSocketServer | null = null;

export function initWsServer(server: Server) {
  wss = new WebSocketServer({ server, path: "/ws" });

  wss.on("connection", (ws: WebSocket, _req: IncomingMessage) => {
    const client: Client = { ws, subscriptions: new Set(["price", "bots"]) };
    clients.add(client);

    ws.on("message", (raw: RawData) => {
      try {
        const msg = JSON.parse(raw.toString()) as { action: string; channels?: string[] };
        if (msg.action === "subscribe" && Array.isArray(msg.channels)) {
          msg.channels.forEach(ch => client.subscriptions.add(ch));
        }
        if (msg.action === "unsubscribe" && Array.isArray(msg.channels)) {
          msg.channels.forEach(ch => client.subscriptions.delete(ch));
        }
      } catch { /* ignore malformed */ }
    });

    ws.on("close", () => clients.delete(client));
    ws.on("error", () => clients.delete(client));

    // Welcome message
    ws.send(JSON.stringify({ type: "connected", message: "Market WebSocket ready" }));
  });

  console.log("[WS] WebSocket server listening on /ws");
}

export function broadcast(type: string, data: unknown) {
  const payload = JSON.stringify({ type, data, ts: Date.now() });
  for (const client of clients) {
    if (client.subscriptions.has(type) && client.ws.readyState === WebSocket.OPEN) {
      try { client.ws.send(payload); } catch { /* skip dead connections */ }
    }
  }
}

export function getConnectedCount() {
  return clients.size;
}
