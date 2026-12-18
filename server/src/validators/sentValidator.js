// Checks the body of POST /api/sent: { items: [{ id, quantity }, ...] }
// Returns { error } when it's invalid, or { value: [{ id, quantity }] } with numbers parsed.
// Whether each id exists and has enough on the list is checked by the service.

export const MAX_SEND_ITEMS = 100;

export function validateSend(body) {
  const items = body?.items;
  if (!Array.isArray(items) || items.length === 0) {
    return { error: 'Pick at least one item to send' };
  }
  if (items.length > MAX_SEND_ITEMS) {
    return { error: `Send at most ${MAX_SEND_ITEMS} items at once` };
  }

  const seen = new Set();
  const value = [];
  for (const item of items) {
    const id = item?.id;
    if (typeof id !== 'string' || !id) return { error: 'Each item needs an id' };
    if (seen.has(id)) return { error: 'Each item can only appear once' };
    seen.add(id);

    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
      return { error: 'Quantity to send must be a whole number of at least 1' };
    }
    value.push({ id, quantity });
  }

  return { value };
}
