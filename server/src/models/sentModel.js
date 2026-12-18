import { randomUUID } from 'node:crypto';

// In-memory record of everything the client sent with "Send to server".
// Separate from the grocery list, and reset whenever the server restarts.
// A batch is { id, sentAt, items: [{ id, name, quantity }] }, where quantity
// is how many were sent (taken off the grocery list).
let batches = [];

export function create(items) {
  const batch = {
    id: randomUUID(),
    sentAt: new Date().toISOString(),
    items: items.map(({ id, name, quantity }) => ({ id, name, quantity })),
  };
  batches.push(batch);
  return batch;
}

export function findAll() {
  return batches;
}
