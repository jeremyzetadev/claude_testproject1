# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Grocery list website with two separate npm projects: `client/` (React 19 + Vite, JavaScript, React Router) and `server/` (Node.js + Express, ES modules). There's no root `package.json`, so run every command from inside `client/` or `server/`. Work happens on the `claudegitmain` branch.

## Commands

```bash
# server (port 5000, or PORT)
cd server && npm run dev        # nodemon, restarts on change
cd server && npm start          # plain node
cd server && npm test           # all server tests once (Vitest + supertest)
cd server && npx vitest run tests/routes/groceryRoutes.test.js   # one test file

# client (port 5173; proxies /api to http://localhost:5000)
cd client && npm run dev
cd client && npm run build
cd client && npm test                                          # all tests once (Vitest)
cd client && npx vitest run tests/components/AddItemForm.test.jsx   # one test file
cd client && npm run test:watch
```

The client needs the server running to load data: without it, `/api` requests return 502 and the page shows a "Could not load your list" error. No linter is set up.

## Architecture

**Server (`server/src/`)** follows a strict route → controller → service → model flow:
- `server.js` is the entry point and only calls `app.listen`. `app.js` builds and exports the Express app (middleware, routes, error handling) without opening a port. `config/index.js` reads environment settings (`PORT`).
- `routes/` maps URLs to controller functions only. `routes/index.js` mounts every router under `/api`.
- `controllers/` handle HTTP only: they run a validator, call a service and choose the status codes (400/404/201/204).
- `validators/` check request bodies (blank name, quantity a whole number ≥ 1, `purchased` a boolean) and return `{ error }` or `{ value }` with the cleaned data.
- `services/` hold the business logic with no `req`/`res`, and are the only layer that calls the model.
- `models/` holds three in-memory arrays, all reset on every restart: `groceryModel.js` (the grocery list, seeded with Milk, Eggs and Bread), `storedModel.js` (the "server list": what the server holds now, one entry `{ id, name, quantity }` per name) and `sentModel.js` (the send log: batches `{ id, sentAt, items: [{ id, name, quantity }] }`). Both list models have `findByName`, matching names ignoring case and surrounding spaces. Swapping them for a database should only touch `models/`.
- `services/transferService.js` holds the shared steps for moving amounts between the two lists (`checkAvailability`, `addByName`, `takeFrom`). `sentService.sendItems` moves amounts from the grocery list to the server list and logs the batch; `storedService.retrieveItems` moves them back, joining a grocery item of the same name or creating one, and sets that item to not purchased (so "clear purchased" can't delete what was just got back). Both are all or nothing. `healthService.getHealth` reports uptime and list sizes, plus the Node.js version and memory use except when `NODE_ENV=production` (the endpoint is public).
- `pages/` holds static HTML that Express serves itself (`/` describes the API, `/sent` shows the send log with a "Get from server" button that calls `GET /api/sent`, `404.html`).
- `middleware/notFound.js` returns JSON 404s for `/api/*` and the HTML 404 page for anything else. `errorHandler.js` turns malformed JSON bodies into a 400.
- A grocery item is `{ id, name, quantity, purchased, createdAt }`. `DELETE /api/groceries` only works with `?purchased=true` (clear purchased items). `POST /api/sent` ("Send to server") and `POST /api/stored/retrieve` ("Get from server") both take `{ items: [{ id, quantity }] }` (up to 100, validated in `validators/transferValidator.js`) and are all or nothing: an unknown id gives 404 `{ error, missingIds }`, asking for more than there is gives 400 `{ error, tooMuch }`, both changing nothing. Sending returns 201 `{ batch, updated, removedIds }` (`updated` = grocery items with some left); getting returns 200 `{ retrieved, stored, groceries }` (both full lists). `GET /api/stored` is the server list, `GET /api/sent` the send log (newest first), and `GET /api/health` the status (`status: 'ok'` plus `time`, `startedAt`, `uptimeSeconds`, `lists`, and `nodeVersion`/`memoryMb` outside production); scripts only check `status`. The client doesn't use `purchased`, `PATCH /api/groceries/:id` or `DELETE /api/groceries?purchased=true`; they remain in the API.

**Client (`client/src/`)**:
- `routes/AppRoutes.jsx` is the single place where routes are defined (`/`, `/sent`, `/status`, `/about`, `*`).
- `pages/` own state and API calls. `GroceryListPage.jsx` holds the list state and all handlers. Items are shown in the order they were added; ticking one doesn't move it. Ticking a checkbox picks the item to move, and the row shows − / + to choose how many (1 up to its quantity). The picking logic is the `hooks/useSelection.js` hook (`{ [id]: quantity }`; it drops picks whose item is gone and caps amounts when an item shrinks), shared by two pages: `GroceryListPage.jsx` ("Send to server": after a send the list shrinks, fully sent items disappear) and `SentPage.jsx` (`/sent`, nav "Sent": loads the server list on open; "Get from server" moves the picked amounts back to the grocery list and shows what moved). When a send or get fails, the page reloads its list from the server, so outdated picks are dropped or capped and a retry can work. `GroceryList`, `GroceryItem` and `StashBar` take a `verb` ("send" or "get"); `GroceryItem` shows a delete button only when given `onDelete`. `StatusPage.jsx` (`/status`) shows `GET /api/health` through `ServerStatus`, with "Check again". Adding and deleting grocery items go to the server straight away.
- `components/` are presentational: they get data and callbacks through props and never call the API.
- `services/groceryApi.js` is the only place that calls `fetch`. Always use relative `/api/...` URLs (the Vite proxy handles them), never `http://localhost:5000`. Its `request()` helper throws the server's `error` message on failure.
- `utils/sound.js` makes the click sound for checking or unchecking an item with the Web Audio API (no audio files). It does nothing when `AudioContext` is missing, as in jsdom, and tests mock it.
- All styling is plain CSS in `styles/index.css` (CSS variables at the top, no CSS framework).

## Tests and Claude Code automation

- Client tests live in `client/tests/`, **mirroring** `client/src/` (`src/components/X.jsx` → `tests/components/X.test.jsx`). Never put tests inside `src/`. Vitest runs with jsdom and `globals: true`. `tests/setup.js` loads jest-dom and cleans up after each test. Only `tests/**/*.test.{js,jsx}` is collected.
- Server tests live in `server/tests/`, also **mirroring** `server/src/`, for every file in `routes/`, `services/` and `validators/` (`src/routes/X.js` → `tests/routes/X.test.js`); `routes/index.js` is skipped. Route tests use supertest on `app` from `src/app.js`, so no port is opened; controllers, middleware and the model are covered through them. Vitest runs in the `node` environment with `globals: true` (`server/vitest.config.js`). The in-memory model is shared within a test file, so each test creates its own items. nodemon only watches `src/`, so editing tests doesn't restart the dev server.
- Project skills in `.claude/skills/`:
  - `client-component-test`: creates the mirrored test for every new component or page.
  - `client-code-review`: after any change to `client/src/`, checks that it builds and the tests pass, reviews the logic, and fixes it only if it's broken.
  - `server-api-test`: the server counterpart of `client-component-test`; creates the mirrored test for every new route, service or validator.
  - `server-code-review`: the server counterpart of `client-code-review`; after any change to `server/src/`, runs the server tests, curls the changed endpoints on a spare port, reviews the logic and layering, and fixes it only if it's broken.
  - `test-reporter`: after a big change (new feature, API change, client + server change, multi-file refactor), runs the server tests, client tests and client build via `node .claude/skills/test-reporter/report.mjs` and prints one terminal report (each test file, failures, manual checks passed with `--note`, and a verdict). Paste the report to the user, and commit only when it passes.
- Project agent `.claude/agents/bug-fixer.md`: hand it any error or failing test (with the exact error text and command). It reproduces the error, fixes the root cause, and reruns the failing command plus `npm test` (client and/or server) until they pass.
- Project agent `.claude/agents/git-committer.md`: after every major change is finished and verified, hand it a one-line summary. It runs the tests and build, splits unrelated changes into separate commits, and commits on `claudegitmain` with descriptive messages. Subjects start with `[server]_` or `[client]_` for the area changed (`[client][server]_` when both can't be split; no prefix for `.claude/`/docs-only commits). It never pushes.
- `.claude/settings.json` registers two PostToolUse hooks that run after Write/Edit. `.claude/hooks/client-src-review.mjs` handles `client/src/**`: it reminds Claude to run the client skills, and to add a test when a component or page has none. `.claude/hooks/server-src-review.mjs` does the same for `server/src/**` with the server skills, flagging routes, services and validators with no test. They don't fire for files written by Bash, so use Write/Edit for `client/src/` and `server/src/` files.
- A SessionEnd hook (`.claude/hooks/stop-dev-servers.mjs`) stops the dev servers on ports 5000 and 5173 when Claude Code exits (not on `/clear` or `/resume`), whoever started them. It only stops a listener whose working directory is this repo's `client/` or `server/`, and stops its whole process group (npm, nodemon/vite, node). Run it by hand with `node .claude/hooks/stop-dev-servers.mjs` (add `--dry-run` to only list what it would stop).
