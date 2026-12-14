const crypto = require("crypto");
const express = require("express");
const http = require("http");
const path = require("path");
const { WebSocketServer, WebSocket } = require("ws");

const app = express();
const server = http.createServer(app);
const webSocketServer = new WebSocketServer({ server, maxPayload: 4096 });
const port = Number(process.env.PORT) || 3000;
const wishes = [];
const MAX_WISH_LENGTH = 120;

app.use(express.static(path.join(__dirname, "public")));
app.get("/health", (_request, response) => response.send("ok"));

function getGardenState() {
  return {
    wishes,
    gardeners: webSocketServer.clients.size,
  };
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
  socket.send(JSON.stringify({ type: "state", garden: getGardenState() }));
  broadcastState();

  socket.on("message", (rawMessage) => {
    let message;
    try {
      message = JSON.parse(rawMessage.toString());
    } catch {
      sendError(socket, "That action could not be understood.");
      return;
    }

    if (!message || typeof message !== "object" || Array.isArray(message)) {
      sendError(socket, "That action could not be understood.");
      return;
    }

    if (message.type === "add-wish") {
      if (typeof message.text !== "string") {
        sendError(socket, "Write a wish before sending it.");
        return;
      }

      const text = message.text.trim();
      if (text.length === 0 || text.length > MAX_WISH_LENGTH) {
        sendError(socket, `Wishes must be between 1 and ${MAX_WISH_LENGTH} characters.`);
        return;
      }

      wishes.push({
        id: crypto.randomUUID(),
        text,
        x: 8 + Math.random() * 84,
        y: 10 + Math.random() * 80,
      });
    } else if (message.type === "clear-garden") {
      wishes.length = 0;
    } else {
      sendError(socket, "That garden action is not supported.");
      return;
    }

    broadcastState();
  });

  socket.on("close", broadcastState);
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Garden is listening on port ${port}`);
});
