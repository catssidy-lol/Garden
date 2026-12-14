# Garden

A moonlit shared garden: visitors leave wishes as glowing flowers for the next person to discover. Updates are shared in real time.

## Run locally

```sh
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000). Garden wishes are held in memory, so they reset when the server restarts.

## Deploy on Render

Create a **Web Service** from this repository with:

- **Runtime:** Node
- **Build command:** `npm install`
- **Start command:** `npm start`
- **Root directory:** leave blank

Render provides the `PORT` environment variable. The server uses it automatically and serves the website and WebSocket connection from the same service.