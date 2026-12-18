import { randomUUID } from 'node:crypto';

// In-memory "server list": the items the server holds right now, one entry
// per name. Sending adds to it, "Get from server" takes from it. Reset
// whenever the server restarts. An item is { id, name, quantity }.
let stored = [];

export function create({ name, quantity }) {
  const item = { id: randomUUID(), name, quantity };
  stored.push(item);
  return item;
}

export function findAll() {
  return stored;
}

export function findById(id) {
  return stored.find((item) => item.id === id);
}

// Names match ignoring case and surrounding spaces ("eggs" is "Eggs").
export function findByName(name) {
  const key = name.trim().toLowerCase();
  return stored.find((item) => item.name.trim().toLowerCase() === key);
}

export function update(id, changes) {
  const item = findById(id);
  if (!item) return null;
  Object.assign(item, changes);
  return item;
}

export function remove(id) {
  const before = stored.length;
  stored = stored.filter((item) => item.id !== id);
  return stored.length < before;
}
