// Checks the body of a transfer between the grocery list and the server list:
// POST /api/sent ("send") and POST /api/stored/retrieve ("get"), both
// { items: [{ id, quantity }, ...] }.
// Returns { error } when it's invalid, or { value: [{ id, quantity }] } with numbers parsed.
// Whether each id exists and has enough is checked by the service.

export const MAX_TRANSFER_ITEMS = 100;

export function validateTransfer(body, verb) {
  const items = body?.items;
  if (!Array.isArray(items) || items.length === 0) {
    return { error: `Pick at least one item to ${verb}` };
  }
  if (items.length > MAX_TRANSFER_ITEMS) {
    return { error: `${capitalize(verb)} at most ${MAX_TRANSFER_ITEMS} items at once` };
  }

  const seen = new Set();
  const value = [];
  for (const item of items) {
    const id = item?.id;
    if (typeof id !== 'string' || !id) return { error: 'Each item needs an id' };
    if (seen.has(id)) return { error: 'Each item can only appear once' };
    seen.add(id);

    // null and '' would otherwise become 0; booleans would become 0 or 1.
    const raw = item.quantity;
    const quantity = typeof raw === 'number' || typeof raw === 'string' ? Number(raw) : NaN;
    if (raw === '' || !Number.isInteger(quantity) || quantity < 1) {
      return { error: `Quantity to ${verb} must be a whole number of at least 1` };
    }
    value.push({ id, quantity });
  }

  return { value };
}

export const validateSend = (body) => validateTransfer(body, 'send');
export const validateRetrieve = (body) => validateTransfer(body, 'get');

function capitalize(word) {
  return word[0].toUpperCase() + word.slice(1);
}
