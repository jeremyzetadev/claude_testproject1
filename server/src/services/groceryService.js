// Business logic for the grocery list. Knows nothing about HTTP (no req/res),
// and is the only layer that talks to the model.
import * as Grocery from '../models/groceryModel.js';
import { recordBatch } from './sentService.js';

export function listGroceries() {
  return Grocery.findAll();
}

export function addGrocery({ name, quantity }) {
  return Grocery.create({ name, quantity });
}

// Returns the updated item, or null when no item has that id.
export function updateGrocery(id, changes) {
  return Grocery.update(id, changes);
}

// Applies several updates as one unit: if any id is unknown, nothing changes.
// A successful batch is also recorded in the sent list.
// Returns { items } (the updated items, in the order given) or { missingIds }.
export function updateManyGroceries(updates) {
  const missingIds = updates.map((u) => u.id).filter((id) => !Grocery.findById(id));
  if (missingIds.length > 0) return { missingIds };

  const items = updates.map(({ id, changes }) => Grocery.update(id, changes));
  recordBatch(items);
  return { items };
}

// Returns true when an item was removed.
export function deleteGrocery(id) {
  return Grocery.remove(id);
}

// Returns how many purchased items were removed.
export function clearPurchased() {
  return Grocery.removePurchased();
}
