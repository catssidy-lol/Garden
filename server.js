const express = require("express");
const http = require("http");
const path = require("path");
const { WebSocketServer, WebSocket } = require("ws");

const app = express();
const server = http.createServer(app);
const webSocketServer = new WebSocketServer({ server });
const port = Number(process.env.PORT) || 3000;
const garden = Array.from({ length: 25 }, (_, index) => ({
  id: index,
  plantedAt: null,
}));
const GROW_TIME_MS = 15_000;

app.use(express.static(path.join(__dirname, "public")));
app.get("/health", (_request, response) => response.send("ok"));

function getGardenState() {
  const now = Date.now();
  return {
    plots: garden.map(({ id, plantedAt }) => ({
      id,
      plantedAt,
      readyAt: plantedAt === null ? null : plantedAt + GROW_TIME_MS,
      isReady: plantedAt !== null && now >= plantedAt + GROW_TIME_MS,
    })),
  };
}

function sendState(socket) {
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ type: "state", garden: getGardenState() }));
  }
}

function broadcastState() {
  const message = JSON.stringify({ type: "state", garden: getGardenState() });
  for (const socket of webSocketServer.clients) {
    if (socket.readyState === WebSocket.OPEN) socket.send(message);
  }
}

function sendError(socket, message) {
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ type: "error", message }));
  }
}

webSocketServer.on("connection", (socket) => {
  sendState(socket);

  socket.on("message", (rawMessage) => {
    let message;
    try {
      message = JSON.parse(rawMessage.toString());
    } catch {
      sendError(socket, "That action could not be understood.");
      return;
    }

    const { type, plotId } = message;
    if (!Number.isInteger(plotId) || plotId < 0 || plotId >= garden.length) {
      sendError(socket, "Choose a valid garden plot.");
      return;
    }

    const plot = garden[plotId];
    if (type === "plant") {
      if (plot.plantedAt !== null) {
        sendError(socket, "That plot is already growing a flower.");
        return;
      }
      plot.plantedAt = Date.now();
    } else if (type === "harvest") {
      if (plot.plantedAt === null || Date.now() < plot.plantedAt + GROW_TIME_MS) {
        sendError(socket, "That flower is not ready to harvest yet.");
        return;
      }
      plot.plantedAt = null;
    } else {
      sendError(socket, "That garden action is not supported.");
      return;
    }

    broadcastState();
  });
});

const growthTimer = setInterval(broadcastState, 1000);
growthTimer.unref();

server.listen(port, "0.0.0.0", () => {
  console.log(`Garden is listening on port ${port}`);
});
