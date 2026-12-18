// HTTP layer for the server status shown on the client's Status page.
import * as healthService from '../services/healthService.js';

export function getHealth(req, res) {
  res.json(healthService.getHealth());
}
