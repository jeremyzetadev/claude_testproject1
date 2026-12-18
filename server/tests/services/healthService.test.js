import { getHealth } from '../../src/services/healthService.js';
import * as groceryService from '../../src/services/groceryService.js';
import * as sentService from '../../src/services/sentService.js';

describe('healthService.getHealth', () => {
  it('reports ok with the time, start time and whole-second uptime', () => {
    const now = new Date('2026-12-18T12:00:00.000Z');
    const health = getHealth({ now, uptimeSeconds: 90.7 });

    expect(health.status).toBe('ok');
    expect(health.time).toBe('2026-12-18T12:00:00.000Z');
    expect(health.uptimeSeconds).toBe(90);
    expect(health.startedAt).toBe('2026-12-18T11:58:30.000Z');
    expect(health.nodeVersion).toBe(process.version);
    expect(health.memoryMb).toBeGreaterThan(0);
  });

  it('counts the seeded grocery list and empty server list', () => {
    expect(getHealth().lists).toEqual({
      groceries: { items: 3, quantity: 15 },
      server: { items: 0, quantity: 0 },
      sends: 0,
    });
  });

  it('follows sends between the lists', () => {
    const eggs = groceryService.listGroceries().find((i) => i.name === 'Eggs');
    sentService.sendItems([{ id: eggs.id, quantity: 5 }]);

    expect(getHealth().lists).toEqual({
      groceries: { items: 3, quantity: 10 },
      server: { items: 1, quantity: 5 },
      sends: 1,
    });
  });

  it('leaves out the Node.js version and memory in production', () => {
    const health = getHealth({ production: true });
    expect(health).not.toHaveProperty('nodeVersion');
    expect(health).not.toHaveProperty('memoryMb');
    expect(health.status).toBe('ok');
    expect(health.lists).toBeDefined();
  });
});
