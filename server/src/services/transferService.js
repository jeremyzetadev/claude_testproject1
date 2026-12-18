// Shared steps for moving amounts between the grocery list and the server list.

// Finds requests that can't be met: unknown ids, or more than there is.
// findItem(id) looks an id up in the list being taken from.
// Returns {} when everything can be moved, else { missingIds } or
// { tooMuch: [{ id, name, available, requested }] }.
export function checkAvailability(requests, findItem) {
  const missingIds = requests.map((r) => r.id).filter((id) => !findItem(id));
  if (missingIds.length > 0) return { missingIds };

  const tooMuch = requests
    .map((request) => ({ request, item: findItem(request.id) }))
    .filter(({ request, item }) => request.quantity > item.quantity)
    .map(({ request, item }) => ({
      id: item.id,
      name: item.name,
      available: item.quantity,
      requested: request.quantity,
    }));
  if (tooMuch.length > 0) return { tooMuch };

  return {};
}

// Adds `quantity` of `name` to a list model (groceryModel or storedModel),
// joining an item with the same name if there is one. Returns that item.
export function addByName(model, name, quantity) {
  const existing = model.findByName(name);
  if (existing) return model.update(existing.id, { quantity: existing.quantity + quantity });
  return model.create({ name, quantity });
}

// Takes `quantity` off an item of a list model, removing it when none is left.
// Returns the updated item, or null when it was removed.
export function takeFrom(model, item, quantity) {
  const left = item.quantity - quantity;
  if (left === 0) {
    model.remove(item.id);
    return null;
  }
  return model.update(item.id, { quantity: left });
}
