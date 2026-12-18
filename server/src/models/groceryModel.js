import { randomUUID } from 'node:crypto';

// In-memory storage: the list resets whenever the server restarts.
let groceries = [];

export function create({ name, quantity = 1 }) {
  const item = {
    id: randomUUID(),
    name,
    quantity,
    purchased: false,
    createdAt: new Date().toISOString(),
  };
  groceries.push(item);
  return item;
}

export function findAll() {
  return groceries;
}

export function findById(id) {
  return groceries.find((item) => item.id === id);
}

// Names match ignoring case and surrounding spaces ("eggs" is "Eggs").
export function findByName(name) {
  const key = name.trim().toLowerCase();
  return groceries.find((item) => item.name.trim().toLowerCase() === key);
}

export function update(id, changes) {
  const item = findById(id);
  if (!item) return null;
  Object.assign(item, changes);
  return item;
}

export function remove(id) {
  const before = groceries.length;
  groceries = groceries.filter((item) => item.id !== id);
  return groceries.length < before;
}

export function removePurchased() {
  const before = groceries.length;
  groceries = groceries.filter((item) => !item.purchased);
  return before - groceries.length;
}

// Sample items so the list isn't empty on first load.
create({ name: 'Milk', quantity: 1 });
create({ name: 'Eggs', quantity: 12 });
create({ name: 'Bread', quantity: 2 });
