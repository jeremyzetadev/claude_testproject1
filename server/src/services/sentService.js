// The "sent" list: a record of each batch of changes the client sent to the server.
import * as Sent from '../models/sentModel.js';

// Saves a batch of updated grocery items and returns it.
export function recordBatch(items) {
  return Sent.create(items);
}

// Newest batch first.
export function listBatches() {
  return [...Sent.findAll()].reverse();
}
