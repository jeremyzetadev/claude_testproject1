// The "sent" list: what the client moved off its grocery list with "Send to server".
import * as Grocery from '../models/groceryModel.js';
import * as Sent from '../models/sentModel.js';

// Moves the requested amounts from the grocery list to the sent list, all or nothing.
// requests: [{ id, quantity }], already validated (whole numbers ≥ 1, unique ids).
// Returns one of:
//   { missingIds }                      some ids aren't on the list; nothing changed
//   { tooMuch: [{ id, name, available, requested }] }   asked for more than the list has; nothing changed
//   { batch, updated, removedIds }      done: items with some left over are in `updated`
//                                       (new quantity), fully sent ones are in `removedIds`
export function sendItems(requests) {
  const missingIds = requests.map((r) => r.id).filter((id) => !Grocery.findById(id));
  if (missingIds.length > 0) return { missingIds };

  const tooMuch = requests
    .map((r) => ({ request: r, item: Grocery.findById(r.id) }))
    .filter(({ request, item }) => request.quantity > item.quantity)
    .map(({ request, item }) => ({
      id: item.id,
      name: item.name,
      available: item.quantity,
      requested: request.quantity,
    }));
  if (tooMuch.length > 0) return { tooMuch };

  const sentItems = [];
  const updated = [];
  const removedIds = [];
  for (const { id, quantity } of requests) {
    const item = Grocery.findById(id);
    sentItems.push({ id, name: item.name, quantity });
    const left = item.quantity - quantity;
    if (left === 0) {
      Grocery.remove(id);
      removedIds.push(id);
    } else {
      updated.push(Grocery.update(id, { quantity: left }));
    }
  }

  return { batch: Sent.create(sentItems), updated, removedIds };
}

// Newest batch first.
export function listBatches() {
  return [...Sent.findAll()].reverse();
}
