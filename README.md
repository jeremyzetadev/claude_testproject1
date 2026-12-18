# Grocery List

A simple grocery list website: a React (Vite) client and a Node.js (Express) server.

## Run it

In two terminals:

```bash
cd server && npm install && npm run dev   # API on http://localhost:5000
cd client && npm install && npm run dev   # website on http://localhost:5173
```

Open http://localhost:5173. The Vite dev server proxies `/api` to port 5000.

The list is stored in memory, so it resets to the sample items whenever the server restarts.

## Structure

- `client/src/`
  - `routes/AppRoutes.jsx`: all routes (`/`, `/about`, `*`)
  - `pages/`: one screen per route; pages hold state and call the API
  - `components/`: presentational pieces that receive props
  - `services/groceryApi.js`: `fetch` helpers for the API
  - `styles/index.css`: all styling (plain CSS)
- `server/src/`
  - `routes/`: URL → controller mapping only
  - `controllers/`: validation and HTTP responses
  - `models/groceryModel.js`: in-memory storage
  - `pages/`: HTML pages served by Express (`/` and 404)
  - `middleware/`: JSON 404 for `/api` and a central error handler

## API

| Method | Path | Body |
| --- | --- | --- |
| GET | `/api/health` | |
| GET | `/api/groceries` | |
| POST | `/api/groceries` | `{ name, quantity? }` |
| PATCH | `/api/groceries/:id` | `{ name?, quantity?, purchased? }` |
| DELETE | `/api/groceries/:id` | |
| DELETE | `/api/groceries?purchased=true` | |
