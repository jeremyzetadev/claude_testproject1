import request from 'supertest';
import app from '../../src/app.js';

async function addItem(name) {
  const res = await request(app).post('/api/groceries').send({ name });
  expect(res.status).toBe(201);
  return res.body;
}

describe('GET /api/sent', () => {
  it('starts empty: nothing has been sent yet', async () => {
    const res = await request(app).get('/api/sent');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('records each "Send to server" batch, newest first', async () => {
    const a = await addItem('Apples');
    const b = await addItem('Pears');

    await request(app)
      .patch('/api/groceries')
      .send({ updates: [{ id: a.id, purchased: true }] })
      .expect(200);
    await request(app)
      .patch('/api/groceries')
      .send({ updates: [{ id: b.id, purchased: true }, { id: a.id, purchased: false }] })
      .expect(200);

    const res = await request(app).get('/api/sent');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);

    const [newest, oldest] = res.body;
    expect(newest.items).toEqual([
      { id: b.id, name: 'Pears', quantity: 1, purchased: true },
      { id: a.id, name: 'Apples', quantity: 1, purchased: false },
    ]);
    expect(oldest.items).toEqual([{ id: a.id, name: 'Apples', quantity: 1, purchased: true }]);
    expect(newest.id).toEqual(expect.any(String));
    expect(Date.parse(newest.sentAt)).not.toBeNaN();
  });

  it('records nothing when a batch is rejected', async () => {
    const before = (await request(app).get('/api/sent')).body.length;

    await request(app).patch('/api/groceries').send({ updates: [{ id: 'nope', purchased: true }] }).expect(404);
    await request(app).patch('/api/groceries').send({ updates: [] }).expect(400);

    expect((await request(app).get('/api/sent')).body).toHaveLength(before);
  });

  it('records nothing for single-item edits (only the stash is recorded)', async () => {
    const before = (await request(app).get('/api/sent')).body.length;
    const c = await addItem('Kiwis');

    await request(app).patch(`/api/groceries/${c.id}`).send({ purchased: true }).expect(200);

    expect((await request(app).get('/api/sent')).body).toHaveLength(before);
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
