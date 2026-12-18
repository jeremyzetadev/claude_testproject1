// HTTP layer for sending: the send log and "Send to server".
import * as sentService from '../services/sentService.js';
import { validateSend } from '../validators/transferValidator.js';
import { sendTransferProblem } from './transferResponses.js';

export function listSent(req, res) {
  res.json(sentService.listBatches());
}

// "Send to server": moves the picked amounts off the grocery list. All or nothing.
export function sendItems(req, res) {
  const { error, value } = validateSend(req.body);
  if (error) return res.status(400).json({ error });

  const result = sentService.sendItems(value);
  if (sendTransferProblem(res, result, { place: 'list', verb: 'send' })) return;
  res.status(201).json(result);
}
