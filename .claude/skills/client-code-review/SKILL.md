---
name: client-code-review
description: Use every time new or changed source code is written under client/src/ in this repo (components, pages, routes, services, styles, main.jsx, App.jsx), before reporting the work as done. Reviews the new code's logic and checks that it runs; if it is fine, nothing changes; if it is broken or the logic is wrong, fixes it. Not for files in client/tests/ (test files are written by the client-component-test skill).
---

# Client source review: check new code, fix it only if it's broken

Runs after writing or changing code in `client/src/`. Test files in `client/tests/` are out of scope.

The goal is to confirm that the new code works. If it runs and the logic is right, leave it alone: don't restyle, rename or refactor working code. Only fix what is actually wrong.

## 1. Find what's new

- Review only the code just written or changed in this task. With git history, `git diff` and `git status` in `client/` show it. Otherwise, use the files you just edited.
- Read each new or changed file in full, plus whatever it imports from or is imported by, so the logic is judged in context.

## 2. Check that it runs

Run these from `client/`:

- `npm run build`: catches syntax errors, bad imports and missing exports.
- `npm test`: the component tests must still pass. If a component changed, its test in `client/tests/` may need to change too (see the client-component-test skill).

If the change affects what the page does, also start the app (`server`: `npm run dev`, `client`: `npm run dev`) and request the changed route, or use the API through the Vite proxy (`/api/...`). Stop any process you started when you're done.

## 3. Review the logic

Look for real bugs, not style:

- **Imports and paths:** files exist, the casing matches, default vs named exports match, and the `.jsx` extensions are right.
- **React:** hooks are called only at the top level of components; `useEffect` dependencies are right and there are no fetch loops; lists have stable `key`s (the item `id`, not the index); state updates that depend on previous state use the updater form; state isn't mutated directly.
- **Data flow:** props match what the parent passes (names and types); callbacks are called with the arguments the parent expects; pages own state and API calls, and components only receive props.
- **API calls:** go through `src/services/groceryApi.js`, use `/api/...` paths (never `http://localhost:5000`), and match the server's routes and request bodies; errors are caught and shown to the user.
- **Routing:** new pages are registered in `src/routes/AppRoutes.jsx` (above the `*` catch-all) and usually get a `NavLink` in `src/components/Navbar.jsx`; links use `Link`/`NavLink`, not `<a href>`, for in-app navigation. The `/` link needs `end` so it isn't always active.
- **Server contract:** request bodies match what `server/src/controllers/groceryController.js` validates (`name` non-blank, `quantity` a whole number ≥ 1, `purchased` a boolean), and items are `{ id, name, quantity, purchased, createdAt }`.
- **Edge cases:** empty lists, loading and error states, blank or whitespace-only input, and numbers parsed from inputs (strings vs numbers).
- **Styling:** new class names exist in `src/styles/index.css`.

## 4. Decide

- **It runs and the logic is right:** it's done. Make no changes, and say in one line that the review found no problems.
- **It doesn't run or the logic is wrong:** fix the code in `client/src/` with the smallest change that corrects it, then repeat step 2 until the build and tests pass. Never weaken or delete a test to make it pass.

## 5. Report

Report briefly, for each finding: the file and line, what was wrong, and how it was fixed. Also list anything that looks risky but wasn't changed because it works, so the user can decide.
