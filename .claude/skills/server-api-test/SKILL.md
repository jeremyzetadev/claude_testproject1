---
name: server-api-test
description: Use whenever a route, service or validator file is created (or renamed/moved) under server/src/ in this repo, e.g. a new file in server/src/routes/, server/src/services/ or server/src/validators/. Creates the matching test file in server/tests/, mirroring the src folder structure, and runs it. Also use when asked to add missing server tests.
---

# Server source → counterpart test file

Every route, service and validator in `server/src/` has a counterpart test in `server/tests/` that mirrors the source folder layout. Source and tests stay in separate folders: never put a test file inside `server/src/`.

## Path rule

Take the file's path relative to `server/src/`, keep the folders, and change `.js` to `.test.js`:

- `server/src/routes/groceryRoutes.js` → `server/tests/routes/groceryRoutes.test.js`
- `server/src/services/groceryService.js` → `server/tests/services/groceryService.test.js`
- `server/src/validators/groceryValidator.js` → `server/tests/validators/groceryValidator.test.js`

Create any missing folders under `server/tests/`. If the source file is renamed or moved, rename or move its test the same way. If it is deleted, delete the test too.

Only `.js` files in `routes/`, `services/` and `validators/` get a test, except `routes/index.js` (it only mounts routers). The other layers are covered through those tests: controllers, middleware and `app.js` through the route tests, and models through the service tests. `server.js`, `config/` and `pages/` are skipped unless asked. This matches what the PostToolUse hook in `.claude/hooks/server-src-review.mjs` flags.

## What each kind of test covers

- **Routes** (`tests/routes/`): integration tests through the real Express app with supertest. Import `app` from `src/app.js`. It never calls `listen`, so no port is opened. For each endpoint, cover:
  - the success case: status code (200/201/204) and response body shape
  - every validation error: 400 and the exact `error` message
  - unknown ids: 404 `{ error: 'Item not found' }`
  - anything special about the route, such as `DELETE /api/groceries` requiring `?purchased=true`
- **Services** (`tests/services/`): call the functions directly, with no HTTP. Check return values (the item, `null` for an unknown id, `true`/`false`, counts) and that the change shows up when listing again.
- **Validators** (`tests/validators/`): pure functions. Check that valid input returns `{ value }` with the cleaned data (trimmed names, numbers parsed from strings, defaults) and that each invalid input returns `{ error }` with the exact message.

## Steps

1. Write or finish the source file first, then read it: its exports, inputs, return values and errors.
2. Create the test at the mirrored path. Import from `src` with a relative path that matches the depth, e.g. `../../src/app.js` from `server/tests/routes/`.
3. Cover the cases listed above for that kind of file.
4. Run the tests from `server/`: `npm test` (or `npx vitest run tests/routes/groceryRoutes.test.js` for one file). Fix failures before finishing, and fix the source, not the test, when the test exposes a real bug.

## Test conventions

- Vitest with `globals: true` (`describe`, `it`, `expect`, `vi` need no import) and the `node` environment, configured in `server/vitest.config.js`. Only `tests/**/*.test.js` is collected.
- The model is an in-memory array shared by every test in the same file (Vitest gives each file a fresh copy). Each test creates the items it needs and checks those, never relying on what another test left behind or on exact list lengths. The seeded items (Milk, Eggs, Bread) can be checked with `arrayContaining`.
- Never start the server or call `http://localhost:5000` in a test. Use `request(app)`.
- Assert exact status codes and `error` messages. The client shows those messages to the user.

## Template (route)

```js
import request from 'supertest';
import app from '../../src/app.js';

describe('POST /api/things', () => {
  it('creates a thing', async () => {
    const res = await request(app).post('/api/things').send({ name: 'Box' });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ name: 'Box' });
  });

  it('rejects a blank name', async () => {
    const res = await request(app).post('/api/things').send({ name: ' ' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Name is required' });
  });
});
```
