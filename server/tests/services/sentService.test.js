import * as sentService from '../../src/services/sentService.js';

describe('sentService', () => {
  it('starts with no batches', () => {
    expect(sentService.listBatches()).toEqual([]);
  });

  it('records a copy of the items with an id and time, and lists newest first', () => {
    const item = { id: 'a', name: 'Milk', quantity: 1, purchased: true, createdAt: 'x' };
    const first = sentService.recordBatch([item]);
    const second = sentService.recordBatch([{ ...item, purchased: false }]);

    expect(first).toMatchObject({
      id: expect.any(String),
      sentAt: expect.any(String),
      items: [{ id: 'a', name: 'Milk', quantity: 1, purchased: true }],
    });
    expect(first.items[0]).not.toHaveProperty('createdAt');
    expect(sentService.listBatches().map((b) => b.id)).toEqual([second.id, first.id]);
  });

  it('keeps the record unchanged when the original item changes later', () => {
    const item = { id: 'b', name: 'Eggs', quantity: 12, purchased: true };
    const batch = sentService.recordBatch([item]);

    item.purchased = false;
    item.name = 'Changed';

    expect(batch.items[0]).toEqual({ id: 'b', name: 'Eggs', quantity: 12, purchased: true });
  });
});
