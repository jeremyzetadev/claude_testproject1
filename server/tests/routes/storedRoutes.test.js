import request from 'supertest';
import app from '../../src/app.js';

async function addItem(name, quantity = 1) {
  const res = await request(app).post('/api/groceries').send({ name, quantity });
  expect(res.status).toBe(201);
  return res.body;
}
const send = (items) => request(app).post('/api/sent').send({ items });
const retrieve = (items) => request(app).post('/api/stored/retrieve').send({ items });
const storedList = async () => (await request(app).get('/api/stored')).body;
const groceryList = async () => (await request(app).get('/api/groceries')).body;
const byName = (list, name) => list.find((i) => i.name === name);

describe('GET /api/stored', () => {
  it('starts empty', async () => {
    const res = await request(app).get('/api/stored');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('holds one entry per name with the total sent', async () => {
    const eggs = await addItem('Eggs2', 12);
    await send([{ id: eggs.id, quantity: 5 }]).expect(201);
    await send([{ id: eggs.id, quantity: 2 }]).expect(201);

    const list = await storedList();
    expect(list.filter((i) => i.name === 'Eggs2')).toEqual([
      { id: expect.any(String), name: 'Eggs2', quantity: 7 },
    ]);
  });
});

describe('POST /api/stored/retrieve (Get from server)', () => {
  it('moves the amounts back and returns both lists', async () => {
    const tea = await addItem('Tea', 6);
    await send([{ id: tea.id, quantity: 6 }]).expect(201);
    const storedTea = byName(await storedList(), 'Tea');

    const res = await retrieve([{ id: storedTea.id, quantity: 4 }]);

    expect(res.status).toBe(200);
    expect(res.body.retrieved).toEqual([{ name: 'Tea', quantity: 4 }]);
    expect(byName(res.body.stored, 'Tea').quantity).toBe(2);
    expect(byName(res.body.groceries, 'Tea').quantity).toBe(4);
    expect(byName(await groceryList(), 'Tea').quantity).toBe(4);
    expect(byName(await storedList(), 'Tea').quantity).toBe(2);
  });

  it('joins an existing grocery item of the same name', async () => {
    const jam = await addItem('Jam', 5);
    await send([{ id: jam.id, quantity: 3 }]).expect(201);
    const storedJam = byName(await storedList(), 'Jam');

    await retrieve([{ id: storedJam.id, quantity: 3 }]).expect(200);

    const jams = (await groceryList()).filter((i) => i.name === 'Jam');
    expect(jams).toEqual([expect.objectContaining({ id: jam.id, quantity: 5 })]);
    expect(byName(await storedList(), 'Jam')).toBeUndefined();
  });

  it('returns 404 with the unknown ids and changes nothing', async () => {
    const rice = await addItem('Rice', 2);
    await send([{ id: rice.id, quantity: 2 }]).expect(201);
    const storedRice = byName(await storedList(), 'Rice');

    const res = await retrieve([{ id: storedRice.id, quantity: 1 }, { id: 'nope', quantity: 1 }]);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Item not found', missingIds: ['nope'] });
    expect(byName(await storedList(), 'Rice').quantity).toBe(2);
    expect(byName(await groceryList(), 'Rice')).toBeUndefined();
  });

  it('returns 400 when more is asked for than the server has, and changes nothing', async () => {
    const oil = await addItem('Oil', 3);
    await send([{ id: oil.id, quantity: 1 }]).expect(201);
    const storedOil = byName(await storedList(), 'Oil');

    const res = await retrieve([{ id: storedOil.id, quantity: 2 }]);

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Can't get 2 Oil: only 1 on the server");
    expect(byName(await storedList(), 'Oil').quantity).toBe(1);
    expect(byName(await groceryList(), 'Oil').quantity).toBe(2);
  });

  it('a grocery id is not a server-list id', async () => {
    const salt = await addItem('Salt', 2);
    await send([{ id: salt.id, quantity: 1 }]).expect(201);

    const res = await retrieve([{ id: salt.id, quantity: 1 }]);
    expect(res.status).toBe(404);
  });

  it('rejects an invalid body', async () => {
    const cases = [
      [{}, 'Pick at least one item to get'],
      [{ items: [] }, 'Pick at least one item to get'],
      [{ items: [{ quantity: 1 }] }, 'Each item needs an id'],
      [{ items: [{ id: 'x', quantity: 0 }] }, 'Quantity to get must be a whole number of at least 1'],
      [{ items: [{ id: 'x', quantity: 1 }, { id: 'x', quantity: 1 }] }, 'Each item can only appear once'],
    ];
    for (const [body, message] of cases) {
      const res = await request(app).post('/api/stored/retrieve').send(body);
      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: message });
    }
  });

  it('rejects malformed JSON and unknown methods', async () => {
    const bad = await request(app).post('/api/stored/retrieve').set('Content-Type', 'application/json').send('{bad');
    expect(bad.status).toBe(400);
    expect(bad.body).toEqual({ error: 'Invalid JSON body' });

    expect((await request(app).get('/api/stored/retrieve')).status).toBe(404);
    expect((await request(app).delete('/api/stored')).status).toBe(404);
  });
});
