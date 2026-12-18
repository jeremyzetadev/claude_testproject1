// Server status for the client's Status page (and for scripts that only check
// `status === 'ok'`): how long the server has run and what it holds.
import * as Grocery from '../models/groceryModel.js';
import * as Stored from '../models/storedModel.js';
import * as Sent from '../models/sentModel.js';

const totalQuantity = (items) => items.reduce((sum, i) => sum + i.quantity, 0);

// now, uptime and production are passed in by tests; normally they come from
// the clock and NODE_ENV. In production the Node.js version and memory use are
// left out: the endpoint is public, and they would help an attacker.
export function getHealth({
  now = new Date(),
  uptimeSeconds = process.uptime(),
  production = process.env.NODE_ENV === 'production',
} = {}) {
  const groceries = Grocery.findAll();
  const stored = Stored.findAll();
  const uptime = Math.floor(uptimeSeconds);

  return {
    status: 'ok',
    time: now.toISOString(),
    startedAt: new Date(now.getTime() - uptime * 1000).toISOString(),
    uptimeSeconds: uptime,
    ...(production
      ? {}
      : {
          nodeVersion: process.version,
          memoryMb: Math.round(process.memoryUsage().rss / 1024 / 1024),
        }),
    lists: {
      groceries: { items: groceries.length, quantity: totalQuantity(groceries) },
      server: { items: stored.length, quantity: totalQuantity(stored) },
      sends: Sent.findAll().length,
    },
  };
}
