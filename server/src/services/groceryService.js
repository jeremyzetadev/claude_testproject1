// Business logic for the grocery list. Knows nothing about HTTP (no req/res),
// and is the only layer that talks to the model.
import * as Grocery from '../models/groceryModel.js';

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

// Returns true when an item was removed.
export function deleteGrocery(id) {
  return Grocery.remove(id);
}

// Returns how many purchased items were removed.
export function clearPurchased() {
  return Grocery.removePurchased();
}
