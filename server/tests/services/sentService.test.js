import * as sentService from '../../src/services/sentService.js';
import * as groceryService from '../../src/services/groceryService.js';

const quantityOf = (id) => groceryService.listGroceries().find((i) => i.id === id)?.quantity;

describe('sentService', () => {
  it('starts with no batches', () => {
    expect(sentService.listBatches()).toEqual([]);
  });

  it('takes part of an item off the list and records what was sent', () => {
    const eggs = groceryService.addGrocery({ name: 'Eggs', quantity: 12 });

    const result = sentService.sendItems([{ id: eggs.id, quantity: 5 }]);

    expect(result.removedIds).toEqual([]);
    expect(result.updated).toEqual([expect.objectContaining({ id: eggs.id, quantity: 7 })]);
    expect(result.batch).toMatchObject({
      id: expect.any(String),
      sentAt: expect.any(String),
      items: [{ id: eggs.id, name: 'Eggs', quantity: 5 }],
    });
    expect(quantityOf(eggs.id)).toBe(7);
  });

  it('removes an item from the list when all of it is sent', () => {
    const milk = groceryService.addGrocery({ name: 'Milk', quantity: 2 });

    const result = sentService.sendItems([{ id: milk.id, quantity: 2 }]);

    expect(result.removedIds).toEqual([milk.id]);
    expect(result.updated).toEqual([]);
    expect(quantityOf(milk.id)).toBeUndefined();
  });

  it('changes nothing when an id is unknown', () => {
    const tea = groceryService.addGrocery({ name: 'Tea', quantity: 3 });
    const before = sentService.listBatches().length;

    expect(
      sentService.sendItems([
        { id: tea.id, quantity: 1 },
        { id: 'nope', quantity: 1 },
      ])
    ).toEqual({ missingIds: ['nope'] });
    expect(quantityOf(tea.id)).toBe(3);
    expect(sentService.listBatches()).toHaveLength(before);
  });

  it('changes nothing when more is asked for than the list has', () => {
    const jam = groceryService.addGrocery({ name: 'Jam', quantity: 1 });
    const rice = groceryService.addGrocery({ name: 'Rice', quantity: 2 });
    const before = sentService.listBatches().length;

    expect(
      sentService.sendItems([
        { id: jam.id, quantity: 1 },
        { id: rice.id, quantity: 3 },
      ])
    ).toEqual({ tooMuch: [{ id: rice.id, name: 'Rice', available: 2, requested: 3 }] });
    expect(quantityOf(jam.id)).toBe(1);
    expect(quantityOf(rice.id)).toBe(2);
    expect(sentService.listBatches()).toHaveLength(before);
  });

  it('lists batches newest first, unchanged by later edits to the list', () => {
    const a = groceryService.addGrocery({ name: 'Apples', quantity: 4 });
    const first = sentService.sendItems([{ id: a.id, quantity: 1 }]).batch;
    const second = sentService.sendItems([{ id: a.id, quantity: 1 }]).batch;
    groceryService.updateGrocery(a.id, { name: 'Renamed' });

    const ids = sentService.listBatches().map((b) => b.id);
    expect(ids.indexOf(second.id)).toBeLessThan(ids.indexOf(first.id));
    expect(first.items).toEqual([{ id: a.id, name: 'Apples', quantity: 1 }]);
  });
});
