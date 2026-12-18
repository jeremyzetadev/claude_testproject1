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
