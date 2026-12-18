// HTTP layer for the sent list.
import * as sentService from '../services/sentService.js';

export function listSent(req, res) {
  res.json(sentService.listBatches());
}
