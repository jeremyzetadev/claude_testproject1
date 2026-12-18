import request from 'supertest';
import app from '../../src/app.js';

describe('GET /api/health', () => {
  it('reports that the server is up, with its status details', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      status: 'ok',
      time: expect.any(String),
      startedAt: expect.any(String),
      uptimeSeconds: expect.any(Number),
      nodeVersion: process.version,
      memoryMb: expect.any(Number),
      lists: {
        groceries: { items: expect.any(Number), quantity: expect.any(Number) },
        server: { items: expect.any(Number), quantity: expect.any(Number) },
        sends: expect.any(Number),
      },
    });
    expect(Date.parse(res.body.startedAt)).toBeLessThanOrEqual(Date.parse(res.body.time));
  });

  it('counts change after a send', async () => {
    const before = (await request(app).get('/api/health')).body.lists;
    const item = (await request(app).post('/api/groceries').send({ name: 'Rice', quantity: 4 })).body;
    await request(app).post('/api/sent').send({ items: [{ id: item.id, quantity: 3 }] }).expect(201);

    const after = (await request(app).get('/api/health')).body.lists;
    expect(after.groceries.quantity).toBe(before.groceries.quantity + 1);
    expect(after.server.quantity).toBe(before.server.quantity + 3);
    expect(after.sends).toBe(before.sends + 1);
  });
});
