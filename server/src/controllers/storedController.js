// HTTP layer for the server list.
import * as storedService from '../services/storedService.js';
import { validateRetrieve } from '../validators/transferValidator.js';
import { sendTransferProblem } from './transferResponses.js';

export function listStored(req, res) {
  res.json(storedService.listStored());
}

// "Get from server": moves the picked amounts back to the grocery list. All or nothing.
export function retrieveItems(req, res) {
  const { error, value } = validateRetrieve(req.body);
  if (error) return res.status(400).json({ error });

  const result = storedService.retrieveItems(value);
  if (sendTransferProblem(res, result, { place: 'server', verb: 'get' })) return;
  res.json(result);
}
