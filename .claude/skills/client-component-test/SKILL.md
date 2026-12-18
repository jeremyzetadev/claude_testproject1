---
name: client-component-test
description: Use whenever a React component file is created (or renamed/moved) under client/src/ in this repo, e.g. a new file in client/src/components/ or client/src/pages/. Creates the matching test file in client/tests/, mirroring the src folder structure, and runs it. Also use when asked to add missing component tests.
---

# Client component → counterpart test file

Every component in `client/src/` has a counterpart test in `client/tests/` that mirrors the source folder layout. Source and tests stay in separate folders: never put a test file inside `client/src/`.

## Path rule

Take the component's path relative to `client/src/`, keep the folders, and change the extension to `.test.jsx`:

- `client/src/components/AddItemForm.jsx` → `client/tests/components/AddItemForm.test.jsx`
- `client/src/pages/AboutPage.jsx` → `client/tests/pages/AboutPage.test.jsx`
- `client/src/components/forms/QtyInput.jsx` → `client/tests/components/forms/QtyInput.test.jsx`

Create any missing folders under `client/tests/`. If the component is renamed or moved, rename or move its test the same way. If it is deleted, delete the test too.

Only `.jsx` files in `components/` and `pages/` (and their subfolders) get a test. `App.jsx` (layout only), `main.jsx`, `routes/`, `services/` and `styles/` are skipped unless asked. This matches what the PostToolUse hook in `.claude/hooks/client-src-review.mjs` flags.

## Steps

1. Write or finish the component first, then read it: its props, what it renders and what the user can do.
2. Create the test at the mirrored path. Import the component from `src` with a relative path that matches the depth, e.g. `../../src/components/AddItemForm.jsx` from `client/tests/components/`.
3. Cover, briefly:
   - It renders with typical props (key text, roles, labels).
   - Each user interaction calls the right callback with the right arguments (`vi.fn()` + `@testing-library/user-event`).
   - Conditional rendering: empty, loading, error and disabled states the component has.
4. Run the tests from `client/`: `npm test` (or `npx vitest run tests/components/AddItemForm.test.jsx` for one file). Fix failures before finishing, and fix the component, not the test, when the test exposes a real bug.

## Test conventions

- Vitest with `globals: true` (`describe`, `it`, `expect`, `vi` need no import), jsdom, and jest-dom matchers loaded in `client/tests/setup.js`.
- Query by what the user sees: `getByRole`, `getByLabelText`, `getByText`. Avoid class names and test IDs.
- Use `userEvent.setup()` and `await` interactions instead of `fireEvent`.
- Components that use `Link`/`NavLink` or other router hooks must be rendered inside `<MemoryRouter>` (with `initialEntries` when the active route matters).
- Pages that call `services/groceryApi.js` must mock it with `vi.mock('../../src/services/groceryApi.js')`, never hit the real server, and use `findBy…` for data that loads asynchronously.

## Template

```jsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MyComponent from '../../src/components/MyComponent.jsx';

describe('MyComponent', () => {
  it('renders its content', () => {
    render(<MyComponent label="Hello" onClick={vi.fn()} />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });

  it('calls onClick when the button is clicked', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<MyComponent label="Hello" onClick={onClick} />);

    await user.click(screen.getByRole('button', { name: /hello/i }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
```
