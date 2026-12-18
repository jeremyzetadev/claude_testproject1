// HTTP layer for the sent list.
import * as sentService from '../services/sentService.js';
import { validateSend } from '../validators/sentValidator.js';

export function listSent(req, res) {
  res.json(sentService.listBatches());
}

// "Send to server": moves the picked amounts off the grocery list. All or nothing.
export function sendItems(req, res) {
  const { error, value } = validateSend(req.body);
  if (error) return res.status(400).json({ error });

  const result = sentService.sendItems(value);
  if (result.missingIds) {
    return res.status(404).json({ error: 'Item not found', missingIds: result.missingIds });
  }
  if (result.tooMuch) {
    const [first] = result.tooMuch;
    return res.status(400).json({
      error: `Can't send ${first.requested} ${first.name}: only ${first.available} on the list`,
      tooMuch: result.tooMuch,
    });
  }
  res.status(201).json(result);
}
