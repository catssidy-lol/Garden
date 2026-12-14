# Garden

A tiny shared garden: visitors plant flowers, wait for them to grow, and harvest them together in real time.

## Run locally

```sh
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000). The garden state is held in memory, so it resets when the server restarts.

## Deploy on Render

Create a **Web Service** from this repository with:

- **Runtime:** Node
- **Build command:** `npm install`
- **Start command:** `npm start`
- **Root directory:** leave blank

Render provides the `PORT` environment variable. The server uses it automatically and serves the website and WebSocket connection from the same service.