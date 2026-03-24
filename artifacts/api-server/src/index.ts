import { createServer } from "http";
import app from "./app.js";
import { initWsServer } from "./engine/wsServer.js";
import { startEngine } from "./engine/marketEngine.js";
import { runStartupSeed } from "./lib/startup-seed.js";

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

server.listen(port, async () => {
  console.log(`Server listening on port ${port}`);
  await runStartupSeed();
  startEngine();
});
