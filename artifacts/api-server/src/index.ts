import { createServer } from "http";
import app from "./app.js";
import { initWsServer } from "./engine/wsServer.js";
import { startEngine } from "./engine/marketEngine.js";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error("PORT environment variable is required but was not provided.");
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const server = createServer(app);

initWsServer(server);

server.listen(port, () => {
  console.log(`Server listening on port ${port}`);
  startEngine();
});
