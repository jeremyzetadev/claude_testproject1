// The server list: what the server holds right now. "Get from server" moves
// amounts from it back to the grocery list.
import * as Grocery from '../models/groceryModel.js';
import * as Stored from '../models/storedModel.js';
import { checkAvailability, addByName, takeFrom } from './transferService.js';

export function listStored() {
  return Stored.findAll();
}

// Moves the requested amounts back to the grocery list, all or nothing. An
// item joins a grocery item with the same name, or becomes a new one. The
// grocery item ends up not purchased, so "clear purchased" can't delete what
// was just got back.
// requests: [{ id, quantity }] with ids from the server list, already validated.
// Returns one of:
//   { missingIds }   some ids aren't on the server list; nothing changed
//   { tooMuch }      more than the server has; nothing changed
//   { retrieved: [{ name, quantity }], stored, groceries }   done: both full lists after the move
export function retrieveItems(requests) {
  const problem = checkAvailability(requests, Stored.findById);
  if (problem.missingIds || problem.tooMuch) return problem;

  const retrieved = [];
  for (const { id, quantity } of requests) {
    const item = Stored.findById(id);
    retrieved.push({ name: item.name, quantity });
    const grocery = addByName(Grocery, item.name, quantity);
    if (grocery.purchased) Grocery.update(grocery.id, { purchased: false });
    takeFrom(Stored, item, quantity);
  }

  return { retrieved, stored: Stored.findAll(), groceries: Grocery.findAll() };
}
