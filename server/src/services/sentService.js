// "Send to server": moves amounts from the grocery list to the server list,
// and keeps a log of every send (the sent log shown at /sent).
import * as Grocery from '../models/groceryModel.js';
import * as Sent from '../models/sentModel.js';
import * as Stored from '../models/storedModel.js';
import { checkAvailability, addByName, takeFrom } from './transferService.js';

// Moves the requested amounts, all or nothing.
// requests: [{ id, quantity }], already validated (whole numbers ≥ 1, unique ids).
// Returns one of:
//   { missingIds }                      some ids aren't on the grocery list; nothing changed
//   { tooMuch: [{ id, name, available, requested }] }   more than the list has; nothing changed
//   { batch, updated, removedIds }      done: items with some left over are in `updated`
//                                       (new quantity), fully sent ones are in `removedIds`
export function sendItems(requests) {
  const problem = checkAvailability(requests, Grocery.findById);
  if (problem.missingIds || problem.tooMuch) return problem;

  const sentItems = [];
  const updated = [];
  const removedIds = [];
  for (const { id, quantity } of requests) {
    const item = Grocery.findById(id);
    sentItems.push({ id, name: item.name, quantity });
    addByName(Stored, item.name, quantity);
    const left = takeFrom(Grocery, item, quantity);
    if (left) updated.push(left);
    else removedIds.push(id);
  }

  return { batch: Sent.create(sentItems), updated, removedIds };
}

// The send log, newest first.
export function listBatches() {
  return [...Sent.findAll()].reverse();
}
