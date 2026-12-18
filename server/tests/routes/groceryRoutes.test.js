import request from 'supertest';
import app from '../../src/app.js';

// The model is in memory and shared by every test in this file, so each test
// creates the items it needs instead of relying on what earlier tests left behind.
async function addItem(body) {
  const res = await request(app).post('/api/groceries').send(body);
  expect(res.status).toBe(201);
  return res.body;
}

describe('GET /api/groceries', () => {
  it('lists the items, starting with the seeded ones', async () => {
    const res = await request(app).get('/api/groceries');

    expect(res.status).toBe(200);
    expect(res.body.map((item) => item.name)).toEqual(
      expect.arrayContaining(['Milk', 'Eggs', 'Bread'])
    );
  });
});

describe('POST /api/groceries', () => {
  it('creates an item with a trimmed name and a numeric quantity', async () => {
    const res = await request(app)
      .post('/api/groceries')
      .send({ name: '  Apples ', quantity: '3' });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ name: 'Apples', quantity: 3, purchased: false });
    expect(res.body.id).toEqual(expect.any(String));
    expect(res.body.createdAt).toEqual(expect.any(String));
  });

  it('defaults the quantity to 1', async () => {
    const item = await addItem({ name: 'Pears' });
    expect(item.quantity).toBe(1);
  });

  it('rejects a blank name', async () => {
    const res = await request(app).post('/api/groceries').send({ name: '   ' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Name is required' });
  });

  it('rejects a quantity below 1 or not a whole number', async () => {
    for (const quantity of [0, 1.5, 'abc']) {
      const res = await request(app).post('/api/groceries').send({ name: 'Rice', quantity });
      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Quantity must be a whole number of at least 1');
    }
  });

  it('rejects a malformed JSON body', async () => {
    const res = await request(app)
      .post('/api/groceries')
      .set('Content-Type', 'application/json')
      .send('{bad');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Invalid JSON body' });
  });
});

describe('PATCH /api/groceries/:id', () => {
  it('updates the given fields', async () => {
    const item = await addItem({ name: 'Tea' });

    const res = await request(app)
      .patch(`/api/groceries/${item.id}`)
      .send({ purchased: true, quantity: 4, name: ' Green tea ' });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: item.id, name: 'Green tea', quantity: 4, purchased: true });
  });

  it('rejects invalid changes', async () => {
    const item = await addItem({ name: 'Jam' });
    const url = `/api/groceries/${item.id}`;

    const blank = await request(app).patch(url).send({ name: '' });
    expect(blank.status).toBe(400);
    expect(blank.body.error).toBe('Name cannot be empty');

    const notBoolean = await request(app).patch(url).send({ purchased: 'yes' });
    expect(notBoolean.status).toBe(400);
    expect(notBoolean.body.error).toBe('Purchased must be true or false');
  });

  it('returns 404 for an unknown id', async () => {
    const res = await request(app).patch('/api/groceries/nope').send({ name: 'x' });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Item not found' });
  });
});

describe('DELETE /api/groceries/:id', () => {
  it('removes the item', async () => {
    const item = await addItem({ name: 'Salt' });

    const res = await request(app).delete(`/api/groceries/${item.id}`);
    expect(res.status).toBe(204);

    const list = await request(app).get('/api/groceries');
    expect(list.body.find((i) => i.id === item.id)).toBeUndefined();
  });

  it('returns 404 for an unknown id', async () => {
    const res = await request(app).delete('/api/groceries/nope');
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/groceries', () => {
  it('only works with ?purchased=true', async () => {
    const res = await request(app).delete('/api/groceries');

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/purchased=true/);
  });

  it('removes purchased items and keeps the rest', async () => {
    const bought = await addItem({ name: 'Oil' });
    const notBought = await addItem({ name: 'Flour' });
    await request(app).patch(`/api/groceries/${bought.id}`).send({ purchased: true });

    const res = await request(app).delete('/api/groceries?purchased=true');

    expect(res.status).toBe(200);
    expect(res.body.removed).toBeGreaterThanOrEqual(1);
    const ids = (await request(app).get('/api/groceries')).body.map((i) => i.id);
    expect(ids).not.toContain(bought.id);
    expect(ids).toContain(notBought.id);
  });
});

describe('unknown URLs', () => {
  it('returns JSON 404 under /api and the HTML page elsewhere', async () => {
    const api = await request(app).get('/api/missing');
    expect(api.status).toBe(404);
    expect(api.body).toEqual({ error: 'Not found' });

    const page = await request(app).get('/no-such-page');
    expect(page.status).toBe(404);
    expect(page.headers['content-type']).toMatch(/html/);
  });
});

describe('PATCH /api/groceries (send the stash)', () => {
  it('updates several items in one request and returns them in order', async () => {
    const a = await addItem({ name: 'Lemons' });
    const b = await addItem({ name: 'Limes' });

    const res = await request(app)
      .patch('/api/groceries')
      .send({ updates: [{ id: b.id, purchased: true }, { id: a.id, purchased: true, quantity: 3 }] });

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0]).toMatchObject({ id: b.id, purchased: true });
    expect(res.body[1]).toMatchObject({ id: a.id, purchased: true, quantity: 3 });
  });

  it('changes nothing and returns 404 with the unknown ids when any id is unknown', async () => {
    const a = await addItem({ name: 'Kiwis' });

    const res = await request(app)
      .patch('/api/groceries')
      .send({ updates: [{ id: a.id, purchased: true }, { id: 'nope', purchased: true }] });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Item not found', missingIds: ['nope'] });
    const list = (await request(app).get('/api/groceries')).body;
    expect(list.find((i) => i.id === a.id).purchased).toBe(false);
  });

  it('rejects an invalid batch', async () => {
    const a = await addItem({ name: 'Figs' });
    const cases = [
      [{}, 'Updates must be a non-empty list'],
      [{ updates: [] }, 'Updates must be a non-empty list'],
      [{ updates: [{ purchased: true }] }, 'Each update needs an id'],
      [{ updates: [{ id: a.id, purchased: 'yes' }] }, 'Purchased must be true or false'],
      [{ updates: [{ id: a.id }] }, 'Each update needs a name, quantity or purchased value'],
      [
        { updates: [{ id: a.id, purchased: true }, { id: a.id, purchased: false }] },
        'Each item can only appear once',
      ],
    ];
    for (const [body, message] of cases) {
      const res = await request(app).patch('/api/groceries').send(body);
      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: message });
    }
  });
});
