import * as groceryService from '../../src/services/groceryService.js';
import * as sentService from '../../src/services/sentService.js';

// The service works on the shared in-memory model, so each test uses items it creates.
describe('groceryService', () => {
  it('adds an item that shows up in the list', () => {
    const item = groceryService.addGrocery({ name: 'Butter', quantity: 2 });

    expect(item).toMatchObject({ name: 'Butter', quantity: 2, purchased: false });
    expect(groceryService.listGroceries()).toContainEqual(item);
  });

  it('updates an item, or returns null for an unknown id', () => {
    const item = groceryService.addGrocery({ name: 'Cheese', quantity: 1 });

    expect(groceryService.updateGrocery(item.id, { purchased: true })).toMatchObject({
      id: item.id,
      purchased: true,
    });
    expect(groceryService.updateGrocery('nope', { purchased: true })).toBeNull();
  });

  it('deletes an item and reports whether it existed', () => {
    const item = groceryService.addGrocery({ name: 'Yogurt', quantity: 1 });

    expect(groceryService.deleteGrocery(item.id)).toBe(true);
    expect(groceryService.deleteGrocery(item.id)).toBe(false);
  });

  it('clears only purchased items and returns how many were removed', () => {
    const bought = groceryService.addGrocery({ name: 'Rice', quantity: 1 });
    const kept = groceryService.addGrocery({ name: 'Beans', quantity: 1 });
    groceryService.updateGrocery(bought.id, { purchased: true });
    const purchasedCount = groceryService.listGroceries().filter((i) => i.purchased).length;

    expect(groceryService.clearPurchased()).toBe(purchasedCount);
    const ids = groceryService.listGroceries().map((i) => i.id);
    expect(ids).not.toContain(bought.id);
    expect(ids).toContain(kept.id);
  });

  it('updates many items at once, or changes nothing when an id is unknown', () => {
    const a = groceryService.addGrocery({ name: 'Plums', quantity: 1 });
    const b = groceryService.addGrocery({ name: 'Grapes', quantity: 1 });

    const { items } = groceryService.updateManyGroceries([
      { id: a.id, changes: { purchased: true } },
      { id: b.id, changes: { quantity: 2 } },
    ]);
    expect(items).toEqual([
      expect.objectContaining({ id: a.id, purchased: true }),
      expect.objectContaining({ id: b.id, quantity: 2 }),
    ]);

    expect(
      groceryService.updateManyGroceries([
        { id: b.id, changes: { purchased: true } },
        { id: 'nope', changes: { purchased: true } },
      ])
    ).toEqual({ missingIds: ['nope'] });
    expect(groceryService.listGroceries().find((i) => i.id === b.id).purchased).toBe(false);
  });

  it('records a successful batch in the sent list, and nothing for a rejected one', () => {
    const a = groceryService.addGrocery({ name: 'Honey', quantity: 1 });
    const before = sentService.listBatches().length;

    groceryService.updateManyGroceries([{ id: a.id, changes: { purchased: true } }]);
    expect(sentService.listBatches()).toHaveLength(before + 1);
    expect(sentService.listBatches()[0].items).toEqual([
      { id: a.id, name: 'Honey', quantity: 1, purchased: true },
    ]);

    groceryService.updateManyGroceries([{ id: 'nope', changes: { purchased: true } }]);
    expect(sentService.listBatches()).toHaveLength(before + 1);
  });
});
