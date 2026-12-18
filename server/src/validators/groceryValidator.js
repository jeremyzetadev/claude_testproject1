// Checks request bodies for grocery items.
// Each function returns { error } when the input is invalid, or { value } with the cleaned data.

const QUANTITY_ERROR = 'Quantity must be a whole number of at least 1';

function parseQuantity(value) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 ? n : null;
}

export function validateNewGrocery(body) {
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  if (!name) return { error: 'Name is required' };

  let quantity = 1;
  if (body.quantity !== undefined) {
    quantity = parseQuantity(body.quantity);
    if (quantity === null) return { error: QUANTITY_ERROR };
  }

  return { value: { name, quantity } };
}

export function validateGroceryChanges(body) {
  const changes = {};
  const { name, quantity, purchased } = body ?? {};

  if (name !== undefined) {
    const trimmed = typeof name === 'string' ? name.trim() : '';
    if (!trimmed) return { error: 'Name cannot be empty' };
    changes.name = trimmed;
  }
  if (quantity !== undefined) {
    const q = parseQuantity(quantity);
    if (q === null) return { error: QUANTITY_ERROR };
    changes.quantity = q;
  }
  if (purchased !== undefined) {
    if (typeof purchased !== 'boolean') return { error: 'Purchased must be true or false' };
    changes.purchased = purchased;
  }

  return { value: changes };
}

export const MAX_BATCH_UPDATES = 100;

// Body of PATCH /api/groceries: { updates: [{ id, name?, quantity?, purchased? }, ...] }
// Returns { value: [{ id, changes }] } with each entry's changes cleaned.
export function validateBatchUpdate(body) {
  const updates = body?.updates;
  if (!Array.isArray(updates) || updates.length === 0) {
    return { error: 'Updates must be a non-empty list' };
  }
  if (updates.length > MAX_BATCH_UPDATES) {
    return { error: `Send at most ${MAX_BATCH_UPDATES} updates at once` };
  }

  const seen = new Set();
  const value = [];
  for (const update of updates) {
    const id = update?.id;
    if (typeof id !== 'string' || !id) return { error: 'Each update needs an id' };
    if (seen.has(id)) return { error: 'Each item can only appear once' };
    seen.add(id);

    const { id: _id, ...fields } = update;
    const { error, value: changes } = validateGroceryChanges(fields);
    if (error) return { error };
    if (Object.keys(changes).length === 0) {
      return { error: 'Each update needs a name, quantity or purchased value' };
    }
    value.push({ id, changes });
  }

  return { value };
}
