import * as Grocery from '../models/groceryModel.js';

function parseQuantity(value) {
  if (value === undefined) return undefined;
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 ? n : null;
}

export function listGroceries(req, res) {
  res.json(Grocery.findAll());
}

export function createGrocery(req, res) {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }

  const quantity = parseQuantity(req.body.quantity);
  if (quantity === null) {
    return res.status(400).json({ error: 'Quantity must be a whole number of at least 1' });
  }

  const item = Grocery.create({ name, quantity: quantity ?? 1 });
  res.status(201).json(item);
}

export function updateGrocery(req, res) {
  const changes = {};
  const { name, quantity, purchased } = req.body ?? {};

  if (name !== undefined) {
    const trimmed = typeof name === 'string' ? name.trim() : '';
    if (!trimmed) return res.status(400).json({ error: 'Name cannot be empty' });
    changes.name = trimmed;
  }
  if (quantity !== undefined) {
    const q = parseQuantity(quantity);
    if (q === null) {
      return res.status(400).json({ error: 'Quantity must be a whole number of at least 1' });
    }
    changes.quantity = q;
  }
  if (purchased !== undefined) {
    if (typeof purchased !== 'boolean') {
      return res.status(400).json({ error: 'Purchased must be true or false' });
    }
    changes.purchased = purchased;
  }

  const item = Grocery.update(req.params.id, changes);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  res.json(item);
}

export function deleteGrocery(req, res) {
  const removed = Grocery.remove(req.params.id);
  if (!removed) return res.status(404).json({ error: 'Item not found' });
  res.status(204).end();
}

export function clearGroceries(req, res) {
  if (req.query.purchased !== 'true') {
    return res.status(400).json({ error: 'Only clearing purchased items is supported (?purchased=true)' });
  }
  const removed = Grocery.removePurchased();
  res.json({ removed });
}
