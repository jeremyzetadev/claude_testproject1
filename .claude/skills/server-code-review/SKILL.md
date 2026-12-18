---
name: server-code-review
description: Use every time new or changed source code is written under server/src/ in this repo (app.js, server.js, config, routes, controllers, services, validators, models, middleware, pages), before reporting the work as done. Reviews the new code's logic and checks that it runs; if it is fine, nothing changes; if it is broken or the logic is wrong, fixes it. Not for files in server/tests/ (test files are written by the server-api-test skill).
---

# Server source review: check new code, fix it only if it's broken

Runs after writing or changing code in `server/src/`. Test files in `server/tests/` are out of scope.

The goal is to confirm that the new code works. If it runs and the logic is right, leave it alone: don't restyle, rename or refactor working code. Only fix what is actually wrong.

## 1. Find what's new

- Review only the code just written or changed in this task. `git diff` and `git status` in `server/` show it. Otherwise, use the files you just edited.
- Read each new or changed file in full, plus whatever it imports from or is imported by, so the logic is judged in context. A change to a validator or the model usually affects every route that uses it.

## 2. Check that it runs

Run these from `server/`:

- `npm test`: the route, service and validator tests must still pass. If behaviour changed on purpose, update the mirrored test in `server/tests/` (see the server-api-test skill).
- Start it on a spare port so you don't clash with a running dev server: `PORT=5055 node src/server.js` in the background, then `curl` the changed endpoints, including their error cases. Stop the process you started, by its PID, when you're done. Never stop the dev servers on ports 5000 and 5173.

If the change affects the client (a new or changed endpoint, body or error message), also run `cd client && npm test` and check the page through the Vite proxy (`/api/...` on port 5173).

## 3. Review the logic

Look for real bugs, not style:

- **ES modules:** imports have the `.js` extension, paths and casing match, default vs named exports match, and Node built-ins use `node:` (for example `node:path`).
- **Layers:** the flow is route → controller → service → model.
  - Routes only map URLs to controller functions, and every router is mounted in `routes/index.js` under `/api`.
  - Controllers handle HTTP only: run a validator, call a service, choose the status code. They never import the model.
  - Validators return `{ error }` or `{ value }` and don't touch `req`/`res`.
  - Services hold the logic, never use `req`/`res`, and are the only layer that calls the model.
  - Only `models/` knows how data is stored.
- **Express 5:** fixed paths such as `/purchased` are registered before `/:id` so they aren't captured as an id; every request ends with exactly one response, so there's a `return` after an early `res.status(...).json(...)`; async handlers either `await` or return a promise (Express 5 passes rejected promises to the error handler); `notFound` and `errorHandler` stay last in `app.js`.
- **Status codes and bodies:** 201 with the created item, 204 with no body, 400 `{ error }` for bad input, 404 `{ error: 'Item not found' }` for unknown ids. Error messages are user-facing because the client shows them.
- **Validation:** `name` is a non-blank string and is trimmed, `quantity` is a whole number ≥ 1 (strings like `"3"` are accepted and turned into numbers), `purchased` is a boolean, and unknown fields are ignored instead of being written to the item.
- **Data:** items stay `{ id, name, quantity, purchased, createdAt }`; ids come from `randomUUID()`; the model never returns `undefined` where the service expects `null`/`false`.
- **Client contract:** the client in `client/src/services/groceryApi.js` still matches the routes, methods, bodies and responses.
- **Config:** settings come from `config/index.js`, not `process.env` scattered through the code, and nothing hard-codes secrets.
- **Edge cases:** missing body (`req.body` is `undefined` with no JSON), malformed JSON (handled by `errorHandler`), empty list, unknown ids, query values being strings (`'true'`, not `true`).

## 4. Decide

- **It runs and the logic is right:** it's done. Make no changes, and say in one line that the review found no problems.
- **It doesn't run or the logic is wrong:** fix the code in `server/src/` with the smallest change that corrects it, then repeat step 2 until the tests pass and the endpoints answer correctly. Never weaken or delete a test to make it pass.

## 5. Report

Report briefly, for each finding: the file and line, what was wrong, and how it was fixed. Also list anything that looks risky but wasn't changed because it works, so the user can decide.
