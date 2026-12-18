import { randomUUID } from 'node:crypto';

// In-memory record of every stash the client sent with "Send to server".
// Separate from the grocery list, and reset whenever the server restarts.
// A batch is { id, sentAt, items: [{ id, name, quantity, purchased }] }.
let batches = [];

export function create(items) {
  const batch = {
    id: randomUUID(),
    sentAt: new Date().toISOString(),
    // Copy the items as they were when sent, so later edits to the grocery
    // list don't change this record.
    items: items.map(({ id, name, quantity, purchased }) => ({ id, name, quantity, purchased })),
  };
  batches.push(batch);
  return batch;
}

export function findAll() {
  return batches;
}
