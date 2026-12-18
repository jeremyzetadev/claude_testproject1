// HTTP layer: reads the request, validates it, calls the service and picks the status code.
import * as groceryService from '../services/groceryService.js';
import {
  validateNewGrocery,
  validateGroceryChanges,
  validateBatchUpdate,
} from '../validators/groceryValidator.js';

export function listGroceries(req, res) {
  res.json(groceryService.listGroceries());
}

export function createGrocery(req, res) {
  const { error, value } = validateNewGrocery(req.body);
  if (error) return res.status(400).json({ error });

  res.status(201).json(groceryService.addGrocery(value));
}

export function updateGrocery(req, res) {
  const { error, value } = validateGroceryChanges(req.body);
  if (error) return res.status(400).json({ error });

  const item = groceryService.updateGrocery(req.params.id, value);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  res.json(item);
}

// Saves the client's stash of changes in one request. All or nothing.
export function updateManyGroceries(req, res) {
  const { error, value } = validateBatchUpdate(req.body);
  if (error) return res.status(400).json({ error });

  const { items, missingIds } = groceryService.updateManyGroceries(value);
  if (missingIds) return res.status(404).json({ error: 'Item not found', missingIds });
  res.json(items);
}

export function deleteGrocery(req, res) {
  const removed = groceryService.deleteGrocery(req.params.id);
  if (!removed) return res.status(404).json({ error: 'Item not found' });
  res.status(204).end();
}

export function clearGroceries(req, res) {
  if (req.query.purchased !== 'true') {
    return res.status(400).json({ error: 'Only clearing purchased items is supported (?purchased=true)' });
  }
  res.json({ removed: groceryService.clearPurchased() });
}
