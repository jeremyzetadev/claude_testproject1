import request from 'supertest';
import app from '../../src/app.js';

async function addItem(name, quantity = 1) {
  const res = await request(app).post('/api/groceries').send({ name, quantity });
  expect(res.status).toBe(201);
  return res.body;
}

async function groceryList() {
  return (await request(app).get('/api/groceries')).body;
}

describe('GET /api/sent', () => {
  it('starts empty: nothing has been sent yet', async () => {
    const res = await request(app).get('/api/sent');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

describe('POST /api/sent (Send to server)', () => {
  it('moves the amounts off the grocery list and records them', async () => {
    const eggs = await addItem('Eggs', 12);
    const milk = await addItem('Milk', 1);

    const res = await request(app)
      .post('/api/sent')
      .send({ items: [{ id: eggs.id, quantity: 5 }, { id: milk.id, quantity: 1 }] });

    expect(res.status).toBe(201);
    expect(res.body.removedIds).toEqual([milk.id]);
    expect(res.body.updated).toEqual([expect.objectContaining({ id: eggs.id, quantity: 7 })]);
    expect(res.body.batch.items).toEqual([
      { id: eggs.id, name: 'Eggs', quantity: 5 },
      { id: milk.id, name: 'Milk', quantity: 1 },
    ]);

    const list = await groceryList();
    expect(list.find((i) => i.id === eggs.id).quantity).toBe(7);
    expect(list.find((i) => i.id === milk.id)).toBeUndefined();

    const sent = (await request(app).get('/api/sent')).body;
    expect(sent[0].id).toBe(res.body.batch.id);

    const stored = (await request(app).get('/api/stored')).body;
    expect(stored).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'Eggs', quantity: 5 }),
        expect.objectContaining({ name: 'Milk', quantity: 1 }),
      ])
    );
  });

  it('lists batches newest first', async () => {
    const tea = await addItem('Tea', 5);
    const first = (await request(app).post('/api/sent').send({ items: [{ id: tea.id, quantity: 1 }] })).body.batch;
    const second = (await request(app).post('/api/sent').send({ items: [{ id: tea.id, quantity: 2 }] })).body.batch;

    const ids = (await request(app).get('/api/sent')).body.map((b) => b.id);
    expect(ids.indexOf(second.id)).toBeLessThan(ids.indexOf(first.id));
  });

  it('returns 404 with the unknown ids and changes nothing', async () => {
    const jam = await addItem('Jam', 2);
    const before = (await request(app).get('/api/sent')).body.length;

    const res = await request(app)
      .post('/api/sent')
      .send({ items: [{ id: jam.id, quantity: 1 }, { id: 'nope', quantity: 1 }] });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Item not found', missingIds: ['nope'] });
    expect((await groceryList()).find((i) => i.id === jam.id).quantity).toBe(2);
    expect((await request(app).get('/api/sent')).body).toHaveLength(before);
  });

  it('returns 400 when more is sent than the list has, and changes nothing', async () => {
    const rice = await addItem('Rice', 2);

    const res = await request(app).post('/api/sent').send({ items: [{ id: rice.id, quantity: 3 }] });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Can't send 3 Rice: only 2 on the list");
    expect(res.body.tooMuch).toEqual([{ id: rice.id, name: 'Rice', available: 2, requested: 3 }]);
    expect((await groceryList()).find((i) => i.id === rice.id).quantity).toBe(2);
  });

  it('rejects an invalid body', async () => {
    const cases = [
      [{}, 'Pick at least one item to send'],
      [{ items: [] }, 'Pick at least one item to send'],
      [{ items: [{ quantity: 1 }] }, 'Each item needs an id'],
      [{ items: [{ id: 'x', quantity: 0 }] }, 'Quantity to send must be a whole number of at least 1'],
      [{ items: [{ id: 'x', quantity: 1 }, { id: 'x', quantity: 1 }] }, 'Each item can only appear once'],
    ];
    for (const [body, message] of cases) {
      const res = await request(app).post('/api/sent').send(body);
      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: message });
    }
  });

  it('the old batch endpoint PATCH /api/groceries is gone', async () => {
    const res = await request(app).patch('/api/groceries').send({ updates: [] });
    expect(res.status).toBe(404);
  });
});

describe('GET /sent (server page)', () => {
  it('serves the HTML page with the "Get from server" button', async () => {
    const res = await request(app).get('/sent');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/html/);
    expect(res.text).toContain('Get from server');
    expect(res.text).toContain("fetch('/api/sent')");
  });
});
